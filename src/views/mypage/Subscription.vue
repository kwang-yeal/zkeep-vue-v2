<template>
  <div class="sub-page">

    <!-- ① Summary Stat Cards -->
    <div class="sub-summary-bar" v-if="currentSub">
      <div class="sub-stat-card">
        <div class="sub-stat-label">현재 이용중인 플랜</div>
        <div class="sub-stat-main">
          <span class="sub-stat-plan-name">{{ currentSub.planType }}</span>
          <el-tag size="small" class="sub-current-tag">현재 플랜</el-tag>
        </div>
        <div class="sub-stat-sub">{{ planDesc(currentSub.planType) }}</div>
      </div>
      <div class="sub-stat-divider" />
      <div class="sub-stat-card">
        <div class="sub-stat-label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          과금 대상 사용자
        </div>
        <div class="sub-stat-value orange">{{ techCnt }}<span class="sub-stat-unit">명</span></div>
        <div class="sub-stat-sub">기술자격 등록자</div>
      </div>
      <div class="sub-stat-divider" />
      <div class="sub-stat-card">
        <div class="sub-stat-label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          전체 직원 수
        </div>
        <div class="sub-stat-value">{{ totalCnt }}<span class="sub-stat-unit">명</span></div>
        <div class="sub-stat-sub">&nbsp;</div>
      </div>
      <div class="sub-stat-divider" />
      <div class="sub-stat-card">
        <div class="sub-stat-label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
          예상 월 결제금액
        </div>
        <div class="sub-stat-value orange">{{ formatMoney(fee?.supplyTotal ?? 0) }}<span class="sub-stat-unit">원</span></div>
        <div class="sub-stat-sub">(공급가액)</div>
      </div>
      <div class="sub-stat-divider" />
      <div class="sub-stat-card">
        <div class="sub-stat-label">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          다음 결제일
        </div>
        <div class="sub-stat-value" style="font-size:18px">{{ formatDate(currentSub.nextBillDate) || '-' }}</div>
        <div class="sub-stat-sub">매월 {{ currentSub.billDay }}일 결제</div>
      </div>
      <div class="sub-stat-change-btn">
        <el-button type="primary" @click="togglePlanSection">
          {{ showPlanSection ? '접기 ▲' : '플랜 변경하기' }}
        </el-button>
      </div>
    </div>

    <!-- ② 플랜 선택 + ③ 예상 결제금액 — 구독 있을 때는 접혀 있음 -->
    <div v-show="showPlanSection" class="sub-plan-section-wrap" ref="plansRef">

    <!-- ② 플랜 선택 -->
    <div class="sub-section">
      <div class="sub-section-header">
        <h3 class="sub-section-title">플랜 선택</h3>
        <div class="sub-compare-toggle">
          <button class="toggle-btn" :class="{ active: compareMode === 'simple' }" @click="compareMode = 'simple'">
            간단 비교 보기
          </button>
          <button class="toggle-btn" :class="{ active: compareMode === 'detail' }" @click="compareMode = 'detail'">
            상세 기능 비교 보기
            <svg :style="{ transform: compareMode === 'detail' ? 'rotate(180deg)' : '' }" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>
      </div>

      <!-- 플랜 카드 -->
      <div class="sub-plan-grid" v-if="plans.length > 0">
        <div
          v-for="plan in plans"
          :key="plan.planType"
          class="sub-plan-card"
          :class="{ 'is-current': currentSub?.planType === plan.planType, 'is-selected': selectedPlan === plan.planType }"
          @click="selectPlan(plan)"
        >
          <div class="plan-current-badge" v-if="currentSub?.planType === plan.planType">현재 플랜</div>
          <div class="plan-name">{{ plan.planType }}</div>
          <div class="plan-desc">{{ planDesc(plan.planType) }}</div>
          <div class="plan-price">
            <span class="plan-price-amount">{{ formatMoney(plan.baseFee) }}</span>
            <span class="plan-price-unit">원 /월</span>
          </div>
          <div class="plan-included">기본 {{ plan.baseCnt }}명 포함</div>
          <div class="plan-add" v-if="plan.addFee > 0">초과 1인당 +{{ formatMoney(plan.addFee) }}원</div>
          <div class="plan-add" v-else>&nbsp;</div>
          <div class="plan-smart-tag" v-if="plan.smartPkgIncluded === '01'">
            <el-tag type="success" size="small">Smart 패키지 포함</el-tag>
          </div>
          <div class="plan-smart-tag" v-else style="height:22px"></div>
          <el-button
            class="plan-select-btn"
            :type="selectedPlan === plan.planType ? 'primary' : 'default'"
            size="small"
            :plain="selectedPlan !== plan.planType"
            @click.stop="selectPlan(plan)"
          >
            {{ currentSub?.planType === plan.planType ? '현재 플랜'
               : selectedPlan === plan.planType ? '선택됨'
               : '선택하기' }}
          </el-button>
        </div>
      </div>
      <div v-else class="sub-loading">플랜 정보를 불러오는 중...</div>

      <!-- 간단 비교표 -->
      <div v-if="compareMode === 'simple' && plans.length > 0" class="sub-compare-wrap">
        <table class="sub-compare-table">
          <thead>
            <tr>
              <th class="feature-col">기능</th>
              <th v-for="plan in plans" :key="plan.planType" :class="{ 'col-current': currentSub?.planType === plan.planType }">
                {{ plan.planType }}
                <div v-if="currentSub?.planType === plan.planType" class="col-current-badge">현재 플랜</div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in simpleFeatures" :key="row.key">
              <td class="feature-name"><span class="feature-icon">{{ row.icon }}</span>{{ row.label }}</td>
              <td v-for="plan in plans" :key="plan.planType" :class="{ 'col-current': currentSub?.planType === plan.planType }">
                <span :class="cellClass(row.values[plan.planType])">{{ row.values[plan.planType] }}</span>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="sub-legend">
          <span><span class="cell-o">O</span> 포함</span>
          <span><span class="cell-x">×</span> 미포함</span>
          <span><span class="cell-optional">선택</span> 선택 가능</span>
          <span><span class="cell-included">포함</span> 기본 포함</span>
          <span><span class="cell-optional">일부 기능</span> 일부 제공</span>
          <span><span class="cell-included">전체 기능</span> 전체 제공</span>
        </div>
      </div>

      <!-- 상세 기능 비교표 -->
      <div v-if="compareMode === 'detail' && plans.length > 0" class="sub-compare-wrap">
        <table class="sub-compare-table sub-compare-detail">
          <thead>
            <tr>
              <th class="category-col"></th>
              <th class="feature-col-detail">기능 항목</th>
              <th v-for="plan in plans" :key="plan.planType" :class="{ 'col-current': currentSub?.planType === plan.planType }">
                {{ plan.planType }}
                <div v-if="currentSub?.planType === plan.planType" class="col-current-badge">현재 플랜</div>
              </th>
            </tr>
          </thead>
          <tbody>
            <template v-for="group in fullFeatureGroups" :key="group.category">
              <tr v-for="(item, idx) in group.items" :key="item.label">
                <td v-if="idx === 0" :rowspan="group.items.length" class="category-cell">
                  <span class="category-icon">{{ group.icon }}</span>
                  <span class="category-label">{{ group.category }}</span>
                </td>
                <td class="feature-name-detail">{{ item.label }}</td>
                <td v-for="plan in plans" :key="plan.planType" :class="{ 'col-current': currentSub?.planType === plan.planType }">
                  <span :class="cellClass(item.values[plan.planType])">{{ item.values[plan.planType] }}</span>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
        <div class="sub-collapse-btn" @click="compareMode = 'simple'">
          간단 비교 보기
          <svg style="transform:rotate(180deg)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </div>
      </div>
    </div>

    <!-- ③ 예상 결제금액 — 2단 견적서 스타일 -->
    <div class="sub-section">
      <h3 class="sub-section-title">
        예상 결제금액
        <span class="sub-billing-basis">({{ selectedPlan || currentSub?.planType }} 플랜 · 기술인력 {{ techCnt }}명 기준)</span>
      </h3>
      <div class="sub-invoice">
        <div class="sub-invoice-left">
          <div class="sub-invoice-row">
            <span class="inv-label">기본요금 ({{ selectedPlan || currentSub?.planType }})</span>
            <span class="inv-value">{{ formatMoney(calcResult.baseFee) }}원</span>
          </div>
          <div class="sub-invoice-row">
            <span class="inv-label">
              인원 추가 요금
              <span class="inv-hint">({{ calcResult.addCnt }}명 × {{ formatMoney(calcResult.addFeeUnit) }}원)</span>
            </span>
            <span class="inv-value">{{ formatMoney(calcResult.addFee) }}원</span>
          </div>
          <div class="sub-invoice-row">
            <span class="inv-label">Smart 패키지 이용 요금</span>
            <span class="inv-value" :class="{ 'inv-included': selectedPlanObj?.smartPkgIncluded === '01' }">
              {{ selectedPlanObj?.smartPkgIncluded === '01' ? '포함' : formatMoney(calcResult.smartFee) + '원' }}
            </span>
          </div>
          <div class="sub-invoice-row">
            <span class="inv-label">기타 부가 서비스</span>
            <span class="inv-value">0원</span>
          </div>
        </div>
        <div class="sub-invoice-right">
          <div class="sub-invoice-summary-row">
            <span>공급가액 합계</span>
            <span class="inv-total-val orange">{{ formatMoney(calcResult.supplyTotal) }}원</span>
          </div>
          <div class="sub-invoice-summary-row sub-vat-row">
            <span>부가세 (10%)</span>
            <span>{{ formatMoney(calcResult.vat) }}원</span>
          </div>
          <div class="sub-invoice-grand">
            <span>최종 청구금액 (VAT포함)</span>
            <span class="inv-grand-val">{{ formatMoney(calcResult.totalAmount) }}원</span>
          </div>
        </div>
      </div>
      <div class="sub-apply-area">
        <el-button
          type="primary"
          size="large"
          :disabled="!selectedPlan || selectedPlan === currentSub?.planType"
          @click="applyPlan"
        >
          {{ !selectedPlan || selectedPlan === currentSub?.planType ? '현재 플랜입니다' : selectedPlan + ' 플랜으로 변경' }}
        </el-button>
      </div>
    </div>

    </div><!-- /sub-plan-section-wrap -->

    <!-- ④ 결제수단 -->
    <div class="sub-section">
      <h3 class="sub-section-title">결제수단</h3>
      <div v-if="billingKey" class="sub-card-info">
        <div class="sub-card-icon">💳</div>
        <div class="sub-card-detail">
          <div class="sub-card-name">{{ billingKey.cardName }}</div>
          <div class="sub-card-number">{{ billingKey.cardNumber }}</div>
        </div>
        <el-button size="small" @click="showCardForm = true">변경</el-button>
      </div>
      <div v-else class="sub-no-card">
        <p>등록된 결제수단이 없습니다.</p>
        <el-button type="primary" size="small" @click="showCardForm = true">카드 등록</el-button>
      </div>
      <div v-if="showCardForm" class="sub-card-form">
        <el-form label-width="150px">
          <el-form-item label="카드번호"><el-input v-model="cardForm.cardNumber" placeholder="숫자 16자리" maxlength="16" style="width:220px" /></el-form-item>
          <el-form-item label="유효기간 (YYMM)"><el-input v-model="cardForm.expiry" placeholder="YYMM" maxlength="4" style="width:100px" /></el-form-item>
          <el-form-item label="생년월일/사업자번호"><el-input v-model="cardForm.birthOrBizNo" maxlength="10" style="width:180px" /></el-form-item>
          <el-form-item label="카드비밀번호 앞 2자리"><el-input v-model="cardForm.cardPwd" type="password" maxlength="2" style="width:80px" /></el-form-item>
        </el-form>
        <div style="margin-top:12px;display:flex;gap:8px">
          <el-button type="primary" size="small" @click="registerCard">등록</el-button>
          <el-button size="small" @click="showCardForm = false">취소</el-button>
        </div>
        <p class="sub-card-notice">※ PortOne / KG이니시스 PG 연동 기준. 카드 정보는 PortOne 서버에만 저장됩니다.</p>
      </div>
    </div>

    <!-- ⑤ 결제 이력 -->
    <div class="sub-section">
      <h3 class="sub-section-title">결제 이력</h3>
      <el-table :data="payments" size="small" empty-text="결제 이력이 없습니다">
        <el-table-column prop="billDate" label="결제일" width="110" :formatter="(r:any) => formatDate(r.billDate)" />
        <el-table-column prop="planType" label="플랜" width="80" />
        <el-table-column prop="techCnt" label="과금 인원" width="90" align="center" />
        <el-table-column label="공급가액" align="right" width="120"><template #default="{ row }">{{ formatMoney(row.supplyPrice) }}원</template></el-table-column>
        <el-table-column label="부가세" align="right" width="100"><template #default="{ row }">{{ formatMoney(row.vat) }}원</template></el-table-column>
        <el-table-column label="청구금액" align="right" width="120"><template #default="{ row }">{{ formatMoney(row.totalAmount) }}원</template></el-table-column>
        <el-table-column label="상태" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="payStatType(row.payStat)" size="small">{{ payStatName(row.payStat) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="failReason" label="실패사유" min-width="120" />
      </el-table>
    </div>

    <!-- ⑥ 하단 안내 바 -->
    <div class="sub-info-bar">
      <div class="sub-info-bar-left">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f26e52" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        <span>플랜 변경은 다음 결제일부터 적용됩니다. 사용자 수 변경은 즉시 반영되며, 일할 계산되어 다음 결제일에 청구됩니다.</span>
      </div>
      <el-button size="small" @click="$router.push({ name: 'ManagementUser' })">사용자 수 관리</el-button>
    </div>

    <!-- 환불규정 링크 -->
    <div class="sub-refund-bar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
      결제 전 <router-link :to="{ name: 'MypageTerms' }" class="sub-refund-link">환불규정</router-link>을 확인해 주세요.
      PG 심사 기준에 따라 환불규정은 결제 화면에서 상시 확인 가능합니다.
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import { Subscription } from '~/models'
import { util } from '~/global'

const store = useStore()

const currentSub = ref<any>(null)
const techCnt = ref(0)
const totalCnt = ref(0)
const fee = ref<any>(null)
const billingKey = ref<any>(null)
const plans = ref<any[]>([])
const payments = ref<any[]>([])

const selectedPlan = ref('')
const showPlanSection = ref(false)
const showCardForm = ref(false)
const compareMode = ref<'simple' | 'detail'>('simple')
const plansRef = ref<HTMLElement>()
const cardForm = reactive({ cardNumber: '', expiry: '', birthOrBizNo: '', cardPwd: '' })

const selectedPlanObj = computed(() => plans.value.find(p => p.planType === selectedPlan.value))

const calcResult = computed(() => {
  if (!selectedPlanObj.value) return { baseFee: 0, addFee: 0, addCnt: 0, addFeeUnit: 0, smartFee: 0, supplyTotal: 0, vat: 0, totalAmount: 0 }
  const p = selectedPlanObj.value
  const cnt = techCnt.value
  const addCnt = cnt > p.baseCnt && p.addFee > 0 ? cnt - p.baseCnt : 0
  const addFee = addCnt * (p.addFee || 0)
  const smartFeeTotal = p.smartPkgIncluded === '01' ? 0 : 0
  const supplyTotal = (p.baseFee || 0) + addFee + smartFeeTotal
  const vat = Math.round(supplyTotal * 0.1)
  return { baseFee: p.baseFee || 0, addCnt, addFeeUnit: p.addFee || 0, addFee, smartFee: smartFeeTotal, supplyTotal, vat, totalAmount: supplyTotal + vat }
})

const planDescMap: Record<string, string> = {
  FREE:  '개인 / 소규모 사용자를 위한 기본 플랜',
  MINI:  '소규모 사업장을 위한 필수 기능 플랜',
  BASIC: '점검관리 중심의 Standard 플랜',
  PRO:   '점검 + 계약/청구 통합, Professional 플랜',
  MAX:   '대규모 조직 및 AI 활용, Enterprise 플랜',
}
function planDesc(t: string) { return planDescMap[t] ?? '' }

const simpleFeatures = [
  { key: 'inspect',  icon: '📋', label: '점검관리',           values: { FREE:'O',  MINI:'O',   BASIC:'O',  PRO:'O',      MAX:'O' } },
  { key: 'contract', icon: '✏️', label: '계약관리',           values: { FREE:'×',  MINI:'×',   BASIC:'×',  PRO:'O',      MAX:'O' } },
  { key: 'billing',  icon: '🧾', label: '청구관리 (지로/CMS)', values: { FREE:'×',  MINI:'×',   BASIC:'×',  PRO:'O',      MAX:'O' } },
  { key: 'smart',    icon: '⚡', label: 'Smart 패키지',       values: { FREE:'×',  MINI:'선택', BASIC:'선택', PRO:'포함', MAX:'포함' } },
  { key: 'ai',       icon: '🤖', label: 'AI 기능',            values: { FREE:'×',  MINI:'×',   BASIC:'×',  PRO:'일부 기능', MAX:'전체 기능' } },
]

const fullFeatureGroups = [
  {
    category: '점검관리', icon: '📋',
    items: [
      { label: '점검기록 생성 및 작성',      values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '현장에서 서명하기',          values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '결과보고서 출력 및 저장',    values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '설비정보 저장 및 불러오기',  values: { FREE:'×', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '결함여부 확인 및 조치 관리', values: { FREE:'×', MINI:'×', BASIC:'O', PRO:'O', MAX:'O' } },
    ],
  },
  {
    category: '계약 / 청구관리', icon: '🧾',
    items: [
      { label: '청구서 생성 및 관리',     values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'O', MAX:'O' } },
      { label: '지로 자동청구 (CMS)',     values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'O', MAX:'O' } },
      { label: '전자계약',               values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'O', MAX:'O' } },
    ],
  },
  {
    category: '조직 / 권한관리', icon: '🏢',
    items: [
      { label: '사용자 / 권한 관리',  values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '부서별 권한 설정',    values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
    ],
  },
  {
    category: '스마트 패키지', icon: '⚡',
    items: [
      { label: 'Smart 패키지', values: { FREE:'×', MINI:'선택', BASIC:'선택', PRO:'포함', MAX:'포함' } },
    ],
  },
  {
    category: '부가 기능', icon: '🤖',
    items: [
      { label: 'AI 기반 위험분석',  values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'일부 기능', MAX:'전체 기능' } },
      { label: 'AI 추천 조치',      values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'일부 기능', MAX:'전체 기능' } },
      { label: 'API 연동',          values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'×',        MAX:'O' } },
    ],
  },
  {
    category: '지원 및 서비스', icon: '💬',
    items: [
      { label: '이메일 지원',    values: { FREE:'O', MINI:'O', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '전화 지원',      values: { FREE:'×', MINI:'×', BASIC:'O', PRO:'O', MAX:'O' } },
      { label: '전담 매니저',    values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'×', MAX:'O' } },
      { label: '교육/온보딩 지원', values: { FREE:'×', MINI:'×', BASIC:'×', PRO:'O', MAX:'O' } },
    ],
  },
]

