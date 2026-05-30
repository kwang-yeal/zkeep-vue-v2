<template>
  <div class="policy-page">
    <!-- 좌측 탭 네비게이션 -->
    <div class="policy-nav">
      <div class="policy-nav-title">약관 및 정책</div>
      <ul>
        <li
          v-for="tab in tabs"
          :key="tab.type"
          :class="{ active: activeType === tab.type }"
          @click="selectTab(tab.type)"
        >
          {{ tab.label }}
        </li>
      </ul>
      <div class="policy-nav-agree-status">
        <div class="policy-agree-title">동의 현황</div>
        <div v-for="tab in tabs" :key="tab.type" class="policy-agree-row">
          <span class="policy-agree-label">{{ tab.labelShort }}</span>
          <span
            class="policy-agree-badge"
            :class="agreeMap[tab.type] ? 'agreed' : 'not-agreed'"
            @click="!agreeMap[tab.type] && selectTab(tab.type)"
            :style="!agreeMap[tab.type] ? 'cursor:pointer' : ''"
            :title="!agreeMap[tab.type] ? '클릭하여 동의하기' : ''"
          >
            {{ agreeMap[tab.type] ? '동의완료' : '미동의 →' }}
          </span>
        </div>

        <!-- 전체 미동의 시 일괄 동의 버튼 -->
        <div v-if="hasUnagreed" class="policy-agree-all-wrap">
          <button class="policy-agree-all-btn" @click="agreeAll">
            미동의 약관 전체 동의
          </button>
        </div>
      </div>
    </div>

    <!-- 우측 내용 -->
    <div class="policy-content">
      <!-- 약관 없음 안내 -->
      <div v-if="loading" class="policy-loading">불러오는 중...</div>

      <template v-else-if="currentArticle">
        <div class="policy-doc-header">
          <h1 class="policy-doc-title">{{ currentArticle.title }}</h1>
          <div class="policy-doc-meta">
            <span>최종 수정일: {{ formatDate(currentArticle.regDtm) }}</span>
            <span class="policy-version">ver.{{ currentArticle.artcSeq }}</span>
          </div>
        </div>

        <div class="policy-doc-body" v-html="currentArticle.content" />

        <!-- 본문 하단 동의 버튼 -->
        <div class="policy-doc-agree-section">
          <div v-if="agreeMap[activeType]" class="policy-agreed-mark">
            <span class="policy-agreed-icon">✓</span>
            동의 완료 상태입니다.
          </div>
          <div v-else class="policy-agree-action">
            <p class="policy-agree-hint">위 내용을 확인하셨습니까? 동의하려면 아래 버튼을 클릭하세요.</p>
            <button
              class="policy-agree-btn"
              :disabled="agreeSaving"
              @click="agreeCurrent"
            >
              <span v-if="agreeSaving">저장 중...</span>
              <span v-else>{{ tabs.find(t => t.type === activeType)?.label }}에 동의합니다</span>
            </button>
          </div>
        </div>
      </template>

      <!-- 약관 미등록 -->
      <div v-else class="policy-empty">
        <div class="policy-empty-icon">📄</div>
        <p>등록된 약관 내용이 없습니다.</p>
        <p class="policy-empty-sub">관리자에게 문의해주세요.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { util } from '~/global'
import Terms, { TERMS_LABEL } from '~/models/terms'

const store = useStore()

const tabs = [
  { type: 'TERMS',   label: TERMS_LABEL['TERMS'],   labelShort: '이용약관' },
  { type: 'PRIVACY', label: TERMS_LABEL['PRIVACY'], labelShort: '개인정보' },
  { type: 'REFUND',  label: TERMS_LABEL['REFUND'],  labelShort: '환불규정' },
]

const activeType = ref<'TERMS' | 'PRIVACY' | 'REFUND'>('TERMS')
const loading = ref(false)
const agreeSaving = ref(false)
const currentArticle = ref<any>(null)
const agreeMap = reactive<Record<string, boolean>>({ TERMS: false, PRIVACY: false, REFUND: false })

const hasUnagreed = computed(() => Object.values(agreeMap).some(v => !v))
const allAgreed = computed(() => Object.values(agreeMap).every(v => v))

onMounted(async () => {
  await loadAgreeStatus()
  await loadContent(activeType.value)
})

async function loadAgreeStatus() {
  try {
    const res = await Terms.getAgreeStatus()
    if (res?.result?.code === 1) {
      agreeMap['TERMS'] = !!res.termsAgreed
      agreeMap['PRIVACY'] = !!res.privacyAgreed
      agreeMap['REFUND'] = !!res.refundAgreed
    }
  } catch (e) {}
}

async function loadContent(type: 'TERMS' | 'PRIVACY' | 'REFUND') {
  loading.value = true
  currentArticle.value = null
  try {
    const res = await Terms.getLatest(type)
    if (res?.result?.code === 1 && res.article) {
      currentArticle.value = res.article
    }
  } catch (e) {}
  loading.value = false
}

async function selectTab(type: 'TERMS' | 'PRIVACY' | 'REFUND') {
  activeType.value = type
  await loadContent(type)
}

