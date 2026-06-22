<template>
  <div class="ml-wrap">
    <div class="ml-hd">내 건물 연결</div>
    <p class="ml-desc">우리 회사(사업자번호 {{ util.formatBizNo(myBizNo) || '-' }}) 사업장 건물 중 점검업체와 연결할 건물을 선택하세요. 점검업체가 동의하면 점검·설비·결함·보고서를 조회할 수 있습니다.</p>

    <!-- 검색 (로그인 사업자번호로 자동 스코핑) -->
    <div class="ml-search">
      <select class="flt-input ml-in" v-model="q.compSeq">
        <option value="">점검업체 전체</option>
        <option v-for="ic in inspList" :key="ic.compSeq" :value="ic.compSeq">{{ ic.inspCompName }}</option>
      </select>
      <input class="flt-input ml-in" v-model="q.bdName"  placeholder="건물명" @keyup.enter="search" />
      <input class="flt-input ml-in" v-model="q.addr"    placeholder="지역/주소" @keyup.enter="search" />
      <input class="flt-input ml-in" v-model="q.kepcoNo" placeholder="한전 고객번호" @keyup.enter="search" />
      <input class="flt-input ml-in" v-model="q.keeaNo"  placeholder="협회 수용가번호" @keyup.enter="search" />
      <input class="flt-input ml-in" v-model="q.kescoNo" placeholder="전기안전공사 고객번호" @keyup.enter="search" />
      <button class="ml-btn-primary" @click="search">검색</button>
    </div>

    <!-- 후보 -->
    <div v-if="candidates.length" class="ml-bulkbar">
      <span class="ml-cnt2">검색 {{ candidates.length }}건</span>
      <span class="ml-sel">선택 {{ selected.length }}건</span>
      <button class="ml-btn-bulk" :disabled="!selected.length" @click="reqBatch">선택 건물 연결요청</button>
    </div>
    <el-table ref="candTable" :data="candidates" border height="320" empty-text="검색 조건을 입력하고 검색하세요" @selection-change="onSel">
      <el-table-column type="selection" width="44" :selectable="canSelectRow" />
      <el-table-column prop="bdName" label="건물명" min-width="160" />
      <el-table-column prop="bdAddr" label="주소" min-width="200" show-overflow-tooltip />
      <el-table-column prop="inspCompName" label="점검업체" min-width="120" />
      <el-table-column label="계약상태" width="120" align="center">
        <template #default="{ row }">
          <template v-if="row.cntrStat">
            <span class="ml-cntr" :class="row.cntrStat === '01' ? 'on' : 'off'">{{ cntrLabel(row.cntrStat) }}</span>
            <div v-if="row.cntrStat !== '01'" class="ml-cntr-note">점검기록 조회 가능</div>
          </template>
          <span v-else class="ml-cntr none">계약정보 없음</span>
        </template>
      </el-table-column>
      <el-table-column label="계약기간" min-width="170" align="center">
        <template #default="{ row }">
          <span class="ml-cntr-date">{{ cntrPeriod(row) || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="매칭" width="90" align="center">
        <template #default="{ row }"><span class="ml-tag">{{ matchLabel(row.matchKey) }}</span></template>
      </el-table-column>
      <el-table-column label="연결" width="150" align="center">
        <template #default="{ row }">
          <!-- 미연결 → 연결요청 -->
          <button v-if="!row.linkStat" class="ml-btn-sm" @click="req(row)">연결요청</button>
          <!-- 점검업체가 보낸 요청(INSP 01) → 관리주체 동의/거절 -->
          <template v-else-if="row.reqSide === 'INSP'">
            <button class="ml-btn-sm" @click="agreeLink(row)">동의</button>
            <button class="ml-btn-no" @click="rejectLink(row)">거절</button>
          </template>
          <!-- 내가 보낸 요청(MGMT 01) → 점검업체 승인 대기 -->
          <span v-else style="color:#92400E;font-size:12px;">점검업체 승인대기</span>
        </template>
      </el-table-column>
    </el-table>

    <!-- 계약 현황 -->
    <div class="ml-hd2">계약 현황</div>
    <div class="ml-filter">
      <button class="ml-ftab" :class="{ on: linkView === 'cur' }" @click="linkView = 'cur'">계약중</button>
      <button class="ml-ftab" :class="{ on: linkView === 'hist' }" @click="linkView = 'hist'">계약해지</button>
    </div>
    <el-table :data="filteredLinks" border height="300" :empty-text="emptyText">
      <el-table-column prop="bdName" label="건물명" min-width="150" />
      <el-table-column prop="bdAddr" label="주소" min-width="170" show-overflow-tooltip />
      <el-table-column prop="inspCompName" label="점검업체" min-width="110" />
      <el-table-column label="담당점검자" min-width="110" align="center">
        <template #default="{ row }">
          <span v-if="row.checkMemName">{{ row.checkMemName }}</span>
          <span v-else style="color:#9ca3af;font-size:12px;">-</span>
        </template>
      </el-table-column>
      <el-table-column label="연락처" min-width="120" align="center">
        <template #default="{ row }">
          <span v-if="row.checkMemTel">{{ util.formatTel(row.checkMemTel) }}</span>
          <span v-else style="color:#9ca3af;font-size:12px;">-</span>
        </template>
      </el-table-column>
      <el-table-column label="계약상태" width="100" align="center">
        <template #default="{ row }">
          <span class="ml-mng" :class="row.cntrStat === '02' ? 'hist' : 'cur'">{{ row.cntrStat === '02' ? '계약해지' : '계약중' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="계약기간" min-width="180" align="center">
        <template #default="{ row }">
          <span class="ml-cntr-date">{{ cntrPeriod(row) || '-' }}</span>
          <div v-if="row.cntrStat === '02'" class="ml-cntr-note">점검기록 조회 가능</div>
        </template>
      </el-table-column>
      <el-table-column label="상세보기" width="92" align="center">
        <template #default="{ row }"><button class="ml-btn-detail" @click="openDetail(row)">상세보기</button></template>
      </el-table-column>
    </el-table>

    <!-- 계약 상세 (관리주체 읽기전용) -->
    <el-dialog v-model="detailOpen" width="920px" :show-close="true" append-to-body class="cd-dialog">
      <template #header>
        <div class="cd-hd">
          <span class="cd-hd-name">{{ detail.bdName }}</span>
          <span class="cd-hd-insp">· {{ detail.inspCompName }}</span>
          <span class="ml-mng" :class="detail.cntrStat === '02' ? 'hist' : 'cur'" style="margin-left:8px;">{{ detail.cntrStat === '02' ? '계약해지' : '계약중' }}</span>
        </div>
      </template>
      <div v-loading="detailLoading" v-scrollbar class="cd-body">
        <!-- 상단 2단: 좌 관리정보 / 우 계약정보 -->
        <div class="cd-cols">
          <!-- 좌: 관리 정보 -->
          <div class="cd-card">
            <div class="cd-card-tit">관리 정보</div>
            <div class="cd-block">
              <div class="cd-block-tit">🏢 건물 정보</div>
              <div class="cd-grid">
                <div class="cd-k">건물명</div><div class="cd-v">{{ detail.bdName }}</div>
                <div class="cd-k">주소</div><div class="cd-v">{{ [detail.bdAddr, detail.bdAddrDtl].filter(Boolean).join(' ') || '-' }}</div>
                <div class="cd-k">사업자번호</div><div class="cd-v">{{ detail.bdBizNo ? util.formatBizNo(detail.bdBizNo) : '-' }}</div>
              </div>
            </div>
            <div class="cd-block">
              <div class="cd-block-tit">👤 관리주체</div>
              <div class="cd-onel">{{ detail.mgmtCompName || '-' }}</div>
            </div>
            <div class="cd-block">
              <div class="cd-block-tit">🛠 점검업체</div>
              <div class="cd-onel">{{ detail.inspCompName || '-' }}</div>
            </div>
            <div class="cd-block">
              <div class="cd-block-tit">🔍 담당점검자</div>
              <div class="cd-onel">{{ detail.checkMemName || '-' }} <span v-if="detail.checkMemTel" class="cd-sub2">· {{ util.formatTel(detail.checkMemTel) }}</span></div>
            </div>
          </div>
          <!-- 우: 계약 정보 (강조) -->
          <div class="cd-card cd-card-accent">
            <div class="cd-card-tit">계약 정보</div>
            <!-- 상태 배지 2개 강조 -->
            <div class="cd-stat-row">
              <div class="cd-stat">
                <div class="cd-stat-lbl">계약상태</div>
                <div class="cd-stat-badge" :class="detail.cntrStat === '02' ? 'b-gray' : 'b-green'">{{ detail.cntrStat === '02' ? '계약해지' : '계약중' }}</div>
              </div>
              <div class="cd-stat">
                <div class="cd-stat-lbl">최근 정산상태</div>
                <div class="cd-stat-badge" :class="latestPayBadge.cls"><span v-if="latestPayBadge.month" class="cd-stat-month">{{ latestPayBadge.month }}</span>{{ latestPayBadge.label }}</div>
              </div>
            </div>
            <!-- 계약금액 강조 -->
            <div class="cd-amount">
              <div class="cd-amount-lbl">계약금액</div>
              <div class="cd-amount-val">{{ money(detail.totalPrice) }}<span class="cd-won">원</span></div>
              <div class="cd-amount-sub">공급가 {{ money(detail.supplyPrice) }} + 부가세 {{ money(detail.vat) }}</div>
            </div>
            <div class="cd-grid cd-grid-lg">
              <div class="cd-k">청구주기</div><div class="cd-v">{{ cycleText }}</div>
              <div class="cd-k">청구월</div><div class="cd-v">{{ billMonthsText }}</div>
              <div class="cd-k">계약기간</div><div class="cd-v">{{ periodText }}</div>
            </div>
          </div>
        </div>
        <!-- 하단 full: 정산 이력 -->
        <div class="cd-card">
          <div class="cd-hist-hd">
            <span class="cd-card-tit" style="margin:0;">정산 이력 <span style="font-size:11px;color:#94a3b8;font-weight:400;">(최근 12개월 · 스크롤)</span></span>
            <div class="cd-hist-filter">
              <select v-model="histYear" class="cd-hist-sel">
                <option value="">전체 년도</option>
                <option v-for="y in histYears" :key="y" :value="y">{{ y }}년</option>
              </select>
              <select v-model="histMonth" class="cd-hist-sel">
                <option value="">전체 월</option>
                <option v-for="m in 12" :key="m" :value="String(m).padStart(2,'0')">{{ m }}월</option>
              </select>
            </div>
          </div>
          <div v-if="filteredHistory.length" v-scrollbar class="cd-bill-scroll">
            <table class="cd-bill">
              <thead>
                <tr><th>정산월</th><th>정산기간</th><th class="ta-r">청구금액</th><th class="ta-r">지급금액</th><th class="ta-c">납부상태</th><th>납부일</th><th class="ta-c">세금계산서</th><th class="ta-c">거래명세서</th></tr>
              </thead>
              <tbody>
                <tr v-for="(h, i) in filteredHistory" :key="i">
                  <td>{{ ym(h.billSmonth) }}</td>
                  <td>{{ ym(h.billSmonth) }}{{ h.billEmonth && h.billEmonth !== h.billSmonth ? ' ~ ' + ym(h.billEmonth) : '' }}</td>
                  <td class="ta-r">{{ money(h.billAmount) }}원</td>
                  <td class="ta-r">{{ Number(h.paidAmount) > 0 ? money(h.paidAmount) + '원' : '-' }}</td>
                  <td class="ta-c"><span :class="payStatClass(h.payStat)">{{ payStatLabel(h.payStat) }}</span></td>
                  <td>{{ Number(h.paidAmount) > 0 && h.payDate ? ymd(h.payDate) : '-' }}</td>
                  <td class="ta-c">
                    <template v-if="h.taxIssued === 'Y'">
                      <span class="cd-tax-y">발행</span>
                      <button class="cd-tax-view" @click="openTax(h)">보기</button>
                    </template>
                    <span v-else class="cd-tax-n">미발행</span>
                  </td>
                  <td class="ta-c"><button class="cd-stmt-view" @click="openStatement(h)">보기</button></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="cd-empty">{{ billHistory.length ? '선택한 기간의 정산 이력이 없습니다.' : '정산 이력이 없습니다.' }}</div>
        </div>
        <!-- 최하단 full: 계약서/견적서/첨부 -->
        <div class="cd-card">
          <div class="cd-card-tit">계약서 · 견적서 · 선임필증 · 첨부파일 <span style="font-size:11px;color:#94a3b8;font-weight:400;">(공유된 파일만 표시)</span></div>
          <div class="cd-files">
            <div v-for="g in [
              { cate: 'CONTRACT', label: '계약서' },
              { cate: 'SENIOR', label: '선임필증' },
              { cate: 'ESTIMATE', label: '견적서' },
              { cate: 'SITE', label: '기타' }
            ]" :key="g.cate" class="cd-file-slot">
              <span class="cd-file-tag">{{ g.label }}</span>
              <template v-if="filesByCate(g.cate).length">
                <button v-for="f in filesByCate(g.cate)" :key="f.fileSeq" class="cd-file-dl" @click="downloadMgmtFile(f.fileSeq)">⬇ {{ f.docName || f.orgName }}</button>
              </template>
              <span v-else class="cd-file-empty">등록된 파일 없음</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 거래명세서 모달 -->
    <el-dialog v-model="stmtOpen" width="780px" :show-close="true">
      <template #header>
        <div class="stmt-hd">
          <span class="stmt-hd-tit">거래명세서</span>
          <div class="stmt-hd-actions">
            <button class="stmt-btn" @click="printStatement">🖨 인쇄</button>
            <button class="stmt-btn stmt-btn-pri" @click="printStatement">⤓ PDF 저장</button>
          </div>
        </div>
      </template>
      <div v-if="stmt" id="statement-print" class="stmt-doc">
        <h1 class="stmt-title">거래명세서</h1>
        <div class="stmt-parties">
          <div class="stmt-party">
            <div class="stmt-party-lbl">공급받는 자</div>
            <div class="stmt-party-name">{{ stmt.custCompName || '-' }}</div>
            <div>대표 : {{ stmt.custCeoName || '-' }}</div>
            <div>사업자번호 : {{ stmt.custBizNo || '-' }}</div>
            <div>주소 : {{ stmt.custAddr || '-' }}</div>
            <div v-if="stmt.custTel">연락처 : {{ stmt.custTel }}</div>
          </div>
          <div class="stmt-party">
            <div class="stmt-party-lbl">공급자</div>
            <div class="stmt-party-name">{{ stmt.supCompName || '-' }}</div>
            <div>대표 : {{ stmt.supCeoName || '-' }}</div>
            <div>사업자번호 : {{ stmt.supBizNo || '-' }}</div>
            <div>주소 : {{ stmt.supAddr || '-' }}</div>
            <div v-if="stmt.supTel">연락처 : {{ stmt.supTel }}</div>
          </div>
        </div>
        <div class="stmt-meta">
          <div><span>건물명</span><b>{{ stmt.bdName || '-' }}</b></div>
          <div><span>계약기간</span><b>{{ stmt.cntrSdate ? ymd(stmt.cntrSdate) : '-' }} ~ {{ stmt.cntrEdate ? ymd(stmt.cntrEdate) : '' }}</b></div>
          <div><span>정산기간</span><b>{{ ym(stmt.billSmonth) }}{{ stmt.billEmonth && stmt.billEmonth !== stmt.billSmonth ? ' ~ ' + ym(stmt.billEmonth) : '' }}</b></div>
          <div><span>합계금액</span><b>₩{{ money(stmt.totalPrice) }}</b></div>
        </div>
        <table class="stmt-table">
          <thead><tr><th>품목명</th><th class="ta-r">공급가</th><th class="ta-r">부가세</th><th class="ta-r">합계</th></tr></thead>
          <tbody>
            <tr>
              <td>{{ stmt.summary || '' }}</td>
              <td class="ta-r">₩{{ money(stmt.supplyPrice) }}</td>
              <td class="ta-r">₩{{ money(stmt.vat) }}</td>
              <td class="ta-r">₩{{ money(stmt.totalPrice) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr><td class="ta-r" colspan="3">공급가</td><td class="ta-r">₩{{ money(stmt.supplyPrice) }}</td></tr>
            <tr><td class="ta-r" colspan="3">부가세 (VAT)</td><td class="ta-r">₩{{ money(stmt.vat) }}</td></tr>
            <tr class="stmt-total"><td class="ta-r" colspan="3">총액</td><td class="ta-r">₩{{ money(stmt.totalPrice) }}</td></tr>
          </tfoot>
        </table>
        <div class="stmt-remark"><span class="stmt-remark-lbl">비고</span><div>{{ stmt.remark || '-' }}</div></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { util } from '~/global'
import MgmtLink from '~/models/mgmtlink'

import { useStore } from 'vuex'
const store = useStore()
const myBizNo = ref<string>(store.state?.company?.bizNo || '')

const q = reactive({ compSeq: '' as any, bdName: '', addr: '', kepcoNo: '', keeaNo: '', kescoNo: '' })
const candidates = ref<any[]>([])
const inspList = ref<any[]>([])
const myLinks = ref<any[]>([])
const selected = ref<any[]>([])
const onSel = (rows: any[]) => { selected.value = rows }
const linkView = ref<'cur' | 'hist'>('cur')

// 하단 = 계약 성립 후(link_stat '02'만)
const filteredLinks = computed(() => {
  const ls = myLinks.value
  if (linkView.value === 'hist') return ls.filter((r: any) => r.linkStat === '02' && r.cntrStat === '02')
  // 계약중: 연결완료(02) & 계약 종료 아님
  return ls.filter((r: any) => r.linkStat === '02' && r.cntrStat !== '02')
})
const emptyText = computed(() =>
  linkView.value === 'hist' ? '계약해지된 건물이 없습니다' : '계약중인 건물이 없습니다')

// 일괄 연결요청 체크박스는 '미연결' 건만 선택 가능 (진행중 01은 제외)
const canSelectRow = (row: any) => !row.linkStat

const matchLabel = (k: string) => ({ BIZNO: '사업자번호', KEPCO: '한전번호', KEEA: '협회수용가', KESCO: '전기안전', NAMEADDR: '명/주소', MANUAL: '직접' } as any)[k] || '-'
// 내 사업자번호 ↔ 계약고객 사업자번호 일치여부 (승인 실수 방지)
const flagLabel = (f: string) => ({ MATCH: '🟢 일치', MISMATCH: '🔴 불일치', CHECK: '🟠 확인필요' } as any)[f] || '🟠 확인필요'
const flagClass = (f: string) => ({ MATCH: 'm-ok', MISMATCH: 'm-no', CHECK: 'm-chk' } as any)[f] || 'm-chk'
const cntrLabel = (s: string) => s === '01' ? '계약중' : '계약해지'
const fmtDate = (d: string) => d && d.length === 8 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6, 8)}` : (d || '')
const cntrPeriod = (row: any) => {
  const s = fmtDate(row.cntrSdate), e = fmtDate(row.cntrEdate)
  if (!s && !e) return ''
  return `${s || '?'} ~ ${e || '?'}`
}

// 계약 상세 (읽기전용)
const detailOpen = ref(false)
const detailLoading = ref(false)
const detail = ref<any>({})
const billHistory = ref<any[]>([])
const sharedFiles = ref<any[]>([])    // 관리주체 공유 첨부파일
const currentLinkSeq = ref<number>(0)
// 정산이력 년/월 필터
const histYear = ref('')
const histMonth = ref('')
const histYears = computed(() => {
  const ys = new Set<string>()
  for (const h of billHistory.value) { const m = String(h.billSmonth || ''); if (m.length >= 4) ys.add(m.substring(0, 4)) }
  return Array.from(ys).sort((a, b) => b.localeCompare(a))
})
const filteredHistory = computed(() => {
  return billHistory.value.filter((h: any) => {
    const m = String(h.billSmonth || '')
    if (histYear.value && m.substring(0, 4) !== histYear.value) return false
    if (histMonth.value && m.substring(4, 6) !== histMonth.value) return false
    return true
  })
})
// 카테고리별 파일 묶기
const filesByCate = (cate: string) => sharedFiles.value.filter((f: any) => f.fileCate === cate)
// 관리주체 공유파일 다운로드 (서버 권한검증: linkSeq 필수)
const downloadMgmtFile = (fileSeq: number) => {
  window.open(`${import.meta.env.VITE_API_URL}/api/v1/download/mgmt/file/${fileSeq}?linkSeq=${currentLinkSeq.value}`, '_blank')
}

// 거래명세서 (읽기전용 데이터 + 브라우저 인쇄/PDF)
const stmtOpen = ref(false)
const stmt = ref<any>(null)
const openStatement = async (h: any) => {
  if (!h?.billSeq) { util.alert('청구 정보를 찾을 수 없습니다.'); return }
  const res: any = await MgmtLink.statement(h.billSeq, currentLinkSeq.value)
  if (util.checkResult(res.result) && res.statement) {
    stmt.value = res.statement
    stmtOpen.value = true
  } else {
    util.alert('거래명세서 데이터를 불러오지 못했습니다.')
  }
}
const printStatement = () => {
  const el = document.getElementById('statement-print')
  if (!el) return
  // 저장 파일명: 거래명세서_{품목명}. PDF 저장 파일명은 '메인 문서 title'을 따르므로 인쇄 직전 변경 후 복원
  const item = String(stmt.value?.summary || '').trim().replace(/[\\/:*?"<>|]/g, ' ')
  const docName = item ? `거래명세서_${item}` : '거래명세서'
  const origTitle = document.title
  // 팝업 대신 숨김 iframe 사용 → 브라우저 네이티브 인쇄 대화상자 (PDF로 저장 시 .pdf로 정상 저장)
  const old = document.getElementById('stmt-print-frame')
  if (old) old.remove()
  const iframe = document.createElement('iframe')
  iframe.id = 'stmt-print-frame'
  iframe.style.position = 'fixed'
  iframe.style.right = '0'; iframe.style.bottom = '0'
  iframe.style.width = '0'; iframe.style.height = '0'; iframe.style.border = '0'
  document.body.appendChild(iframe)
  const css = `
    *{box-sizing:border-box;} body{font-family:'Noto Sans KR','Inter',sans-serif;color:#1f2937;padding:32px;margin:0;}
    .stmt-title{font-size:28px;font-weight:800;border-bottom:2px solid #111;padding-bottom:10px;margin:0 0 20px;}
    .stmt-parties{display:flex;gap:40px;margin-bottom:24px;}
    .stmt-party{flex:1;font-size:13px;line-height:1.7;}
    .stmt-party-lbl{color:#9ca3af;font-size:12px;margin-bottom:4px;}
    .stmt-party-name{font-size:15px;font-weight:700;margin-bottom:4px;}
    .stmt-meta{display:grid;grid-template-columns:repeat(2,1fr);gap:8px 24px;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;padding:14px 0;margin-bottom:20px;font-size:13px;}
    .stmt-meta>div{display:flex;justify-content:space-between;}
    .stmt-meta span{color:#9ca3af;}
    .stmt-table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:18px;}
    .stmt-table th{border-bottom:2px solid #111;padding:10px 8px;text-align:left;color:#374151;}
    .stmt-table td{border-bottom:1px solid #f1f5f9;padding:12px 8px;}
    .stmt-table tfoot td{border-bottom:1px solid #e5e7eb;color:#6b7280;}
    .stmt-table .stmt-total td{font-weight:800;color:#111;font-size:15px;border-bottom:none;}
    .ta-r{text-align:right;}
    .stmt-remark{font-size:13px;margin-top:10px;}
    .stmt-remark-lbl{color:#9ca3af;display:block;margin-bottom:4px;}
  `
  const idoc = iframe.contentWindow!.document
  idoc.open()
  idoc.write(`<html><head><meta charset="utf-8"><title>${docName}</title><style>@page{margin:14mm;} ${css}</style></head><body>${el.innerHTML}</body></html>`)
  idoc.close()
  const iwin = iframe.contentWindow!
  const restore = () => { document.title = origTitle; iframe.remove() }
  const doPrint = () => {
    document.title = docName        // 저장 파일명은 메인 문서 title 기준
    iwin.focus(); iwin.print()
  }
  // 폰트/렌더 완료 후 인쇄
  if (idoc.readyState === 'complete') setTimeout(doPrint, 300)
  else iframe.onload = () => setTimeout(doPrint, 300)
  // 인쇄 종료(또는 취소) 후 title 복원 + iframe 정리
  iwin.onafterprint = () => setTimeout(restore, 500)
  window.addEventListener('focus', function onBack() {
    window.removeEventListener('focus', onBack)
    setTimeout(() => { if (document.getElementById('stmt-print-frame')) restore() }, 800)
  })
}
const money = (n: any) => (Number(n) || 0).toLocaleString()
const ymd = (d: string) => d && d.length === 8 ? `${d.slice(0, 4)}.${d.slice(4, 6)}.${d.slice(6, 8)}` : (d || '-')
const ym = (m: string) => m && m.length === 6 ? `${m.slice(0, 4)}.${m.slice(4, 6)}` : (m || '')
// 납부상태: 10 완납 / 02 부분납 / 01 미납
const payStatLabel = (s: string) => ({ '10': '완납', '02': '부분납', '01': '미납' } as any)[s] || '미납'
const payStatClass = (s: string) => ({ '10': 'cd-pay-done', '02': 'cd-pay-part', '01': 'cd-pay-none' } as any)[s] || 'cd-pay-none'
// 최근 정산상태 배지 (가장 최근 정산건 기준) — 정산월 포함
const latestPayBadge = computed(() => {
  const h = billHistory.value[0]
  if (!h) return { label: '내역 없음', month: '', cls: 'b-gray' }
  const map: any = { '10': { label: '완납', cls: 'b-green' }, '02': { label: '부분납', cls: 'b-amber' }, '01': { label: '미납', cls: 'b-red' } }
  const m = map[h.payStat] || { label: '미납', cls: 'b-red' }
  return { ...m, month: ym(h.billSmonth) }
})
// 청구주기 라벨 (분기/반기/월/커스텀…)
const cycleText = computed(() => {
  const d = detail.value
  if (!d.billMonths && !d.billCycleName) return '미설정'
  return d.billCycle === '99' ? '커스텀' : (d.billCycleName || '미설정')
})
// 청구월 (2·5·8·11월 / 매월 / -)
const billMonthsText = computed(() => {
  const d = detail.value
  if (d.billCycle === '01') return '매월'
  const arr = String(d.billMonths || '').split(',').map((s: any) => parseInt(s, 10)).filter((n: number) => n >= 1 && n <= 12).sort((a, b) => a - b)
  if (arr.length === 12) return '매월'
  return arr.length ? arr.join(' · ') + '월' : '-'
})
const periodText = computed(() => {
  const d = detail.value
  const s = fmtDate(d.cntrSdate), e = fmtDate(d.cntrEdate)
  if (!s && !e) return '-'
  return `${s || '?'} ~ ${e || '?'}`
})
// 전자세금계산서 보기/다운로드 (향후 팝빌 연동). 현재는 구조만 — taxSeq 보유
const openTax = (h: any) => {
  // TODO: 팝빌 연동 시 h.taxSeq로 전자세금계산서 조회/다운로드 연결
  util.alert('전자세금계산서 보기/다운로드는 준비 중입니다. (팝빌 연동 예정)')
}
const openDetail = async (row: any) => {
  detailOpen.value = true
  detailLoading.value = true
  detail.value = { bdName: row.bdName, inspCompName: row.inspCompName, cntrStat: row.cntrStat }
  billHistory.value = []
  sharedFiles.value = []
  currentLinkSeq.value = row.linkSeq
  histYear.value = ''
  histMonth.value = ''
  try {
    const res = await MgmtLink.contractDetail(row.linkSeq)
    if (util.checkResult(res.result)) {
      detail.value = res.detail ?? {}
      billHistory.value = res.billHistory ?? []
      sharedFiles.value = res.sharedFiles ?? []
    }
  } finally { detailLoading.value = false }
}

const search = async () => {
  // 로그인 관리주체 사업자번호로 자동 스코핑 → 조건 없어도 내 건물 전체 조회
  const params: any = { bdName: q.bdName, addr: q.addr, kepcoNo: q.kepcoNo, keeaNo: q.keeaNo, kescoNo: q.kescoNo }
  if (q.compSeq) params.compSeq = q.compSeq
  const res = await MgmtLink.candidates(params)
  if (util.checkResult(res.result)) candidates.value = res.candidates ?? []
}
const loadInspList = async () => {
  const res = await MgmtLink.inspCompanies()
  if (util.checkResult(res.result)) inspList.value = res.inspList ?? []
}
const req = async (row: any) => {
  const res = await MgmtLink.requestLink(row.bdSeq)
  if (util.checkResult(res.result)) {
    util.alert('연결을 요청했습니다. 점검업체 동의 후 조회할 수 있습니다.')
    await search()      // 상단 목록의 연결상태(→ 점검업체 승인대기) 갱신
    loadMyLinks()
  }
}
const reqBatch = async () => {
  if (!selected.value.length) return
  const bdSeqs = selected.value.map((r: any) => r.bdSeq)
  if (!window.confirm(`선택한 ${bdSeqs.length}건의 건물에 대해 연결을 요청합니다.\n점검업체 동의 후 조회할 수 있습니다. 진행할까요?`)) return
  const res = await MgmtLink.requestLinkBatch(bdSeqs)
  if (util.checkResult(res.result)) {
    util.alert(`연결요청 ${res.requested}건 완료${res.skipped ? ` (이미 요청/연결 ${res.skipped}건 제외)` : ''}.`)
    selected.value = []
    await search()      // 상단 목록 연결상태 갱신
    loadMyLinks()
  }
}
const loadMyLinks = async () => {
  const res = await MgmtLink.myLinks()
  if (util.checkResult(res.result)) myLinks.value = res.linkList ?? []
}
const agreeLink = async (row: any) => {
  if (row.matchFlag === 'MISMATCH') {
    if (!window.confirm(`⚠️ 불일치 경고\n\n내 사업자번호와 «${row.custCompName || '계약고객'}»(이 건물의 계약고객) 사업자번호가 다릅니다.\n내 시설이 아닌 건물이 연결될 수 있습니다. 정말 동의하시겠습니까?\n\n건물: ${row.bdName} / 점검업체: ${row.inspCompName}`)) return
  } else if (row.matchFlag === 'CHECK') {
    if (!window.confirm(`사업자번호 정보가 부족해 일치 여부를 확인할 수 없습니다.\n계약고객: ${row.custCompName || '-'} / 건물: ${row.bdName}\n내 시설이 맞는지 확인 후 동의하세요. 진행할까요?`)) return
  } else {
    if (!window.confirm(`«${row.bdName}» 건물의 점검결과 조회 연결에 동의하시겠습니까?\n점검업체: ${row.inspCompName}`)) return
  }
  const res = await MgmtLink.mgmtAgree(row.linkSeq)
  if (util.checkResult(res.result)) { util.alert('연결에 동의했습니다.'); await search(); loadMyLinks() }
}
const rejectLink = async (row: any) => {
  const rsn = window.prompt('거절 사유를 입력하세요 (선택)') || ''
  const res = await MgmtLink.mgmtReject(row.linkSeq, rsn)
  if (util.checkResult(res.result)) { util.alert('연결 요청을 거절했습니다.'); await search(); loadMyLinks() }
}
onMounted(() => { loadMyLinks(); loadInspList(); search() })
</script>

<style scoped>
.ml-wrap { padding: 18px 22px; }
.ml-hd { font-size: 18px; font-weight: 800; color: #1f2937; }
.ml-hd2 { font-size: 15px; font-weight: 700; color: #1f2937; margin: 22px 0 10px; }
.ml-desc { font-size: 13px; color: #6b7280; margin: 6px 0 14px; line-height: 1.5; }
.ml-search { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; align-items: center; }
.ml-in { width: 180px; height: 38px; }
.ml-btn-primary { height: 38px; padding: 0 20px; background: #ED5C43; color: #fff; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
.ml-btn-sm { padding: 4px 12px; background: #ED5C43; color: #fff; border: none; border-radius: 5px; font-size: 12px; font-weight: 600; cursor: pointer; }
.ml-btn-detail { padding: 4px 12px; background: #fff; color: #374151; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; font-weight: 600; cursor: pointer; }
.ml-btn-detail:hover { background: #f8fafc; border-color: #94a3b8; }
.cd-hd { display: flex; align-items: center; }
.cd-hd-name { font-size: 16px; font-weight: 800; color: #1f2937; }
.cd-hd-insp { font-size: 13px; color: #6b7280; margin-left: 6px; }
.cd-body { display: flex; flex-direction: column; gap: 12px; max-height: 70vh; overflow-y: auto; background: #f6f7f9; padding: 4px 16px 4px 4px; position: relative; }
.cd-grid { display: grid; grid-template-columns: 90px 1fr; row-gap: 6px; column-gap: 8px; }
.cd-grid-lg { grid-template-columns: 80px 1fr; row-gap: 9px; }
.cd-k { font-size: 12.5px; color: #6b7280; }
.cd-v { font-size: 12.5px; color: #1f2937; }
.cd-strong { font-weight: 700; }
.cd-sub { font-size: 11px; color: #9ca3af; font-weight: 400; }
.cd-empty { font-size: 12px; color: #9ca3af; padding: 4px 0; }
/* 토스형 카드 */
.cd-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: stretch; }
.cd-card { background: #fff; border: 1px solid #edeef0; border-radius: 12px; padding: 16px 18px; box-shadow: 0 1px 2px rgba(0,0,0,.03); }
.cd-card-accent { background: linear-gradient(180deg,#fff 0%,#fff7f5 100%); border-color: #fad9d1; }
.cd-card-tit { font-size: 13px; font-weight: 800; color: #1f2937; margin-bottom: 12px; }
.cd-block { padding: 9px 0; border-top: 1px solid #f1f3f5; }
.cd-block:first-of-type { border-top: none; padding-top: 0; }
.cd-block-tit { font-size: 12px; font-weight: 700; color: #4b5563; margin-bottom: 5px; }
.cd-onel { font-size: 13px; color: #1f2937; font-weight: 600; }
.cd-sub2 { font-size: 12px; color: #6b7280; font-weight: 400; }
/* 우측 강조 */
.cd-stat-row { display: flex; gap: 10px; margin-bottom: 14px; }
.cd-stat { flex: 1; background: #fff; border: 1px solid #f0e3df; border-radius: 10px; padding: 10px 12px; text-align: center; }
.cd-stat-lbl { font-size: 11px; color: #9ca3af; margin-bottom: 5px; }
.cd-stat-badge { display: inline-block; font-size: 13px; font-weight: 800; padding: 3px 12px; border-radius: 14px; }
.cd-stat-month { font-size: 11px; font-weight: 600; opacity: .75; margin-right: 5px; }
.b-green { background: #D1FAE5; color: #065F46; }
.b-gray { background: #F3F4F6; color: #6B7280; }
.b-amber { background: #FEF3C7; color: #92400E; }
.b-red { background: #FEE2E2; color: #991B1B; }
.cd-amount { background: #fff; border: 1px solid #f0e3df; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; }
.cd-amount-lbl { font-size: 11px; color: #9ca3af; }
.cd-amount-val { font-size: 26px; font-weight: 800; color: #1f2937; line-height: 1.2; margin-top: 2px; }
.cd-won { font-size: 15px; font-weight: 700; margin-left: 2px; }
.cd-amount-sub { font-size: 11px; color: #9ca3af; margin-top: 2px; }
/* 첨부 슬롯 */
.cd-files { display: flex; flex-direction: column; gap: 8px; }
.cd-file-slot { display: flex; align-items: center; gap: 10px; padding: 9px 12px; background: #f8fafc; border: 1px dashed #e2e8f0; border-radius: 8px; flex-wrap: wrap; }
.cd-file-tag { font-size: 11px; font-weight: 700; color: #475569; background: #e2e8f0; padding: 2px 9px; border-radius: 6px; min-width: 48px; text-align: center; }
.cd-file-empty { font-size: 12px; color: #9ca3af; }
.cd-file-dl { font-size: 12px; color: #4F46E5; background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 6px; padding: 3px 10px; cursor: pointer; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.cd-file-dl:hover { background: #E0E7FF; }
.cd-bill { width: 100%; border-collapse: collapse; font-size: 12px; }
/* 정산이력 헤더(년/월 필터) + 12개월 스크롤 */
.cd-hist-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.cd-hist-filter { display: flex; gap: 6px; }
.cd-hist-sel { height: 28px; border: 1px solid #D1D5DB; border-radius: 6px; font-size: 12px; padding: 0 8px; background: #fff; color: #374151; cursor: pointer; }
.cd-bill-scroll { max-height: 420px; overflow-y: auto; border: 1px solid #f1f5f9; border-radius: 8px; padding-right: 14px; position: relative; }
/* 거래명세서 보기 버튼 */
.cd-stmt-view { font-size: 11px; color: #4F46E5; background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 5px; padding: 2px 9px; cursor: pointer; }
.cd-stmt-view:hover { background: #E0E7FF; }
/* 거래명세서 모달 */
.stmt-hd { display:flex; align-items:center; justify-content:space-between; padding-right: 12px; }
.stmt-hd-tit { font-size:16px; font-weight:800; color:#111827; }
.stmt-hd-actions { display:flex; gap:8px; }
.stmt-btn { font-size:12px; padding:5px 12px; border:1px solid #D1D5DB; background:#fff; border-radius:6px; cursor:pointer; color:#374151; }
.stmt-btn:hover { background:#F9FAFB; }
.stmt-btn-pri { background:#4F46E5; color:#fff; border-color:#4F46E5; }
.stmt-btn-pri:hover { background:#4338CA; }
.stmt-doc { padding:4px 6px; }
.stmt-title { font-size:24px; font-weight:800; border-bottom:2px solid #111; padding-bottom:8px; margin:0 0 18px; }
.stmt-parties { display:flex; gap:36px; margin-bottom:20px; }
.stmt-party { flex:1; font-size:12.5px; line-height:1.7; color:#374151; }
.stmt-party-lbl { color:#9ca3af; font-size:12px; margin-bottom:4px; }
.stmt-party-name { font-size:15px; font-weight:700; color:#111827; margin-bottom:4px; }
.stmt-meta { display:grid; grid-template-columns:repeat(2,1fr); gap:8px 24px; border-top:1px solid #e5e7eb; border-bottom:1px solid #e5e7eb; padding:14px 0; margin-bottom:18px; font-size:13px; }
.stmt-meta > div { display:flex; justify-content:space-between; }
.stmt-meta span { color:#9ca3af; }
.stmt-table { width:100%; border-collapse:collapse; font-size:13px; margin-bottom:16px; }
.stmt-table th { border-bottom:2px solid #111; padding:9px 8px; text-align:left; color:#374151; }
.stmt-table td { border-bottom:1px solid #f1f5f9; padding:11px 8px; }
.stmt-table tfoot td { border-bottom:1px solid #e5e7eb; color:#6b7280; }
.stmt-table .stmt-total td { font-weight:800; color:#111; font-size:15px; border-bottom:none; }
.stmt-table .ta-r { text-align:right; }
.stmt-remark { font-size:13px; margin-top:8px; }
.stmt-remark-lbl { color:#9ca3af; display:block; margin-bottom:4px; }
.cd-bill-scroll thead th { position: sticky; top: 0; z-index: 1; }
.cd-bill th { background: #f8fafc; color: #6b7280; font-weight: 600; padding: 6px 8px; border-bottom: 1px solid #e5e7eb; text-align: left; }
.cd-bill td { padding: 6px 8px; border-bottom: 1px solid #f1f5f9; color: #1f2937; }
.cd-bill .ta-r { text-align: right; }
.cd-bill .ta-c { text-align: center; }
.cd-tax-y { font-size: 11px; font-weight: 700; color: #065F46; background: #D1FAE5; padding: 2px 7px; border-radius: 9px; }
.cd-tax-n { font-size: 11px; font-weight: 700; color: #6B7280; background: #F3F4F6; padding: 2px 7px; border-radius: 9px; }
.cd-tax-view { margin-left: 5px; font-size: 11px; font-weight: 600; color: #2563eb; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 6px; padding: 2px 8px; cursor: pointer; }
.cd-tax-view:hover { background: #dbeafe; }
.cd-pay-done { font-size: 11px; font-weight: 700; color: #065F46; background: #D1FAE5; padding: 2px 7px; border-radius: 9px; }
.cd-pay-part { font-size: 11px; font-weight: 700; color: #92400E; background: #FEF3C7; padding: 2px 7px; border-radius: 9px; }
.cd-pay-none { font-size: 11px; font-weight: 700; color: #991B1B; background: #FEE2E2; padding: 2px 7px; border-radius: 9px; }
.ml-tag { font-size: 11px; color: #475569; background: #f1f5f9; border-radius: 4px; padding: 2px 6px; }
.ml-stat { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
.ml-stat.s01 { background: #FEF3C7; color: #92400E; }
.ml-stat.s02 { background: #D1FAE5; color: #065F46; }
.ml-stat.s03 { background: #FEE2E2; color: #991B1B; }
.ml-stat.s04 { background: #E5E7EB; color: #374151; }
.ml-cntr { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
.ml-cntr.on { background: #D1FAE5; color: #065F46; }
.ml-cntr.off { background: #F3F4F6; color: #6B7280; }
.ml-cntr.none { background: #F9FAFB; color: #9CA3AF; }
.ml-cntr-date { font-size: 11px; color: #6b7280; margin-top: 3px; }
.ml-cntr-note { font-size: 10px; color: #b45309; margin-top: 2px; }
.ml-filter { display: flex; gap: 8px; margin: 0 0 10px; }
.ml-ftab { height: 32px; padding: 0 14px; border: 1px solid #d0d0d0; background: #fff; color: #555; border-radius: 6px; font-weight: 600; font-size: 13px; cursor: pointer; }
.ml-ftab.on { background: #ED5C43; color: #fff; border-color: #ED5C43; }
.ml-mng { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
.ml-mng.cur { background: #D1FAE5; color: #065F46; }
.ml-mng.hist { background: #F3F4F6; color: #6B7280; }
.ml-btn-no { padding: 4px 10px; background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; cursor: pointer; margin-left: 4px; }
.ml-rsn { font-size: 11px; color: #991B1B; }
.ml-match { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; white-space: nowrap; }
.ml-match.m-ok { background: #D1FAE5; color: #065F46; }
.ml-match.m-no { background: #FEE2E2; color: #991B1B; }
.ml-match.m-chk { background: #FEF3C7; color: #92400E; }
.ml-bulkbar { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.ml-cnt2 { font-size: 13px; color: #374151; font-weight: 600; }
.ml-sel { font-size: 13px; color: #ED5C43; font-weight: 700; }
.ml-btn-bulk { margin-left: auto; height: 34px; padding: 0 16px; background: #ED5C43; color: #fff; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
.ml-btn-bulk:disabled { background: #e5e7eb; color: #9ca3af; cursor: not-allowed; }
</style>