function cellClass(v: string) {
  if (v === 'O') return 'cell-o'
  if (v === '×') return 'cell-x'
  if (v === '포함' || v === '전체 기능') return 'cell-included'
  if (v === '선택' || v === '일부 기능') return 'cell-optional'
  return ''
}

onMounted(async () => {
  await Promise.all([loadMy(), loadPlans(), loadPayments()])
})

async function loadMy() {
  const res = await Subscription.getMy()
  if (util.checkResponse(res)) {
    currentSub.value = res.subscription
    techCnt.value = res.techCnt ?? 0
    totalCnt.value = res.totalCnt ?? 0
    fee.value = res.fee
    billingKey.value = res.billingKey ?? null
    if (currentSub.value) selectedPlan.value = currentSub.value.planType
    showPlanSection.value = !currentSub.value
  }
}
async function loadPlans() {
  const res = await Subscription.getPlans()
  if (util.checkResponse(res)) plans.value = (res.plans ?? []).filter((p: any) => p.useFlag !== '00')
}
async function loadPayments() {
  const res = await Subscription.getPayments()
  if (util.checkResponse(res)) payments.value = res.list ?? []
}

function selectPlan(plan: any) { selectedPlan.value = plan.planType }
function togglePlanSection() {
  showPlanSection.value = !showPlanSection.value
  if (showPlanSection.value) {
    nextTick(() => { plansRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }) })
  }
}

