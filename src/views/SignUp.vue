<template>
  <div class="flex-container" style="margin-top: 5%">
    <el-card class="box-card signup-card">
      <div style="display: flex; justify-content: center; align-items: center; margin-bottom: 5px">
        <h1 style="display: flex; justify-content: center">우리의 안전,</h1>
      </div>
      <div style="display: flex; justify-content: center; align-items: center; margin-bottom: 24px">
        <img alt="zkeep" src="../assets/logo.svg" />
        <h1>에 오신걸 환영합니다.</h1>
      </div>

      <!-- 단계 표시 -->
      <div class="signup-steps">
        <div class="signup-step" :class="{ active: step === 1, done: step > 1 }">
          <span class="step-num">1</span>유형·약관
        </div>
        <div class="signup-step-arrow">→</div>
        <div class="signup-step" :class="{ active: step === 2, done: step > 2 }">
          <span class="step-num">2</span>계정 정보
        </div>
        <div class="signup-step-arrow">→</div>
        <div class="signup-step" :class="{ active: step === 3 }">
          <span class="step-num">3</span>사업자 정보
        </div>
      </div>

      <!-- [1단계] 약관 동의 -->
      <div v-if="step === 1">
        <!-- 초대링크 안내 배너 -->
        <div v-if="inviteBanner" style="margin-bottom:16px;padding:12px 14px;background:#FFF0EE;border:1px solid #F3C0B8;border-radius:8px;font-size:13px;color:#9A3412;line-height:1.5;">
          🔗 {{ inviteBanner }}
        </div>
        <!-- 가입 유형 (1단계) -->
        <div style="margin-bottom: 20px;">
          <div style="font-size:14px;color:#333;margin-bottom:8px;font-weight:700;">가입 유형을 선택하세요</div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="signup-type-btn" :class="{ active: item.company.compType === '01' }" @click="item.company.compType = '01'">안전점검업체</button>
            <button type="button" class="signup-type-btn" :class="{ active: item.company.compType === '02' }" @click="item.company.compType = '02'">관리주체</button>
          </div>
          <div style="font-size:12px;color:#888;margin-top:6px;line-height:1.5;">
            {{ item.company.compType === '02'
               ? '건물주·관리사무소·상주업체·프랜차이즈 — 점검결과 조회·직접점검·설비·결함·보고서 중심'
               : '전기안전관리대행·소방점검·시설관리 — 고객·계약·청구·매출 포함 전체 기능' }}
          </div>
        </div>
        <div class="terms-divider" />

        <div class="terms-section-label">필수 약관에 모두 동의하셔야 가입이 가능합니다.</div>

        <!-- 전체 동의 -->
        <div class="terms-all-row" @click="toggleAll">
          <div class="terms-chk" :class="{ checked: allTermsAgreed }">
            <svg v-if="allTermsAgreed" viewBox="0 0 16 16" fill="none"><path d="M3 8L6.5 11.5L13 5" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>
          </div>
          <span class="terms-all-text">필수 약관 전체 동의</span>
        </div>
        <div class="terms-divider" />

        <div v-for="t in termsItems" :key="t.type" class="terms-row">
          <div class="terms-chk" :class="{ checked: t.agreed }" @click="t.agreed = !t.agreed">
            <svg v-if="t.agreed" viewBox="0 0 16 16" fill="none"><path d="M3 8L6.5 11.5L13 5" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>
          </div>
          <span class="terms-row-label">{{ t.label }} <span class="terms-required">[필수]</span></span>
          <button class="terms-view-btn" @click.stop="openTermsModal(t)">보기</button>
        </div>

        <button
          class="signup-next-btn"
          :class="{ active: allTermsAgreed }"
          :disabled="!allTermsAgreed"
          @click="goStep2"
        >다음 단계 →</button>
        <div style="text-align:center; margin-top: 12px">
          <el-link :underline="false" @click="router.push('/signin')" style="font-size:13px; color:#aaa">로그인으로 돌아가기</el-link>
        </div>
      </div>

      <!-- [2단계] 기본 정보 입력 -->
      <div v-if="step === 2">
        <div>
          <div class="su-section">계정 정보</div>
          <div style="margin-bottom: 4px; display:flex; gap:6px; width:400px;">
            <el-input v-model="item.memId" placeholder="아이디를 입력하세요." style="flex:1; height: 40px" />
            <button type="button" class="su-lookup-btn" @click="checkId">중복확인</button>
          </div>
          <div v-if="idCheck.msg" class="su-hint" :class="idCheck.ok ? 'ok' : 'no'" style="margin-bottom:8px;">{{ idCheck.msg }}</div>
          <div style="margin-bottom: 10px; height:6px;" v-else></div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memPwd" placeholder="비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 4px;">
            <el-input v-model="item.newPwd" placeholder="한번 더 비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
          </div>
          <div v-if="pwMatch" class="su-hint" :class="pwMatch === 'ok' ? 'ok' : 'no'" style="margin-bottom:8px;">
            {{ pwMatch === 'ok' ? 'OK — 비밀번호가 일치합니다.' : 'NO — 비밀번호가 일치하지 않습니다.' }}
          </div>
          <div style="margin-bottom: 10px; height:6px;" v-else></div>

          <div style="margin-bottom: 10px">
            <el-input v-model="item.memTel" placeholder="연락처를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memEmail" placeholder="이메일을 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="display:flex; gap:8px">
            <button style="flex:0 0 80px; height: 40px; background: #f0f0f0; color:#555; border:none; border-radius:6px; cursor:pointer" @click="step = 1">← 이전</button>
            <button style="flex:1; height: 40px; background-color: #ee5f39; color: white; border:none; border-radius:6px; cursor:pointer" @click="goStep3">다음 단계 →</button>
          </div>
        </div>
      </div>

      <!-- [3단계] 사업자 정보 -->
      <div v-if="step === 3">
        <div>
          <div class="su-section">{{ item.company.compType === '02' ? '관리주체 정보' : '사업자 정보' }}</div>
          <p style="font-size:12px;color:#888;margin:0 0 12px;line-height:1.5;">사업자번호를 입력 후 <b>조회</b>하면 등록된 정보가 자동입력됩니다. (없으면 직접 입력)</p>
          <!-- 사업자번호 + 조회 -->
          <div style="margin-bottom: 10px; display:flex; gap:6px; width:400px;">
            <el-input v-model="item.company.bizNo" @input="autoBizNoHyphen($event)" maxlength="12" placeholder="사업자번호를 입력하세요." style="flex:1; height: 40px" />
            <button type="button" class="su-lookup-btn" @click="lookupBizNo">조회</button>
          </div>
          <div v-if="bizCandidates.length" class="su-cand">
            🔗 연결 가능한 건물 <b>{{ bizCandidates.length }}건</b> — 가입 완료 후 <b>[내 건물 연결]</b> 메뉴에서 점검업체에 연결을 요청하세요.
            <div class="su-cand-list">
              <span v-for="(b, i) in bizCandidates.slice(0, 5)" :key="i" class="su-cand-item">{{ b.bdName }}<small>({{ b.inspCompName }})</small></span>
              <span v-if="bizCandidates.length > 5" class="su-cand-more">외 {{ bizCandidates.length - 5 }}건</span>
            </div>
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.compName" :placeholder="item.company.compType === '02' ? '회사/건물주명' : '사업자명'" style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.ceoName" placeholder="대표자명을 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.compAddr" placeholder="주소를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.compAddrDtl" placeholder="상세주소를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="display:flex; gap:8px">
            <button style="flex:0 0 80px; height: 40px; background: #f0f0f0; color:#555; border:none; border-radius:6px; cursor:pointer" @click="step = 2">← 이전</button>
            <button style="flex:1; height: 40px; background-color: #ee5f39; color: white; border:none; border-radius:6px; cursor:pointer" @click="clickSignup">가입신청 완료</button>
          </div>
        </div>
      </div>
    </el-card>
  </div>

  <!-- 약관 모달 -->
  <div v-if="termsModal.show" class="terms-modal-overlay" @click.self="termsModal.show = false">
    <div class="terms-modal">
      <div class="terms-modal-hd">
        <h3>{{ termsModal.title }}</h3>
        <button @click="termsModal.show = false">✕</button>
      </div>
      <div class="terms-modal-bd">
        <div v-if="termsModal.loading" style="text-align:center;padding:40px;color:#aaa">불러오는 중...</div>
        <div v-else class="terms-modal-text" v-html="termsModal.content" />
      </div>
      <div class="terms-modal-ft">
        <button class="btn-agree" @click="agreeFromModal(termsModal.currentItem)">동의하고 닫기</button>
        <button class="btn-close" @click="termsModal.show = false">닫기</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { request, util } from '~/global'