async function agreeCurrent() {
  if (agreeSaving.value) return
  const artcSeq = currentArticle.value?.artcSeq ?? 0
  agreeSaving.value = true
  try {
    const res = await Terms.agree(activeType.value, artcSeq)
    if (res?.result?.code === 1) {
      agreeMap[activeType.value] = true
      // 모두 동의 완료 시 Vuex 상태 갱신
      if (allAgreed.value) {
        store.commit('setTermsAgreed', true)
      }
      util.success?.('동의가 저장되었습니다.') || util.messagebox?.('알림', '동의가 저장되었습니다.', () => {})
    } else {
      util.alert(`동의 저장 실패: ${res?.result?.msg ?? '오류가 발생했습니다.'}\n잠시 후 다시 시도해주세요.`)
    }
  } catch (e: any) {
    util.alert('동의 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
  } finally {
    agreeSaving.value = false
  }
}

async function agreeAll() {
  agreeSaving.value = true
  try {
    // 미동의 항목들의 artcSeq 로드
    const seqMap: Record<string, number> = {}
    for (const tab of tabs) {
      if (!agreeMap[tab.type]) {
        try {
          const res = await Terms.getLatest(tab.type as any)
          seqMap[tab.type] = res?.article?.artcSeq ?? 0
        } catch (e) { seqMap[tab.type] = 0 }
      }
    }

    // 각 미동의 항목 개별 저장
    let allOk = true
    for (const tab of tabs) {
      if (!agreeMap[tab.type]) {
        const res = await Terms.agree(tab.type, seqMap[tab.type] ?? 0)
        if (res?.result?.code === 1) {
          agreeMap[tab.type] = true
        } else {
          allOk = false
        }
      }
    }

    if (allOk) {
      store.commit('setTermsAgreed', true)
      util.messagebox?.('알림', '모든 약관에 동의하였습니다.', () => {})
    } else {
      util.alert('일부 약관 동의 저장에 실패했습니다. 다시 시도해주세요.')
    }
  } catch (e) {
    util.alert('오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
  } finally {
    agreeSaving.value = false
  }
}

function formatDate(dtm: string | Date) {
  if (!dtm) return ''
  return String(dtm).slice(0, 10)
}
</script>

<style scoped>
.policy-page {
  display: flex;
  min-height: calc(100vh - 80px);
  background: #f7f8fa;
  gap: 0;
}

/* 좌측 네비 */
.policy-nav {
  width: 220px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #efefef;
  padding: 28px 0 20px;
}
.policy-nav-title {
  font-size: 13px;
  font-weight: 700;
  color: #aaa;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0 20px 12px;
}
.policy-nav ul { list-style: none; padding: 0; margin: 0; }
.policy-nav li {
  padding: 11px 20px;
  font-size: 14px;
  color: #444;
  cursor: pointer;
  border-left: 3px solid transparent;
  transition: all 0.12s;
}
.policy-nav li:hover { background: #fdf5f2; color: #f26e52; }
.policy-nav li.active {
  background: #fff5f2;
  color: #f26e52;
  font-weight: 600;
  border-left-color: #f26e52;
}

.policy-nav-agree-status {
  margin-top: 28px;
  padding: 16px 20px;
  border-top: 1px solid #f0f0f0;
}
.policy-agree-title {
  font-size: 11px;
  font-weight: 700;
  color: #aaa;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.policy-agree-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.policy-agree-label { font-size: 12px; color: #555; }
.policy-agree-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
  transition: all 0.15s;
}
.policy-agree-badge.agreed { background: #e8f7ee; color: #2e9e5b; }
.policy-agree-badge.not-agreed {
  background: #ffeee8;
  color: #e05a36;
}
.policy-agree-badge.not-agreed:hover {
  background: #f26e52;
  color: #fff;
}

.policy-agree-all-wrap { margin-top: 12px; }
.policy-agree-all-btn {
  width: 100%;
  padding: 9px 0;
  background: #f26e52;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}
.policy-agree-all-btn:hover { background: #d95d42; }

/* 우측 내용 */
.policy-content {
  flex: 1;
  padding: 40px 48px;
  overflow-y: auto;
  background: #fff;
}
.policy-loading {
  text-align: center;
  color: #aaa;
  padding: 80px 0;
  font-size: 14px;
}

.policy-empty {
  text-align: center;
  padding: 80px 0;
}
.policy-empty-icon { font-size: 40px; margin-bottom: 16px; }
.policy-empty p { font-size: 15px; color: #666; margin-bottom: 6px; }
.policy-empty-sub { font-size: 13px; color: #aaa; }

.policy-doc-header {
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 28px;
}
.policy-doc-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 10px;
}
.policy-doc-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #aaa;
}
.policy-version {
  background: #f5f5f5;
  color: #888;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.policy-doc-body {
  font-size: 14px;
  line-height: 1.9;
  color: #333;
  white-space: pre-wrap;
  max-width: 720px;
}
.policy-doc-body :deep(h2) {
  font-size: 17px;
  font-weight: 700;
  margin: 28px 0 12px;
  color: #1a1a1a;
}
.policy-doc-body :deep(h3) {
  font-size: 15px;
  font-weight: 700;
  margin: 20px 0 8px;
  color: #333;
}
.policy-doc-body :deep(ul), .policy-doc-body :deep(ol) {
  padding-left: 20px;
  margin: 8px 0;
}

/* 본문 하단 동의 섹션 */
.policy-doc-agree-section {
  margin-top: 40px;
  padding-top: 28px;
  border-top: 2px solid #f0f0f0;
  max-width: 720px;
}
.policy-agreed-mark {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #2e9e5b;
  font-size: 14px;
  font-weight: 600;
  padding: 14px 20px;
  background: #e8f7ee;
  border-radius: 10px;
}
.policy-agreed-icon {
  width: 24px;
  height: 24px;
  background: #2e9e5b;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}
.policy-agree-action {
  background: #fff8f5;
  border: 1.5px solid #fdd0c0;
  border-radius: 12px;
  padding: 20px 24px;
}
.policy-agree-hint {
  font-size: 13px;
  color: #888;
  margin-bottom: 14px;
}
.policy-agree-btn {
  padding: 12px 28px;
  background: #f26e52;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s;
}
.policy-agree-btn:hover:not(:disabled) { background: #d95d42; }
.policy-agree-btn:disabled { background: #ddd; color: #aaa; cursor: not-allowed; }
</style>