async function applyPlan() {
  if (!selectedPlan.value || selectedPlan.value === currentSub.value?.planType) return
  if (!confirm(`${selectedPlan.value} 플랜으로 변경하시겠습니까?`)) return
  util.loading(true)
  const res = await Subscription.apply(selectedPlan.value, '00')
  util.loading(false)
  if (util.checkResponse(res)) { util.alert('플랜이 변경되었습니다.'); await loadMy() }
}

async function registerCard() {
  if (!cardForm.cardNumber || !cardForm.expiry || !cardForm.birthOrBizNo || !cardForm.cardPwd) {
    util.alert('모든 항목을 입력해주세요.'); return
  }
  util.loading(true)
  const res = await Subscription.registerBillingKey({ channelKey: '', ...cardForm })
  util.loading(false)
  if (util.checkResponse(res)) { util.alert('결제수단이 등록되었습니다.'); showCardForm.value = false; await loadMy() }
}

const payStatLabel: Record<string, string> = { '01':'성공','02':'실패','03':'취소','04':'예약대기' }
const payStatTypeMap: Record<string, string> = { '01':'success','02':'danger','03':'info','04':'warning' }
function payStatName(s: string) { return payStatLabel[s] ?? s }
function payStatType(s: string) { return payStatTypeMap[s] ?? '' }
function formatMoney(v: number) { return (v ?? 0).toLocaleString('ko-KR') }
function formatDate(d: string) {
  if (!d || d.length < 8) return d ?? '-'
  return `${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}`
}
</script>

