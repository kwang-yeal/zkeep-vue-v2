<template>
  <div class="cm-root" :class="{ shrink: isCollapsed }">
    <nav>

      <!-- ── 로고 영역 (48px 고정) ── -->
      <div class="img-border">
        <!-- 닫힘: 심볼 아이콘만 중앙 정렬 -->
        <div class="sb-logo-icon" :class="{ visible: isCollapsed }">
          <img alt="zkeep" src="../../assets/image.svg" class="sb-symbol" />
        </div>
        <!-- 펼침: 풀 로고(좌) + 토글버튼(우) -->
        <div class="sb-logo-full" :class="{ visible: !isCollapsed }">
          <img src="../../assets/logo.svg" class="sb-logo" />
        </div>
        <button v-if="!isCollapsed" class="sb-toggle" @click="store.commit('setNav')" title="메뉴 접기">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/>
            <line x1="3" y1="12" x2="21" y2="12"/>
            <line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
      </div>

      <!-- ── 미니 nav (축소 상태) ── -->
      <div v-if="isCollapsed" class="mini-nav">

        <!-- 홈 -->
        <router-link v-if="showDashboard()"
          :to="{ name: 'ManagementDashboard' }"
          :class="['mini-item', { active: isMenuActive('ManagementDashboard') }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/>
            <rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>
          </svg>
          <span>홈</span>
        </router-link>

        <!-- 고객 -->
        <router-link v-if="showCustomerGroup()"
          :to="{ name: 'ManagementCustomercompany' }"
          :class="['mini-item', { active: isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal') }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span>고객</span>
        </router-link>

        <!-- 매출 -->
        <router-link v-if="showSalesGroup()"
          :to="{ name: 'ManagementBilling' }"
          :class="['mini-item', { active: isMenuActive('ManagementBillTarget') || isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms') || isMenuActive('ManagementDeposit') || isMenuActive('ManagementTax') }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1" y="4" width="22" height="16" rx="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
          <span>매출</span>
        </router-link>

        <!-- 안전 -->
        <router-link
          :to="{ name: 'ManagementInspect' }"
          :class="['mini-item', { active: isMenuActive('ManagementBuilding') || isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect') }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>안전</span>
        </router-link>

        <!-- 사업자 -->
        <router-link
          :to="{ name: 'ManagementCompanyinfo' }"
          :class="['mini-item', { active: isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment') }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="8" r="4"/>
            <path d="M6 20v-2a6 6 0 0 1 12 0v2"/>
          </svg>
          <span>사업자</span>
        </router-link>

        <!-- 게시판 -->
        <router-link
          :to="{ name: 'ManagementNotice' }"
          :class="['mini-item', { active: isMenuActive('ManagementNotice') || isMenuActive('ManagementBoardManage') || isMenuActive('ManagementInquiry') || isMenuActive('Equipment') || route.name === 'BoardPost' || route.name === 'BoardPostDetail' || route.name === 'BoardPostAdd' }]">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>게시판</span>
        </router-link>

      </div>

      <!-- ── 풀 nav (펼침 상태) ── -->
      <ul v-else class="menu">

        <!-- 대시보드 -->
        <li v-if="showDashboard()" :class="{ on: isMenuActive('ManagementDashboard') }">
          <router-link :to="{ name: 'ManagementDashboard' }">
            <img class="side-icon" alt="dashboard" src="../../assets/icon/piechart.svg" />
            <h3 class="check-tit">대쉬보드</h3>
          </router-link>
        </li>

        <!-- 고객 관리 -->
        <li v-if="showCustomerGroup()" style="display: block"
          :class="{ on: isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal') }">
          <div class="group-hd">
            <span class="check-tit">{{ isMgmt ? '내 시설' : '고객 관리' }}</span>
            <button class="group-toggle" @click.stop="toggleGroup('customer')">{{ collapsedGroups.has('customer') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('customer')">
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomerTotal')">
              <router-link :to="{ name: 'ManagementCustomerTotal' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCustomerTotal') }">{{ isMgmt ? '내 건물 현황' : '점검대상관리' }}</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomercompany')">
              <router-link :to="{ name: 'ManagementCustomercompany' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCustomercompany') }">고객현황</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementLinkRequest')">
              <router-link :to="{ name: 'ManagementLinkRequest' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementLinkRequest') }">연결 요청</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 매출 관리 -->
        <li v-if="showSalesGroup()" style="display: block"
          :class="{ on: isMenuActive('ManagementCustomer') || isMenuActive('ManagementBillTarget') || isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms') || isMenuActive('ManagementDeposit') || isMenuActive('ManagementTax') }">

          <!-- 그룹 전체 잠금(Basic 등): 단일 잠금 헤더, 하위 미노출 -->
          <div v-if="isSalesGroupLocked()" class="group-hd group-locked" @click="onGroupLockedClick('sales')">
            <span class="check-tit">매출 관리 <em class="plan-badge">{{ salesGroupBadge() }}</em></span>
          </div>

          <!-- 정상(Pro 이상): 펼침 -->
          <template v-else>
          <div class="group-hd">
            <span class="check-tit">매출 관리</span>
            <button class="group-toggle" @click.stop="toggleGroup('sales')">{{ collapsedGroups.has('sales') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('sales')">
            <li class="subtit-mi" v-if="showSalesSub('ManagementCustomer')" :class="{ 'menu-locked': lockOf('ManagementCustomer') }">
              <router-link :to="{ name: 'ManagementCustomer' }" @click="onMenuClick($event, 'ManagementCustomer')">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCustomer') }">계약관리 <em v-if="lockOf('ManagementCustomer')" class="plan-badge">{{ badgeOf('ManagementCustomer') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementBillTarget')" :class="{ 'menu-locked': lockOf('ManagementBillTarget') }">
              <router-link :to="{ name: 'ManagementBillTarget' }" @click="onMenuClick($event, 'ManagementBillTarget')">
                <img class="sub-icon" src="../../assets/icon/piechart.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementBillTarget') }">매출 실행 <em v-if="lockOf('ManagementBillTarget')" class="plan-badge">{{ badgeOf('ManagementBillTarget') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementBilling')" :class="{ 'menu-locked': lockOf('ManagementBilling') }">
              <router-link :to="{ name: 'ManagementBilling' }" @click="onMenuClick($event, 'ManagementBilling')">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementBilling') }">매출 현황 <em v-if="lockOf('ManagementBilling')" class="plan-badge">{{ badgeOf('ManagementBilling') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementGiro')" :class="{ 'menu-locked': lockOf('ManagementGiro') }">
              <router-link :to="{ name: 'ManagementGiro' }" @click="onMenuClick($event, 'ManagementGiro')">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementGiro') }">지로 관리 <em v-if="lockOf('ManagementGiro')" class="plan-badge">{{ badgeOf('ManagementGiro') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementCms')" :class="{ 'menu-locked': lockOf('ManagementCms') }">
              <router-link :to="{ name: 'ManagementCms' }" @click="onMenuClick($event, 'ManagementCms')">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCms') }">CMS 관리 <em v-if="lockOf('ManagementCms')" class="plan-badge">{{ badgeOf('ManagementCms') }}</em></span>
              </router-link>
            </li>
          </ul>
          </template>
        </li>

        <!-- 안전 관리 -->
        <li style="display: block"
          :class="{ on: isMenuActive('ManagementMgmtLink') || isMenuActive('ManagementBuilding') || isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect') }">
          <div class="group-hd">
            <span class="check-tit">안전 관리</span>
            <button class="group-toggle" @click.stop="toggleGroup('safety')">{{ collapsedGroups.has('safety') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('safety')">
            <li class="subtit-mi" v-if="showSafetySub('ManagementMgmtLink')">
              <router-link :to="{ name: 'ManagementMgmtLink' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementMgmtLink') }">계약관리</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementBuilding' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementBuilding') }">설비현황</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementInspect' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementInspect') }">{{ isMgmt ? '점검 현황' : '점검관리' }}</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSafetySub('ManagementInspectDefect')">
              <router-link :to="{ name: 'ManagementInspectDefect' }">
                <img class="sub-icon" src="../../assets/icon/lock.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementInspectDefect') }">결함관리</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 사업자 관리 -->
        <li style="display: block"
          :class="{ on: isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment') }">
          <div class="group-hd">
            <span class="check-tit">사업자 관리</span>
            <button class="group-toggle" @click.stop="toggleGroup('company')">{{ collapsedGroups.has('company') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('company')">
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanyinfo')">
              <router-link :to="{ name: 'ManagementCompanyinfo' }">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCompanyinfo') }">기본정보 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanylicene')">
              <router-link :to="{ name: 'ManagementCompanylicene' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementCompanylicene') }">보유면허 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementUser')">
              <router-link :to="{ name: 'ManagementUser' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementUser') }">소속회원 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementDepartment')">
              <router-link :to="{ name: 'ManagementDepartment' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementDepartment') }">조직 관리</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 게시판 -->
        <li style="display: block"
          :class="{ on: isMenuActive('ManagementNotice') || isMenuActive('ManagementBoardManage') || isMenuActive('ManagementInquiry') || isMenuActive('Equipment') || route.name === 'BoardPost' || route.name === 'BoardPostDetail' || route.name === 'BoardPostAdd' }">
          <div class="group-hd">
            <span class="check-tit">게시판</span>
            <button class="group-toggle" @click.stop="toggleGroup('board')">{{ collapsedGroups.has('board') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('board')">
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementNotice' }">
                <img class="sub-icon" src="../../assets/icon/conversation.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementNotice') }">공지사항</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('ManagementBoardManage')" :class="{ 'menu-locked': lockOf('ManagementBoardManage') }">
              <router-link :to="{ name: 'ManagementBoardManage' }" @click="onMenuClick($event, 'ManagementBoardManage')">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementBoardManage') }">게시판 관리 <em v-if="lockOf('ManagementBoardManage')" class="max-badge">{{ badgeOf('ManagementBoardManage') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('ManagementInquiry')">
              <router-link :to="{ name: 'ManagementInquiry' }">
                <img class="sub-icon" src="../../assets/icon/conversation.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('ManagementInquiry') }">문의관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('Equipment')" :class="{ 'menu-locked': lockOf('Equipment') }">
              <router-link :to="{ name: 'Equipment' }" @click="onMenuClick($event, 'Equipment')">
                <img class="sub-icon" src="../../assets/icon/setting.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isMenuActive('Equipment') }">장비관리 <em v-if="lockOf('Equipment')" class="max-badge">{{ badgeOf('Equipment') }}</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-for="board in compBoards" :key="board.boardSeq">
              <router-link :to="{ name: 'BoardPost', params: { boardSeq: board.boardSeq } }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit" :class="{ subtit: isBoardActive(board.boardSeq) }">{{ board.boardName }}</span>
              </router-link>
            </li>
          </ul>
        </li>

      </ul>

      <!-- ── 하단 유틸 (펼침 시만) ── -->
      <div v-if="!isCollapsed" class="sidebar-footer">
        <button class="sidebar-help-btn" @click="goGuide">
          <span class="help-circle">?</span>
          <span class="help-label">지킴E 이용가이드</span>
        </button>
      </div>

    </nav>

    <!-- 업그레이드 안내 모달 (잠금 메뉴 클릭) -->
    <div v-if="upgradeModal.open" class="upg-overlay" @click.self="upgradeModal.open = false">
      <div class="upg-modal">
        <div class="upg-badge" :class="{ max: upgradeModal.plan === 'MAX' }">{{ upgradeModal.plan }}</div>
        <h3 class="upg-title">{{ upgradeModal.label }} 기능은 {{ upgradeModal.plan }} 플랜부터 이용할 수 있어요</h3>
        <p class="upg-desc">현재 플랜에서는 잠긴 기능입니다. 플랜을 업그레이드하면 바로 사용할 수 있습니다.</p>
        <div class="upg-actions">
          <button class="upg-btn-ghost" @click="upgradeModal.open = false">닫기</button>
          <button class="upg-btn-primary" @click="goSubscription">구독관리로 이동</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { Company } from '~/models'
import Board from '~/models/board'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { visibleInGroup, hasVisibleRoutes, canView, isMenuRendered, isMenuLocked, isGroupRendered, isGroupLocked, groupBadge, planBadge, type MenuCtx, type MenuGroup } from '~/access/menuRules'
import router from '~/router'

const store = useStore()
const route = useRoute()

const isCollapsed = computed(() => store.getters['getNav'])

const data = reactive({
  session: {} as any,
  company: { type: 0 } as any,
  companyName: '',
})

onMounted(async () => {
  data.session = store.getters['getUser']
  const company = store.getters['getCompany']
  data.companyName = company?.compName ?? ''
  data.company = company ?? {}

  try {
    const boardRes = await Board.listBoards()
    compBoards.value = boardRes.list ?? []
  } catch (e) {}
})

const isMenuActive = (routeName: string) => routeName === route.name

const goGuide = () => { window.open('https://guide.zkeep.space') }

const isPlanMax = computed(() => store.getters['getCompany']?.planType === 'MAX')

// 3축 컨텍스트 (memType + compType + planType)
const menuCtx = computed<MenuCtx>(() => ({
  memType: store.getters['getUser']?.memType,
  headFlag: store.getters['getUser']?.headFlag,
  salesFlag: store.getters['getUser']?.salesFlag,
  compType: store.getters['getCompany']?.compType,
  planType: store.getters['getCompany']?.planType,
}))

// 관리주체(02) 여부 — 메뉴 라벨을 관리주체 관점으로 분기
const isMgmt = computed(() => store.getters['getCompany']?.compType === '02')

// 그룹/항목 노출 (visible 또는 locked는 렌더, hidden만 제외)
const showDashboard     = () => isMenuRendered(menuCtx.value, 'ManagementDashboard')
const showCustomerGroup = () => isGroupRendered(menuCtx.value, 'customer')
const showSalesGroup    = () => isGroupRendered(menuCtx.value, 'sales')
const showSafetyGroup   = () => isGroupRendered(menuCtx.value, 'safety')
const showCompanyGroup  = () => isGroupRendered(menuCtx.value, 'company')
const showBoardGroup    = () => isGroupRendered(menuCtx.value, 'board')
const showCustomerSub   = (n: string) => isMenuRendered(menuCtx.value, n)
const showSalesSub      = (n: string) => isMenuRendered(menuCtx.value, n)
const showSafetySub     = (n: string) => isMenuRendered(menuCtx.value, n)
const showCompanySub    = (n: string) => isMenuRendered(menuCtx.value, n)
const showBoardSub      = (n: string) => isMenuRendered(menuCtx.value, n)

// 잠금 배지/판정
const lockOf  = (n: string) => isMenuLocked(menuCtx.value, n)
const badgeOf = (n: string) => planBadge(n)

// 업그레이드 안내 모달 (잠금 메뉴 클릭 시)
const upgradeModal = reactive({ open: false, name: '', plan: '' as string | null, label: '' })
const MENU_LABELS: Record<string, string> = {
  ManagementCustomer: '계약관리', ManagementBillTarget: '매출 실행', ManagementBilling: '매출 현황',
  ManagementGiro: '지로 관리', ManagementCms: 'CMS 관리',
  ManagementNotice: '공지사항', ManagementBoardManage: '게시판 관리', ManagementInquiry: '문의관리', Equipment: '장비관리',
}
const onMenuClick = (e: Event, n: string) => {
  if (lockOf(n)) {
    e.preventDefault()
    upgradeModal.name = n
    upgradeModal.plan = badgeOf(n)
    upgradeModal.label = MENU_LABELS[n] ?? ''
    upgradeModal.open = true
  }
}
const goSubscription = () => { upgradeModal.open = false; router.push({ name: 'MypageSubscription' }) }

// 그룹 전체 잠금(예: Basic의 매출관리) — 단일 잠금 헤더 + 클릭 시 모달
const GROUP_LABELS: Record<string, string> = { sales: '매출 관리', board: '게시판' }
const isSalesGroupLocked = () => isGroupLocked(menuCtx.value, 'sales')
const salesGroupBadge = () => groupBadge(menuCtx.value, 'sales')
const onGroupLockedClick = (group: MenuGroup) => {
  upgradeModal.name = group
  upgradeModal.plan = groupBadge(menuCtx.value, group)
  upgradeModal.label = GROUP_LABELS[group] ?? ''
  upgradeModal.open = true
}

const compBoards = ref<any[]>([])
const isBoardActive = (boardSeq: number) =>
  (route.name === 'BoardPost' || route.name === 'BoardPostDetail' || route.name === 'BoardPostAdd') &&
  String(route.params.boardSeq) === String(boardSeq)

const MENU_STORAGE_KEY = 'zkeep_menu_collapsed'
const collapsedGroups = ref<Set<string>>(
  new Set(JSON.parse(localStorage.getItem(MENU_STORAGE_KEY) || '[]'))
)
function toggleGroup(key: string) {
  const s = new Set(collapsedGroups.value)
  if (s.has(key)) s.delete(key)
  else s.add(key)
  collapsedGroups.value = s
  localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify([...s]))
}
</script>

<style scoped>
/* ── 루트 wrapper ── */
.cm-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-self: stretch;
}
.cm-root nav {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* ── 로고 영역 (디자인 시스템 그대로) ── */
/* height/border-bottom은 main.css .img-border에서 관리 */
.sb-logo-icon {
  display: none;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.sb-logo-icon.visible { display: flex; }
.sb-symbol {
  width: 22px;
  height: 26px;
  object-fit: contain;
}

.sb-logo-full {
  display: none;
  flex: 1;
  align-items: center;
  overflow: hidden;
  min-width: 0;
  padding-left: 16px;
}
.sb-logo-full.visible { display: flex; }
.sb-logo { height: 26px; width: auto; }

.sb-toggle {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  margin-right: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94A3B8;
  transition: all 0.12s;
}
.sb-toggle:hover { background: rgba(0,0,0,0.07); color: #374151; }

/* ── 미니 nav ── */
.mini-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 8px 0;
  scrollbar-width: none;
  min-height: 0;
}
.mini-nav::-webkit-scrollbar { display: none; }

/* ── 미니 아이템 ── */
.mini-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 10px 4px;
  margin: 1px 4px;
  border-radius: 10px;
  text-decoration: none;
  color: #94A3B8;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.12s;
  flex-shrink: 0;
}
.mini-item svg { stroke: currentColor; flex-shrink: 0; }
.mini-item span { line-height: 1.2; text-align: center; }
.mini-item:hover { color: #ED5C43; background: rgba(237,92,67,0.08); }
.mini-item.active {
  color: #ED5C43;
  background: rgba(237,92,67,0.10);
  font-weight: 700;
}

/* ── MAX 배지 ── */
.max-badge {
  font-style: normal;
  font-size: 9px;
  font-weight: 700;
  background: #1890ff;
  color: #fff;
  border-radius: 3px;
  padding: 1px 4px;
  margin-left: 4px;
  vertical-align: middle;
}
/* ── PRO/플랜 잠금 배지 ── */
.plan-badge {
  font-style: normal;
  font-size: 9px;
  font-weight: 700;
  background: #ED5C43;
  color: #fff;
  border-radius: 3px;
  padding: 1px 4px;
  margin-left: 4px;
  vertical-align: middle;
}
/* 잠긴 메뉴: 흐리게 (클릭은 가능 → 업그레이드 안내) */
.menu-locked > a { opacity: 0.55; }
.menu-locked > a:hover { opacity: 0.75; }

/* 그룹 전체 잠금 헤더(예: Basic 매출관리) — 펼침 토글 없이 단일 잠금 표시, 클릭 시 모달 */
.group-hd.group-locked { cursor: pointer; opacity: 0.6; }
.group-hd.group-locked:hover { opacity: 0.85; }
.group-hd.group-locked .check-tit { display: inline-flex; align-items: center; }

/* ── 업그레이드 안내 모달 ── */
.upg-overlay {
  position: fixed; inset: 0; z-index: 4000;
  background: rgba(15, 23, 42, 0.45);
  display: flex; align-items: center; justify-content: center;
  padding: 20px;
}
.upg-modal {
  width: 360px; max-width: 92vw;
  background: #fff; border-radius: 14px;
  padding: 28px 24px 20px;
  box-shadow: 0 12px 40px rgba(0,0,0,0.22);
  text-align: center;
}
.upg-badge {
  display: inline-block; font-size: 12px; font-weight: 800; color: #fff;
  background: #ED5C43; border-radius: 6px; padding: 3px 10px; margin-bottom: 14px;
}
.upg-badge.max { background: #1890ff; }
.upg-title { font-size: 15px; font-weight: 700; color: #1f2937; line-height: 1.45; margin: 0 0 8px; }
.upg-desc { font-size: 13px; color: #6b7280; line-height: 1.5; margin: 0 0 20px; }
.upg-actions { display: flex; gap: 8px; }
.upg-btn-ghost, .upg-btn-primary {
  flex: 1; height: 40px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: none;
}
.upg-btn-ghost { background: #f1f5f9; color: #475569; }
.upg-btn-ghost:hover { background: #e2e8f0; }
.upg-btn-primary { background: #ED5C43; color: #fff; }
.upg-btn-primary:hover { background: #d94e36; }
</style>