import { Company, User } from '~/models'
import MgmtLink from '~/models/mgmtlink'
import Terms, { TERMS_LABEL } from '~/models/terms'
import router from '~/router'

const route = useRoute()
const store = useStore()
const step = ref(1)

import { ref } from 'vue'

// 초대링크 가입 안내 배너
const inviteBanner = ref('')

const termsItems = reactive([
  { type: 'TERMS',   label: TERMS_LABEL['TERMS'],   agreed: false, artcSeq: 0 },
  { type: 'PRIVACY', label: TERMS_LABEL['PRIVACY'], agreed: false, artcSeq: 0 },
  { type: 'REFUND',  label: TERMS_LABEL['REFUND'],  agreed: false, artcSeq: 0 },
])

const termsModal = reactive({
  show: false,
  title: '',
  content: '',
  loading: false,
  currentItem: null as any,
})

const allTermsAgreed = computed(() => termsItems.every(i => i.agreed))

function toggleAll() {
  const next = !allTermsAgreed.value
  termsItems.forEach(i => { i.agreed = next })
}

async function openTermsModal(item: typeof termsItems[0]) {
  termsModal.currentItem = item
  termsModal.title = item.label
  termsModal.content = ''
  termsModal.loading = true
  termsModal.show = true
  try {
    const res = await Terms.getLatest(item.type as any)
    if (res?.article) {
      termsModal.content = res.article.content || '내용이 없습니다.'
      item.artcSeq = res.article.artcSeq
    }
  } catch (e) {}
  termsModal.loading = false
}

