<template>
  <div class="terms-agree-page">
    <div class="terms-agree-card">
      <div class="terms-agree-header">
        <img alt="zkeep" src="../assets/logo.svg" class="terms-logo" />
        <h2>서비스 이용을 위해 약관 동의가 필요합니다</h2>
        <p class="terms-agree-sub">아래 필수 약관에 모두 동의하셔야 서비스를 이용하실 수 있습니다.</p>
      </div>

      <!-- 전체 동의 -->
      <div class="terms-all-agree" @click="toggleAll">
        <div class="terms-checkbox" :class="{ checked: allChecked }">
          <svg v-if="allChecked" viewBox="0 0 16 16" fill="none"><path d="M3 8L6.5 11.5L13 5" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>
        </div>
        <span class="terms-all-label">필수 약관 전체 동의</span>
      </div>

      <div class="terms-divider" />

      <!-- 개별 약관 항목 -->
      <div v-for="item in termsItems" :key="item.type" class="terms-item">
        <div class="terms-item-row">
          <div class="terms-checkbox" :class="{ checked: item.agreed }" @click="item.agreed = !item.agreed">
            <svg v-if="item.agreed" viewBox="0 0 16 16" fill="none"><path d="M3 8L6.5 11.5L13 5" stroke="white" stroke-width="2" stroke-linecap="round"/></svg>
          </div>
          <span class="terms-item-label">
            {{ item.label }}
            <span class="terms-badge-required">[필수]</span>
          </span>
          <button class="terms-view-btn" @click="openModal(item)">내용 보기</button>
        </div>
      </div>

      <button
        class="terms-confirm-btn"
        :class="{ active: allChecked }"
        :disabled="!allChecked"
        @click="confirmAgree"
      >
        동의하고 서비스 시작하기
      </button>

      <div class="terms-footer-links">
        <span @click="openModal(termsItems[0])">이용약관</span>
        <span class="terms-sep">·</span>
        <span @click="openModal(termsItems[1])">개인정보처리방침</span>
        <span class="terms-sep">·</span>
        <span @click="openModal(termsItems[2])">환불규정</span>
      </div>

      <button class="terms-logout-btn" @click="doLogout">로그아웃</button>
    </div>

    <!-- 약관 내용 모달 -->
    <div v-if="modal.show" class="terms-modal-overlay" @click.self="modal.show = false">
      <div class="terms-modal">
        <div class="terms-modal-header">
          <h3>{{ modal.title }}</h3>
          <button class="terms-modal-close" @click="modal.show = false">✕</button>
        </div>
        <div class="terms-modal-body">
          <div v-if="modal.loading" class="terms-modal-loading">불러오는 중...</div>
          <div v-else-if="modal.content" class="terms-modal-content" v-html="modal.content" />
          <div v-else class="terms-modal-empty">약관 내용을 불러올 수 없습니다.</div>
        </div>
        <div class="terms-modal-footer">
          <button class="terms-modal-agree-btn" @click="agreeFromModal(modal.type, modal.artcSeq)">동의</button>
          <button class="terms-modal-close-btn" @click="modal.show = false">닫기</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { util } from '~/global'
import Terms, { TERMS_LABEL } from '~/models/terms'
import router from '~/router'
import { Login } from '~/models'

const store = useStore()

const termsItems = reactive([
  { type: 'TERMS',   label: TERMS_LABEL['TERMS'],   agreed: false, artcSeq: 0 },
  { type: 'PRIVACY', label: TERMS_LABEL['PRIVACY'], agreed: false, artcSeq: 0 },
  { type: 'REFUND',  label: TERMS_LABEL['REFUND'],  agreed: false, artcSeq: 0 },
])

const modal = reactive({
  show: false,
  title: '',
  type: '',
  content: '',
  artcSeq: 0,
  loading: false,
})

const allChecked = computed(() => termsItems.every(i => i.agreed))

onMounted(async () => {
  // 이미 동의한 항목 체크
  try {
    const res = await Terms.getAgreeStatus()
    if (res?.result?.code === 1 && res.allAgreed) {
      store.commit('setTermsAgreed', true)
      router.replace('/management/dashboard')
    }
  } catch (e) { /* 미로그인 상태일 수도 있음 */ }
})

function toggleAll() {
  const next = !allChecked.value
  termsItems.forEach(i => { i.agreed = next })
}

async function openModal(item: typeof termsItems[0]) {
  modal.show = true
  modal.title = item.label
  modal.type = item.type
  modal.artcSeq = item.artcSeq
  modal.content = ''
  modal.loading = true
  try {
    const res = await Terms.getLatest(item.type as any)
    if (res?.result?.code === 1 && res.article) {
      modal.content = res.article.content
      modal.artcSeq = res.article.artcSeq
      item.artcSeq = res.article.artcSeq
    }
  } catch (e) {}
  modal.loading = false
}

function agreeFromModal(type: string, artcSeq: number) {
  const found = termsItems.find(i => i.type === type)
  if (found) found.agreed = true
  modal.show = false
}

