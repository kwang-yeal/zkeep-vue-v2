<template>
  <div class="lr-wrap">
    <div class="lr-hd">관리주체 연결</div>

    <!-- 상단 모드 탭 -->
    <div class="lr-modetab">
      <button class="lr-mtab" :class="{ on: mode === 'req' }" @click="setMode('req')">연결 요청</button>
      <button class="lr-mtab" :class="{ on: mode === 'unlinked' }" @click="setMode('unlinked')">미연결 건물</button>
      <button class="lr-mtab" :class="{ on: mode === 'all' }" @click="setMode('all')">전체 목록</button>
    </div>

    <!-- 연결 요청 -->
    <template v-if="mode === 'req'">
      <p class="lr-desc">관리주체가 내 건물의 점검결과 조회 연결을 요청했습니다. 실제 해당 건물의 관리주체가 맞는지 확인 후 동의하세요. 동의 시 조회 권한만 부여되며 점검관리는 기존대로 유지됩니다.</p>
      <div class="lr-filter">
        <button class="lr-tab" :class="{ on: filter === '01' }" @click="setFilter('01')">동의대기</button>
        <button class="lr-tab" :class="{ on: filter === '' }" @click="setFilter('')">전체</button>
      </div>
      <el-table :data="list" border :height="tableHeight" empty-text="연결 요청이 없습니다">
        <el-table-column label="요청 관리주체" min-width="240">
          <template #default="{ row }">
            <span class="lr-mgmtname">{{ row.mgmtCompName }}</span>
            <span class="lr-match" :class="matchClass(row.matchFlag)">{{ matchLabel(row.matchFlag) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="custCompName" label="계약 고객" min-width="150" />
        <el-table-column prop="bdName" label="건물명" min-width="150" />
        <el-table-column prop="bdAddr" label="주소" min-width="180" show-overflow-tooltip />
        <el-table-column label="요청일" width="110" align="center">
          <template #default="{ row }">{{ util.timestampToDate(row.reqDtm) }}</template>
        </el-table-column>
        <el-table-column label="처리" width="150" align="center">
          <template #default="{ row }">
            <template v-if="row.linkStat === '01'">
              <button class="lr-btn-ok" @click="agree(row)">동의</button>
              <button class="lr-btn-no" @click="reject(row)">거절</button>
            </template>
            <span v-else-if="row.linkStat === '03'" class="lr-rsn">거절</span>
            <span v-else style="color:#9ca3af;font-size:12px;">처리완료</span>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 미연결 건물 -->
    <template v-else-if="mode === 'unlinked'">
      <p class="lr-desc">아직 관리주체와 연결되지 않은 내 건물 목록입니다. 고객(관리주체)에게 가입을 권유하면, 가입 시 해당 건물의 점검결과를 직접 조회할 수 있습니다.</p>
      <div class="lr-search">
        <input class="lr-in" v-model="uq.bdName" placeholder="건물명" @keyup.enter="loadUnlinked" />
        <input class="lr-in" v-model="uq.bizNo" placeholder="사업자번호(하이픈 무관)" @keyup.enter="loadUnlinked" />
        <button class="lr-btn-search" @click="loadUnlinked">검색</button>
        <span class="lr-cnt">미연결 {{ unlinked.length }}건</span>
      </div>
      <el-table :data="unlinked" border :height="tableHeight" empty-text="미연결 건물이 없습니다">
        <el-table-column prop="bdName" label="건물명" min-width="160" />
        <el-table-column prop="bdAddr" label="주소" min-width="200" show-overflow-tooltip />
        <el-table-column prop="custCompName" label="고객사" min-width="130" />
        <el-table-column label="사업자번호" width="130" align="center">
          <template #default="{ row }">{{ util.formatBizNo(row.bizNo) }}</template>
        </el-table-column>
        <el-table-column label="연락처" width="130" align="center">
          <template #default="{ row }">{{ util.formatTel(row.custTel) }}</template>
        </el-table-column>
        <el-table-column label="연결/추천" width="130" align="center">
          <template #default="{ row }">
            <button v-if="row.mgmtJoined" class="lr-btn-connect" @click="connect(row)">건물연결</button>
            <button v-else class="lr-btn-invite" @click="invite(row)">가입추천</button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <!-- 전체 목록 -->
    <template v-else>
      <p class="lr-desc">내가 등록한 전체 건물과 관리주체 연결상태입니다. 미연결 건물은 [초대링크]로 고객에게 가입을 권유할 수 있습니다.</p>
      <div class="lr-search">
        <input class="lr-in" v-model="aq.bdName" placeholder="건물명" @keyup.enter="loadAll" />
        <input class="lr-in" v-model="aq.bizNo" placeholder="사업자번호(하이픈 무관)" @keyup.enter="loadAll" />
        <button class="lr-btn-search" @click="loadAll">검색</button>
        <span class="lr-cnt">전체 {{ allList.length }}건</span>
      </div>
      <el-table :data="allList" border :height="tableHeight" empty-text="등록된 건물이 없습니다">
        <el-table-column prop="bdName" label="건물명" min-width="160" />
        <el-table-column prop="bdAddr" label="주소" min-width="200" show-overflow-tooltip />
        <el-table-column prop="custCompName" label="고객사" min-width="130" />
        <el-table-column label="사업자번호" width="130" align="center">
          <template #default="{ row }">{{ util.formatBizNo(row.bizNo) }}</template>
        </el-table-column>
        <el-table-column label="연락처" width="130" align="center">
          <template #default="{ row }">{{ util.formatTel(row.custTel) }}</template>
        </el-table-column>
        <el-table-column label="연결상태" width="120" align="center">
          <template #default="{ row }">
            <span class="lr-cstat" :class="linkClass(row.linkStat)">{{ linkLabel(row.linkStat) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="관리주체" min-width="130">
          <template #default="{ row }">{{ activeLink(row.linkStat) ? (row.mgmtCompName || '-') : '-' }}</template>
        </el-table-column>
        <el-table-column label="연결/추천" width="130" align="center">
          <template #default="{ row }">
            <template v-if="!row.linkStat || row.linkStat === '03' || row.linkStat === '04'">
              <button v-if="row.mgmtJoined" class="lr-btn-connect" @click="connect(row)">건물연결</button>
              <button v-else class="lr-btn-invite" @click="invite(row)">가입추천</button>
            </template>
            <span v-else style="color:#9ca3af;font-size:12px;">-</span>
          </template>
        </el-table-column>
      </el-table>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { util } from '~/global'
import MgmtLink from '~/models/mgmtlink'

// 표를 화면 끝까지 늘림 (검색/탭 영역 제외한 잔여 높이)
const tableHeight = ref(window.innerHeight - 220)
const onResize = () => { tableHeight.value = window.innerHeight - 220 }

const mode = ref<'req' | 'unlinked' | 'all'>('req')
const list = ref<any[]>([])
const filter = ref('01')

const unlinked = ref<any[]>([])
const uq = reactive({ bdName: '', bizNo: '' })

const allList = ref<any[]>([])
const aq = reactive({ bdName: '', bizNo: '' })

// 거절(03)·해제(04)는 활성연결이 아니므로 '미연결'로 표시 (재연결/추천 가능)
const linkLabel = (s: string) => ({ '01': '동의대기', '02': '연결됨' } as any)[s] || '미연결'
const linkClass = (s: string) => ({ '01': 'st-wait', '02': 'st-on' } as any)[s] || 'st-none'
const activeLink = (s: string) => s === '01' || s === '02'

const load = async () => {
  const res = await MgmtLink.requests()
  if (util.checkResult(res.result)) {
    const all = res.requestList ?? []
    list.value = filter.value ? all.filter((r: any) => r.linkStat === filter.value) : all
  }
}
const loadUnlinked = async () => {
  const res = await MgmtLink.unlinked({ ...uq })
  if (util.checkResult(res.result)) unlinked.value = res.buildingList ?? []
}
const loadAll = async () => {
  const res = await MgmtLink.allBuildings({ ...aq })
  if (util.checkResult(res.result)) allList.value = res.buildingList ?? []
}
const setMode = (m: 'req' | 'unlinked' | 'all') => {
  mode.value = m
  if (m === 'req') load()
  else if (m === 'unlinked') loadUnlinked()
  else loadAll()
}
const setFilter = (f: string) => { filter.value = f; load() }
const matchLabel = (f: string) => ({ MATCH: '🟢 일치', MISMATCH: '🔴 불일치', CHECK: '🟠 확인필요' } as any)[f] || '🟠 확인필요'
const matchClass = (f: string) => ({ MATCH: 'm-ok', MISMATCH: 'm-no', CHECK: 'm-chk' } as any)[f] || 'm-chk'
const agree = async (row: any) => {
  if (row.matchFlag === 'MISMATCH') {
    if (!window.confirm(`⚠️ 불일치 경고\n\n요청 관리주체: ${row.mgmtCompName}\n계약 고객: ${row.custCompName}\n\n요청한 관리주체와 이 건물의 계약 고객 사업자번호가 다릅니다.\n관계없는 건물이 연결될 수 있습니다. 정말 동의하시겠습니까?`)) return
  } else if (row.matchFlag === 'CHECK') {
    if (!window.confirm(`사업자번호 정보가 부족해 일치 여부를 확인할 수 없습니다.\n요청 관리주체: ${row.mgmtCompName} / 계약 고객: ${row.custCompName}\n계약 고객이 맞는지 확인 후 동의하세요. 진행할까요?`)) return
  }
  const res = await MgmtLink.agree(row.linkSeq)
  if (util.checkResult(res.result)) { util.alert('연결에 동의했습니다.'); load() }
}
const reject = async (row: any) => {
  const rsn = window.prompt('거절 사유를 입력하세요 (선택)') || ''
  const res = await MgmtLink.reject(row.linkSeq, rsn)
  if (util.checkResult(res.result)) { util.alert('연결 요청을 거절했습니다.'); load() }
}
const connect = async (row: any) => {
  if (!window.confirm(`이미 가입된 관리주체에게 «${row.bdName}» 건물 연결을 요청합니다.\n관리주체가 동의하면 연결됩니다. 진행할까요?`)) return
  const res = await MgmtLink.connect(row.bdSeq)
  if (util.checkResult(res.result)) {
    util.alert('관리주체에게 건물연결을 요청했습니다. 동의 시 연결됩니다.')
    if (mode.value === 'unlinked') loadUnlinked(); else loadAll()
  }
}
const invite = async (row: any) => {
  const res = await MgmtLink.createInvite(row.bdSeq)
  if (!util.checkResult(res.result)) return
  const link = `${window.location.origin}/signup/invite/${res.inviteSeq}`
  let copied = false
  try {
    await navigator.clipboard.writeText(link)
    copied = true
  } catch (e) { copied = false }
  window.prompt(
    `가입추천 링크가 생성되었습니다.${copied ? ' (클립보드에 복사됨)' : ''}\n아래 링크를 고객에게 보내세요. (복사: Ctrl/⌘+C)`,
    link
  )
}
onMounted(() => { window.addEventListener('resize', onResize); load() })
onUnmounted(() => window.removeEventListener('resize', onResize))
</script>

<style scoped>
.lr-wrap { padding: 18px 22px; }
.lr-hd { font-size: 18px; font-weight: 800; color: #1f2937; }
.lr-desc { font-size: 13px; color: #6b7280; margin: 6px 0 14px; line-height: 1.5; }
.lr-modetab { display: flex; gap: 4px; border-bottom: 2px solid #e5e7eb; margin: 14px 0 16px; }
.lr-mtab { height: 38px; padding: 0 20px; border: none; background: transparent; color: #6b7280; font-weight: 700; font-size: 14px; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; }
.lr-mtab.on { color: #ED5C43; border-bottom-color: #ED5C43; }
.lr-filter { display: flex; gap: 8px; margin-bottom: 12px; }
.lr-tab { height: 34px; padding: 0 16px; border: 1px solid #d0d0d0; background: #fff; color: #555; border-radius: 6px; font-weight: 600; cursor: pointer; }
.lr-tab.on { background: #ED5C43; color: #fff; border-color: #ED5C43; }
.lr-search { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.lr-in { width: 200px; height: 36px; padding: 0 10px; border: 1px solid #d0d0d0; border-radius: 6px; box-sizing: border-box; }
.lr-btn-search { height: 36px; padding: 0 18px; background: #ED5C43; color: #fff; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
.lr-cnt { font-size: 13px; color: #6b7280; margin-left: 6px; }
.lr-btn-ok { padding: 4px 12px; background: #ED5C43; color: #fff; border: none; border-radius: 5px; font-size: 12px; font-weight: 600; cursor: pointer; margin-right: 4px; }
.lr-btn-no { padding: 4px 12px; background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; border-radius: 5px; font-size: 12px; cursor: pointer; }
.lr-btn-invite { padding: 4px 12px; background: #fff; color: #ED5C43; border: 1px solid #ED5C43; border-radius: 5px; font-size: 12px; font-weight: 600; cursor: pointer; }
.lr-btn-connect { padding: 4px 12px; background: #ED5C43; color: #fff; border: none; border-radius: 5px; font-size: 12px; font-weight: 600; cursor: pointer; }
.lr-stat { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
.lr-stat.s01 { background: #FEF3C7; color: #92400E; }
.lr-stat.s02 { background: #D1FAE5; color: #065F46; }
.lr-stat.s03 { background: #FEE2E2; color: #991B1B; }
.lr-mgmtname { font-weight: 600; color: #1f2937; margin-right: 8px; }
.lr-match { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; white-space: nowrap; }
.lr-match.m-ok { background: #D1FAE5; color: #065F46; }
.lr-match.m-no { background: #FEE2E2; color: #991B1B; }
.lr-match.m-chk { background: #FEF3C7; color: #92400E; }
.lr-rsn { font-size: 11px; color: #991B1B; }
.lr-cstat { font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 10px; }
.lr-cstat.st-on { background: #D1FAE5; color: #065F46; }
.lr-cstat.st-wait { background: #FEF3C7; color: #92400E; }
.lr-cstat.st-off { background: #FEE2E2; color: #991B1B; }
.lr-cstat.st-none { background: #F3F4F6; color: #6B7280; }
</style>