function agreeFromModal(item: any) {
  if (item) item.agreed = true
  termsModal.show = false
}

function goStep2() {
  if (!allTermsAgreed.value) return
  step.value = 2
}

const item = reactive({
  memId: '',
  memName: '',
  memPwd: '',
  newPwd: '',
  memTel: '',
  memEmail: '',
  memType: '01',
  company: {
    compSeq: 0,
    compName: '',
    compType: '01',
    ceoName: '',
    bizNo: '',
    compTel: '',
    compEmail: '',
    compAddr: '',
    compAddrDtl: '',
  },
  compList: [],
  inviteToken: '',
})

const company = {
  compSeq: 0, compName: '', compType: '01', ceoName: '',
  bizNo: '', compTel: '', compEmail: '', compAddr: '', compAddrDtl: '',
}

onMounted(async () => {
  const res = await Company.listUnContractCompany()
  item.compList = res.compList

  // 점검업체 초대링크로 진입한 경우: 관리주체(02)로 고정 + 건물/고객사 정보 프리필
  // URL 단순화: /signup/invite/{inviteId} (구형 /signup?invite= 도 호환)
  const inviteId = (route.params.inviteId as string) || (route.query.invite as string) || ''
  if (inviteId) {
    try {
      const ir: any = await MgmtLink.inviteInfo(inviteId)
      if (ir.result?.code === 1 && ir.invite) {
        const v = ir.invite
        if (v.expired || v.inviteStat === '03') {
          util.alert('만료된 초대링크입니다. 점검업체에 재발급을 요청하세요.')
        } else if (v.inviteStat === '02') {
          util.alert('이미 가입에 사용된 초대링크입니다.')
        } else {
          item.inviteToken = v.inviteToken   // 가입 연동은 토큰으로
          item.company.compType = '02'
          item.company.bizNo = util.formatBizNo(v.custBizNo)
          item.company.compName = v.custCompName || ''
          item.company.ceoName = v.ceoName || ''
          item.company.compAddr = v.compAddr || ''
          item.company.compAddrDtl = v.compAddrDtl || ''
          item.company.compTel = v.compTel || ''
          inviteBanner.value = `${v.inspCompName || '점검업체'}의 초대로 가입합니다. 가입 완료 시 «${v.bdName || '해당 건물'}» 점검결과를 조회할 수 있습니다.`
        }
      }
    } catch (e) { /* 무시: 일반 가입으로 진행 */ }
  }
})

const compSearch = (str: string, callback: any) => {
  const result = str ? item.compList.filter(compSearchFilter(str)) : item.compList
  callback(result)
}
const compSearchFilter = (queryString: string) => (comp: any) =>
  comp.compName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0

const handleCompSelect = (comp: any) => {
  item.company.compSeq = comp.compSeq
  item.company.compName = comp.compName
  item.company.ceoName = comp.ceoName
  item.company.compAddr = comp.compAddr
  item.company.compAddrDtl = comp.compAddrDtl
  item.company.compTel = comp.compTel
  item.company.compEmail = comp.compEmail
}

const clearCompany = () => { item.company = util.clone(company) }
const autoBizNoHyphen = (val: string) => { item.company.bizNo = util.autoBizNoHyphen(val) }