<style scoped>
.sub-page { padding: 24px; max-width: 1100px; margin: 0 auto; }

/* ─── Summary Bar ─── */
.sub-summary-bar {
  display: flex; align-items: center; flex-wrap: wrap;
  background: #fff; border: 1px solid #eee; border-radius: 14px;
  padding: 20px 28px; margin-bottom: 32px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.05); gap: 0;
}
.sub-stat-card { flex: 1; min-width: 110px; padding: 0 20px; }
.sub-stat-divider { width: 1px; height: 52px; background: #eee; flex-shrink: 0; }
.sub-stat-label { display: flex; align-items: center; gap: 5px; font-size: 12px; color: #999; margin-bottom: 6px; }
.sub-stat-main { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.sub-stat-plan-name { font-size: 24px; font-weight: 800; color: #f26e52; }
.sub-current-tag { background: #fff0eb; color: #f26e52; border-color: #fdd0c0; }
.sub-stat-value { font-size: 26px; font-weight: 800; color: #2c3238; margin-bottom: 4px; }
.sub-stat-value.orange { color: #f26e52; }
.sub-stat-unit { font-size: 14px; font-weight: 400; color: #888; margin-left: 2px; }
.sub-stat-sub { font-size: 11px; color: #bbb; }
.sub-stat-change-btn { flex-shrink: 0; padding-left: 24px; }

/* ─── Section ─── */
.sub-section { margin-bottom: 32px; }
.sub-section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.sub-section-title { font-size: 16px; font-weight: 700; color: #2c3238; padding-bottom: 6px; border-bottom: 2px solid #f26e52; display: inline-flex; align-items: center; gap: 8px; margin: 0; }
.sub-billing-basis { font-size: 13px; font-weight: 400; color: #999; border-bottom: none; }

/* ─── Toggle Buttons ─── */
.sub-compare-toggle { display: flex; gap: 0; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
.toggle-btn {
  display: flex; align-items: center; gap: 4px;
  padding: 7px 14px; font-size: 13px; cursor: pointer;
  background: #fff; border: none; color: #888;
  transition: all 0.15s;
}
.toggle-btn:hover { background: #fafafa; color: #555; }
.toggle-btn.active { background: #fff5f2; color: #f26e52; font-weight: 600; }
.toggle-btn svg { transition: transform 0.2s; }

/* ─── Plan Grid ─── */
.sub-plan-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 20px; }
.sub-plan-card {
  border: 1.5px solid #e7e7e7; border-radius: 12px; padding: 18px 14px 14px;
  cursor: pointer; transition: all 0.18s; position: relative;
  background: #fff; display: flex; flex-direction: column; gap: 5px;
}
.sub-plan-card:hover { border-color: #f26e52; box-shadow: 0 4px 16px rgba(242,110,82,0.1); }
.sub-plan-card.is-current { border-color: #f26e52; border-width: 2px; background: #fff8f6; }
.plan-current-badge {
  position: absolute; top: -1px; right: -1px;
  background: #52c41a; color: #fff; font-size: 10px; font-weight: 700;
  border-radius: 0 10px 0 8px; padding: 3px 10px;
}
.plan-name { font-size: 16px; font-weight: 800; color: #2c3238; }
.plan-desc { font-size: 11px; color: #999; line-height: 1.4; min-height: 30px; }
.plan-price { display: flex; align-items: baseline; gap: 2px; margin-top: 6px; }
.plan-price-amount { font-size: 20px; font-weight: 800; color: #f26e52; }
.plan-price-unit { font-size: 12px; color: #888; }
.plan-included { font-size: 11px; color: #666; }
.plan-add { font-size: 11px; color: #999; }
.plan-smart-tag { margin-top: 2px; }
.plan-select-btn { margin-top: 10px; width: 100%; }

/* ─── Compare Wrap ─── */
.sub-compare-wrap { border: 1px solid #eee; border-radius: 12px; overflow: hidden; }

/* ─── Compare Table (공통) ─── */
.sub-compare-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.sub-compare-table th {
  background: #fafafa; padding: 11px 14px; font-weight: 700;
  font-size: 13px; color: #555; border-bottom: 1px solid #eee; text-align: center;
}
.sub-compare-table th.col-current { background: #fff3f0; color: #f26e52; }
.col-current-badge {
  font-size: 10px; font-weight: 600; background: #52c41a; color: #fff;
  border-radius: 8px; padding: 1px 6px; display: inline-block; margin-top: 2px;
}
.sub-compare-table td { padding: 9px 14px; text-align: center; border-bottom: 1px solid #f5f5f5; color: #444; }
.sub-compare-table td.col-current { background: #fffaf8; }
.sub-compare-table tr:last-child td { border-bottom: none; }
.feature-col { text-align: left !important; width: 200px; }
.feature-name { text-align: left !important; color: #333; font-weight: 500; }
.feature-icon { margin-right: 6px; }

/* ─── 상세 비교표 전용 ─── */
.sub-compare-detail .category-col { width: 110px; }
.sub-compare-detail .feature-col-detail { text-align: left; width: 200px; font-weight: 600; color: #444; }
.category-cell {
  background: #fafafa; vertical-align: middle; text-align: center;
  border-right: 1px solid #eee; font-size: 12px; padding: 0 10px;
}
.category-icon { display: block; font-size: 18px; margin-bottom: 4px; }
.category-label { font-weight: 600; color: #555; font-size: 12px; word-break: keep-all; }
.feature-name-detail { text-align: left; color: #555; padding-left: 16px; }

/* ─── Legend ─── */
.sub-legend {
  display: flex; gap: 16px; padding: 10px 16px;
  background: #fafafa; border-top: 1px solid #eee;
  font-size: 12px; color: #888; flex-wrap: wrap;
}
.sub-legend span { display: flex; align-items: center; gap: 4px; }

/* ─── Collapse button ─── */
.sub-collapse-btn {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 11px; cursor: pointer; font-size: 13px; color: #999;
  border-top: 1px solid #eee; background: #fafafa; transition: all 0.15s;
}
.sub-collapse-btn:hover { color: #f26e52; background: #fff5f2; }

/* ─── Cell classes ─── */
.cell-o { color: #f26e52; font-weight: 700; font-size: 15px; }
.cell-x { color: #ddd; font-size: 15px; }
.cell-included { color: #f26e52; font-weight: 600; font-size: 12px; }
.cell-optional { color: #888; font-size: 12px; }

/* ─── Invoice ─── */
.sub-invoice {
  display: flex; gap: 0;
  border: 1px solid #eee; border-radius: 12px; overflow: hidden;
}
.sub-invoice-left {
  flex: 1; padding: 20px 24px;
  display: flex; flex-direction: column; gap: 0;
  border-right: 1px solid #eee;
}
.sub-invoice-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px 0; border-bottom: 1px solid #f5f5f5; font-size: 14px; color: #555;
}
.sub-invoice-row:last-child { border-bottom: none; }
.inv-label { color: #555; }
.inv-hint { font-size: 12px; color: #aaa; margin-left: 6px; }
.inv-value { color: #333; font-weight: 500; }
.inv-included { color: #52c41a; font-weight: 600; }

.sub-invoice-right {
  width: 280px; flex-shrink: 0;
  padding: 20px 24px; background: #fafafa;
  display: flex; flex-direction: column; justify-content: flex-end; gap: 0;
}
.sub-invoice-summary-row {
  display: flex; justify-content: space-between;
  padding: 10px 0; font-size: 14px; color: #555;
  border-bottom: 1px solid #eee;
}
.sub-vat-row { color: #aaa; font-size: 13px; border-bottom: none; }
.inv-total-val { font-weight: 700; }
.orange { color: #f26e52; }
.sub-invoice-grand {
  display: flex; justify-content: space-between; align-items: center;
  padding: 14px 0 0; margin-top: 4px;
  border-top: 2px solid #f26e52; font-size: 14px; font-weight: 700; color: #2c3238;
}
.inv-grand-val { font-size: 20px; font-weight: 800; color: #f26e52; }
.sub-apply-area { margin-top: 16px; text-align: right; }

/* ─── Card ─── */
.sub-card-info { display: flex; align-items: center; gap: 16px; padding: 16px; border: 1px solid #e7e7e7; border-radius: 10px; }
.sub-card-icon { font-size: 28px; }
.sub-card-name { font-size: 15px; font-weight: 600; }
.sub-card-number { font-size: 13px; color: #888; }
.sub-no-card { padding: 20px; text-align: center; background: #fafafa; border-radius: 10px; }
.sub-no-card p { color: #888; margin-bottom: 12px; }
.sub-card-form { margin-top: 16px; padding: 16px; border: 1px dashed #ddd; border-radius: 10px; }
.sub-card-notice { font-size: 11px; color: #999; margin-top: 10px; }

/* ─── Info Bar ─── */
.sub-info-bar {
  display: flex; align-items: center; justify-content: space-between;
  background: #fff8f6; border: 1px solid #fdd0c0; border-radius: 10px;
  padding: 14px 20px; margin-bottom: 24px;
}
.sub-info-bar-left { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #666; }
.sub-refund-bar {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: #aaa;
  padding: 10px 4px; margin-bottom: 8px;
}
.sub-refund-link { color: #f26e52; text-decoration: underline; font-weight: 600; }
.sub-loading { color: #aaa; padding: 20px 0; }
</style>
