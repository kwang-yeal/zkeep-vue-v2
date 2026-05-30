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
          <span class="step-num">1</span>약관 동의
        </div>
        <div class="signup-step-arrow">→</div>
        <div class="signup-step" :class="{ active: step === 2 }">
          <span class="step-num">2</span>기본 정보 입력
        </div>
      </div>

      <!-- [1단계] 약관 동의 -->
      <div v-if="step === 1">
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
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memId" placeholder="아이디를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memPwd" placeholder="비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.newPwd" placeholder="한번 더 비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-autocomplete
              v-model="item.company.compName"
              :fetch-suggestions="compSearch"
              clearable
              class="my-auto"
              value-key="compName"
              placeholder="사업자명"
              @clear="clearCompany"
              @select="handleCompSelect"
              style="width: 400px;"
            />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.bizNo" @input="autoBizNoHyphen($event)" maxlength="12" placeholder="사업자번호를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.ceoName" placeholder="대표자명를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.compAddr" placeholder="주소를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.company.compAddrDtl" placeholder="상세주소를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memTel" placeholder="대표 전화번호를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="margin-bottom: 10px">
            <el-input v-model="item.memEmail" placeholder="대표 이메일를 입력하세요." style="width: 400px; height: 40px" />
          </div>
          <div style="display:flex; gap:8px">
            <button style="flex:0 0 80px; height: 40px; background: #f0f0f0; color:#555; border:none; border-radius:6px; cursor:pointer" @click="step = 1">← 이전</button>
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
import { reactive, computed, onMounted } from 'vue'
import { request, util } from '~/global'
import { Company, User } from '~/models'
import Terms, { TERMS_LABEL } from '~/models/terms'
import router from '~/router'

const step = ref(1)

import { ref } from 'vue'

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
})

const company = {
  compSeq: 0, compName: '', compType: '01', ceoName: '',
  bizNo: '', compTel: '', compEmail: '', compAddr: '', compAddrDtl: '',
}

onMounted(async () => {
  const res = await Company.listUnContractCompany()
  item.compList = res.compList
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

  res = await User.joinMemWithCompany(item)
  util.loading(false)

  if (res.result?.code === 1) {
    util.messagebox('알림', '회원가입이 완료되었습니다.', () => {})
  } else {
    util.alert(res.result?.msg || '오류가 발생했습니다. 관리자에게 문의하세요.')
    return
  }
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
</style>