// 사업자번호 내부 통합검색(고객사+건물) → 자동입력 + 연결후보 안내
const bizCandidates = ref<any[]>([])
const lookupBizNo = async () => {
  const bizNo = (item.company.bizNo || '').replace(/[^0-9]/g, '')
  if (bizNo.length !== 10) { util.alert('사업자번호 10자리를 입력하세요.'); return }
  const res: any = await Company.bizSearch(bizNo)
  const c = res.company
  const builds = res.buildings || []
  bizCandidates.value = builds
  if (c) {
    item.company.compName = c.compName ?? item.company.compName
    item.company.ceoName = c.ceoName ?? item.company.ceoName
    item.company.compAddr = c.compAddr ?? item.company.compAddr
    item.company.compAddrDtl = c.compAddrDtl ?? item.company.compAddrDtl
  }
  if (c || builds.length) {
    util.alert('등록된 정보를 불러왔습니다.' + (builds.length ? ('\n연결 가능한 건물 ' + builds.length + '건 — 가입 후 [내 건물 연결]에서 요청하세요.') : ''))
  } else {
    util.alert('내부 조회 결과가 없습니다. 정보를 직접 입력해 주세요.')
  }
}

// 아이디 중복확인
const idCheck = reactive({ ok: false, msg: '' })
const checkId = async () => {
  if (!item.memId) { util.alert('아이디를 입력하세요'); return }
  const res = await User.checkDupleMember({ memId: item.memId })
  if (res.result.code === 1) { idCheck.ok = true; idCheck.msg = '사용 가능한 아이디입니다.' }
  else { idCheck.ok = false; idCheck.msg = res.result.msg || '이미 사용중인 아이디입니다.' }
}
watch(() => item.memId, () => { idCheck.ok = false; idCheck.msg = '' })

// 비밀번호 일치 실시간 표시
const pwMatch = computed(() => {
  if (!item.memPwd || !item.newPwd) return ''
  return item.memPwd === item.newPwd ? 'ok' : 'no'
})

// 2단계(계정) → 3단계(사업자) : 계정 정보 검증
async function goStep3() {
  if (!item.memId) { util.alert('아이디를 입력하세요'); return }
  if (!idCheck.ok) { util.alert('아이디 중복확인을 해주세요'); return }
  if (!item.memPwd) { util.alert('비밀번호를 입력하세요'); return }
  if (!item.newPwd) { util.alert('비밀번호를 한번 더 입력하세요'); return }
  if (item.memPwd !== item.newPwd) { util.alert('비밀번호가 일치하지 않습니다'); return }
  step.value = 3
}

async function clickSignup() {
  if (!item.memId) { util.error('로그인 아이디를 입력하세요'); return }
  if (!item.memPwd) { util.alert('비밀번호를 입력하세요'); return }
  if (!item.newPwd) { util.alert('비밀번호를 입력하세요'); return }

  let res = await User.checkDupleMember({ memId: item.memId })
  if (res.result.code !== 1) { util.alert(res.result.msg); return }

  if (item.memPwd !== item.newPwd) { util.alert('비밀번호가 정확하지 않습니다'); return }

  const bizNo = item.company.bizNo.replace(/[^0-9]/g, '')
  if (bizNo.length !== 10) { util.alert('사업자번호를 입력하세요.'); return }

  res = await Company.searchCompNo({ bizNo })
  if (res.result.code !== 1) { util.alert(res.result.msg); return }

  if (!item.company.compName) { util.alert('사업장 이름을 입력하세요'); return }
  if (!item.company.ceoName) { util.alert('대표자명을 입력하세요'); return }

  util.loading(true)
  item.memName = item.company.compName
  item.company.compTel = item.memTel
  item.company.compEmail = item.memEmail
  item.company.bizNo = bizNo
  // 관리주체(02)는 대표계정(10)으로 가입 → 관리주체 메뉴 전체 접근. 점검업체(01)는 기존 유지.
  item.memType = item.company.compType === '02' ? '10' : item.memType

  res = await User.joinMemWithCompany(item)
  util.loading(false)

  if (res.result?.code === 1) {
    util.messagebox('알림', '회원가입이 완료되었습니다.', () => {})
  } else {
    util.alert(res.result?.msg || '오류가 발생했습니다. 관리자에게 문의하세요.')
    return
  }
  // 가입 직후 기존 세션(예: 초대링크를 보낸 점검업체 로그인) 잔존 방지 → 깨끗이 로그인하도록 초기화
  store.commit('setLogout')
  try { localStorage.removeItem('vuex') } catch (e) {}
  router.push('/signin')
}
</script>

<style scoped>
.signup-card { width: 440px; }