async function confirmAgree() {
  if (!allChecked.value) return
  util.loading(true)
  try {
    // 내용 보기 없이 동의한 항목의 artcSeq 로드
    for (const item of termsItems) {
      if (!item.artcSeq) {
        try {
          const r = await Terms.getLatest(item.type as any)
          if (r?.article?.artcSeq) item.artcSeq = r.article.artcSeq
        } catch (e) {}
      }
    }

    // 3개 일괄 동의 저장
    const res = await Terms.agreeAll(
      termsItems[0].artcSeq,
      termsItems[1].artcSeq,
      termsItems[2].artcSeq,
    )

    if (res?.result?.code !== 1) {
      util.alert(`약관 동의 저장에 실패했습니다. (${res?.result?.msg ?? '알 수 없는 오류'})\n잠시 후 다시 시도해주세요.`)
      return
    }

    // 저장 성공 후 상태 재조회해서 Vuex 갱신
    try {
      const statusRes = await Terms.getAgreeStatus()
      store.commit('setTermsAgreed', statusRes?.result?.code === 1 && statusRes.allAgreed === true)
    } catch (e) {
      store.commit('setTermsAgreed', true)
    }

    router.replace('/management/dashboard')
  } catch (e: any) {
    util.alert('약관 동의 저장에 실패했습니다. 잠시 후 다시 시도해주세요.')
  } finally {
    util.loading(false)
  }
}

async function doLogout() {
  await util.logout()
  store.commit('setLogout')
  router.replace('/signin')
}
</script>

<style scoped>
.terms-agree-page {
  min-height: 100vh;
  background: #f7f8fa;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
}
.terms-agree-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 24px rgba(0,0,0,0.10);
  padding: 48px 44px 36px;
  width: 100%;
  max-width: 520px;
}
.terms-agree-header {
  text-align: center;
  margin-bottom: 32px;
}
.terms-logo { height: 36px; margin-bottom: 16px; }
.terms-agree-header h2 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
}
.terms-agree-sub { font-size: 13px; color: #888; }

.terms-all-agree {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: #fff8f5;
  border: 1.5px solid #f26e52;
  border-radius: 10px;
  cursor: pointer;
  margin-bottom: 16px;
}
.terms-all-label { font-size: 15px; font-weight: 700; color: #1a1a1a; }

.terms-checkbox {
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 2px solid #d0d0d0;
  background: #fff;
  flex-shrink: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}
.terms-checkbox.checked {
  background: #f26e52;
  border-color: #f26e52;
}
.terms-checkbox svg { width: 14px; height: 14px; }

.terms-divider {
  height: 1px;
  background: #f0f0f0;
  margin-bottom: 16px;
}

.terms-item { margin-bottom: 14px; }
.terms-item-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.terms-item-label {
  flex: 1;
  font-size: 14px;
  color: #333;
}
.terms-badge-required {
  font-size: 11px;
  color: #f26e52;
  font-weight: 600;
  margin-left: 4px;
}
.terms-view-btn {
  font-size: 12px;
  color: #666;
  background: none;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 4px 10px;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}
.terms-view-btn:hover { background: #f5f5f5; }

.terms-confirm-btn {
  width: 100%;
  height: 52px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  margin-top: 28px;
  background: #e0e0e0;
  color: #999;
  transition: all 0.2s;
}
.terms-confirm-btn.active {
  background: #f26e52;
  color: #fff;
}
.terms-confirm-btn.active:hover { background: #d95d42; }

.terms-footer-links {
  margin-top: 20px;
  text-align: center;
  font-size: 12px;
  color: #aaa;
}
.terms-footer-links span { cursor: pointer; }
.terms-footer-links span:hover { color: #f26e52; text-decoration: underline; }
.terms-sep { margin: 0 8px; }

.terms-logout-btn {
  display: block;
  margin: 12px auto 0;
  background: none;
  border: none;
  font-size: 12px;
  color: #bbb;
  cursor: pointer;
}
.terms-logout-btn:hover { color: #888; }

/* 모달 */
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
  width: 100%;
  max-width: 620px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 40px rgba(0,0,0,0.18);
}
.terms-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
}
.terms-modal-header h3 { font-size: 16px; font-weight: 700; color: #1a1a1a; }
.terms-modal-close {
  background: none;
  border: none;
  font-size: 18px;
  color: #999;
  cursor: pointer;
  line-height: 1;
}
.terms-modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 24px;
}
.terms-modal-loading { text-align: center; color: #aaa; padding: 40px 0; }
.terms-modal-empty { text-align: center; color: #aaa; padding: 40px 0; }
.terms-modal-content {
  font-size: 13px;
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
}
.terms-modal-footer {
  display: flex;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  justify-content: flex-end;
}
.terms-modal-agree-btn {
  padding: 9px 24px;
  background: #f26e52;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.terms-modal-close-btn {
  padding: 9px 20px;
  background: #f5f5f5;
  color: #555;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}
</style>