.signup-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
}
.signup-step {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #bbb;
  font-weight: 500;
}
.signup-step.active { color: #f26e52; font-weight: 700; }
.signup-step.done { color: #2e9e5b; }
.step-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #e0e0e0;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.signup-step.active .step-num { background: #f26e52; }
.signup-step.done .step-num { background: #2e9e5b; }
.signup-step-arrow { color: #ddd; font-size: 16px; }

.terms-section-label {
  font-size: 13px;
  color: #888;
  margin-bottom: 16px;
  text-align: center;
}

.terms-all-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  background: #fff8f5;
  border: 1.5px solid #f26e52;
  border-radius: 8px;
  cursor: pointer;
  margin-bottom: 12px;
}
.terms-all-text { font-size: 14px; font-weight: 700; color: #1a1a1a; }

.terms-chk {
  width: 20px;
  height: 20px;
  border-radius: 5px;
  border: 2px solid #d0d0d0;
  background: #fff;
  flex-shrink: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}
.terms-chk.checked { background: #f26e52; border-color: #f26e52; }
.terms-chk svg { width: 12px; height: 12px; }

.terms-divider { height: 1px; background: #f0f0f0; margin-bottom: 12px; }
.su-section { font-size: 13px; font-weight: 800; color: #374151; margin: 6px 0 10px; }
.su-section:not(:first-child) { margin-top: 18px; }
.su-lookup-btn { flex: 0 0 72px; height: 40px; background: #4A4A4A; color: #fff; border: none; border-radius: 6px; font-weight: 700; font-size: 13px; cursor: pointer; white-space: nowrap; }
.su-lookup-btn:hover { background: #333; }
.su-hint { font-size: 12px; font-weight: 700; }
.su-hint.ok { color: #1d9c4f; }
.su-hint.no { color: #e23b3b; }
.su-cand { width: 400px; background: #FFF0EE; border: 1px solid #F6C9C1; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; font-size: 12px; color: #9A3B2C; line-height: 1.5; }
.su-cand-list { margin-top: 6px; display: flex; flex-wrap: wrap; gap: 4px; }
.su-cand-item { background: #fff; border: 1px solid #F6C9C1; border-radius: 4px; padding: 2px 6px; font-size: 11px; color: #555; }
.su-cand-item small { color: #999; margin-left: 3px; }
.su-cand-more { font-size: 11px; color: #9A3B2C; align-self: center; }

.terms-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}
.terms-row-label { flex: 1; font-size: 13px; color: #333; }
.terms-required { font-size: 11px; color: #f26e52; font-weight: 600; margin-left: 3px; }
.terms-view-btn {
  font-size: 12px;
  color: #666;
  background: none;
  border: 1px solid #ddd;
  border-radius: 5px;
  padding: 3px 9px;
  cursor: pointer;
}
.terms-view-btn:hover { background: #f5f5f5; }

.signup-next-btn {
  width: 400px;
  height: 40px;
  margin-top: 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  background: #e0e0e0;
  color: #999;
  transition: all 0.2s;
}
.signup-next-btn.active { background: #ee5f39; color: #fff; }

/* 약관 모달 */
.terms-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
}
.terms-modal {
  background: #fff;
  border-radius: 12px;
  width: 600px;
  max-height: 78vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 40px rgba(0,0,0,0.18);
}
.terms-modal-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 22px 14px;
  border-bottom: 1px solid #f0f0f0;
}
.terms-modal-hd h3 { font-size: 15px; font-weight: 700; }
.terms-modal-hd button {
  background: none; border: none; font-size: 16px; color: #999; cursor: pointer;
}
.terms-modal-bd { flex: 1; overflow-y: auto; padding: 18px 22px; }
.terms-modal-text { font-size: 13px; line-height: 1.8; color: #333; white-space: pre-wrap; }
.terms-modal-ft {
  display: flex;
  gap: 8px;
  padding: 14px 22px;
  border-top: 1px solid #f0f0f0;
  justify-content: flex-end;
}
.btn-agree {
  padding: 8px 20px;
  background: #f26e52;
  color: #fff;
  border: none;
  border-radius: 7px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}
.btn-close {
  padding: 8px 16px;
  background: #f5f5f5;
  color: #555;
  border: none;
  border-radius: 7px;
  font-size: 13px;
  cursor: pointer;
}

.my-auto :deep(.el-input__inner) { height: 40px !important; }

/* 가입 유형 선택 버튼 */
.signup-type-btn {
  flex: 1; height: 44px; border: 1px solid #d0d0d0; background: #fff; color: #555;
  border-radius: 6px; cursor: pointer; font-weight: 700; font-size: 14px; transition: all .12s;
}
.signup-type-btn:hover { border-color: #ee5f39; color: #ee5f39; }
.signup-type-btn.active { background: #ee5f39; color: #fff; border-color: #ee5f39; }
</style>
