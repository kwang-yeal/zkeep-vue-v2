<template>
  <div :class="{ shrink: store.getters['getNav'] }">
    <nav>
      <div class="img-border">
        <h1 v-if="store.getters['getNav']"><img alt="zkeep" src="../../assets/image.svg" /></h1>
        <div :class="{ profile: !store.getters['getNav'] }" class="hiden">
          <div class="profile-top">
            <div class="profile-logo">
              <img src="../../assets/logo.svg" />
            </div>
            <div class="profile-icon" @click="store.commit('setNav')"><img class="side-icon" alt="menu" src="../../assets/icon/menu.svg" /></div>
          </div>
        </div>
      </div>

      <ul class="menu">
        <!-- 대시보드 -->
        <li v-if="showDashboard()" :class="{ on: isMenuActive('ManagementDashboard') }">
          <router-link :to="{ name: 'ManagementDashboard' }">
            <img class="side-icon" alt="dashboard" src="../../assets/icon/piechart.svg" />
            <h3 class="check-tit hiden">대쉬보드</h3>
          </router-link>
        </li>

        <!-- 고객 관리 -->
        <li
          v-if="showCustomerGroup()"
          style="display: block"
          :class="{ on: isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal') }"
        >
          <div class="group-hd">
            <span class="check-tit hiden">고객 관리</span>
            <button class="group-toggle hiden" @click.stop="toggleGroup('customer')">{{ collapsedGroups.has('customer') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('customer')">
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomerTotal')">
              <router-link :to="{ name: 'ManagementCustomerTotal' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomerTotal') }">점검대상관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomer')">
              <router-link :to="{ name: 'ManagementCustomer' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomer') }">계약관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomercompany')">
              <router-link :to="{ name: 'ManagementCustomercompany' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomercompany') }">고객현황</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 매출 관리 -->
        <li
          style="display: block"
          :class="{ on: isMenuActive('ManagementBillTarget') || isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms') || isMenuActive('ManagementDeposit') || isMenuActive('ManagementTax') }"
        >
          <div class="group-hd">
            <span class="check-tit hiden">매출 관리</span>
            <button class="group-toggle hiden" @click.stop="toggleGroup('sales')">{{ collapsedGroups.has('sales') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('sales')">
            <li class="subtit-mi" v-if="showSalesSub('ManagementBillTarget')">
              <router-link :to="{ name: 'ManagementBillTarget' }">
                <img class="sub-icon" src="../../assets/icon/piechart.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBillTarget') }">매출 실행</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementBilling')">
              <router-link :to="{ name: 'ManagementBilling' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBilling') }">매출 현황</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementGiro')">
              <router-link :to="{ name: 'ManagementGiro' }">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementGiro') }">지로 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementCms' }">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCms') }">CMS 관리</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 안전 관리 -->
        <li
          style="display: block"
          :class="{ on: isMenuActive('ManagementBuilding') || isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect') }"
        >
          <div class="group-hd">
            <span class="check-tit hiden">안전 관리</span>
            <button class="group-toggle hiden" @click.stop="toggleGroup('safety')">{{ collapsedGroups.has('safety') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('safety')">
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementBuilding' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBuilding') }">설비현황</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementInspect' }">
                <img class="sub-icon" src="../../assets/icon/inspect.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementInspect') }">점검관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSafetySub('ManagementInspectDefect')">
              <router-link :to="{ name: 'ManagementInspectDefect' }">
                <img class="sub-icon" src="../../assets/icon/lock.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementInspectDefect') }">결함관리</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 사업자 관리 -->
        <li
          style="display: block"
          :class="{ on: isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment') }"
        >
          <div class="group-hd">
            <span class="check-tit hiden">사업자 관리</span>
            <button class="group-toggle hiden" @click.stop="toggleGroup('company')">{{ collapsedGroups.has('company') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('company')">
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanyinfo')">
              <router-link :to="{ name: 'ManagementCompanyinfo' }">
                <img class="sub-icon" src="../../assets/icon/approval.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCompanyinfo') }">기본정보 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanylicene')">
              <router-link :to="{ name: 'ManagementCompanylicene' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCompanylicene') }">보유면허 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementUser')">
              <router-link :to="{ name: 'ManagementUser' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementUser') }">소속회원 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementDepartment')">
              <router-link :to="{ name: 'ManagementDepartment' }">
                <img class="sub-icon" src="../../assets/icon/team.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementDepartment') }">조직 관리</span>
              </router-link>
            </li>
          </ul>
        </li>

        <!-- 게시판 -->
        <li
          style="display: block"
          :class="{ on: isMenuActive('ManagementNotice') || isMenuActive('ManagementBoardManage') || isMenuActive('ManagementInquiry') || isMenuActive('Equipment') || route.name === 'BoardPost' || route.name === 'BoardPostDetail' || route.name === 'BoardPostAdd' }"
        >
          <div class="group-hd">
            <span class="check-tit hiden">게시판</span>
            <button class="group-toggle hiden" @click.stop="toggleGroup('board')">{{ collapsedGroups.has('board') ? '▸' : '▾' }}</button>
          </div>
          <ul class="subtit-ul" v-show="!collapsedGroups.has('board')">
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementNotice' }">
                <img class="sub-icon" src="../../assets/icon/conversation.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementNotice') }">공지사항</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('ManagementBoardManage')">
              <router-link :to="{ name: 'ManagementBoardManage' }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBoardManage') }">게시판 관리 <em v-if="!isPlanMax" class="max-badge">MAX</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('ManagementInquiry')">
              <router-link :to="{ name: 'ManagementInquiry' }">
                <img class="sub-icon" src="../../assets/icon/conversation.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementInquiry') }">문의관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showBoardSub('Equipment')">
              <router-link :to="{ name: 'Equipment' }">
                <img class="sub-icon" src="../../assets/icon/setting.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('Equipment') }">장비관리 <em v-if="!isPlanMax" class="max-badge">MAX</em></span>
              </router-link>
            </li>
            <li class="subtit-mi" v-for="board in compBoards" :key="board.boardSeq">
              <router-link :to="{ name: 'BoardPost', params: { boardSeq: board.boardSeq } }">
                <img class="sub-icon" src="../../assets/icon/document.svg" alt="" />
                <span class="sub-check-tit hiden" :class="{ subtit: isBoardActive(board.boardSeq) }">{{ board.boardName }}</span>
              </router-link>
            </li>
          </ul>
        </li>
      </ul>

      <div class="sidebar-footer hiden">
        <button class="sidebar-help-btn" @click="goGuide">
          <span class="help-circle">?</span>
          <span class="help-label">지킴E 이용가이드</span>
        </button>
      </div>
    </nav>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { Company, Department } from '~/models'
import Board from '~/models/board'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { visibleInGroup, defaultRouteForGroup, hasVisibleRoutes, canView } from '~/access/menuRules'

const store = useStore()
const route = useRoute()

const data = reactive({
  session: {
    level: 0,
    company: 0,
  } as any,
  company: {
    type: 0,
  } as any,
  user: {
    name: '홍길동',
  },
  companyName: '',
  departmentName: '',
  deptName: '',
})

onMounted(async () => {
  data.session = store.getters['getUser']
  console.log(data.session);
  let company = store.getters['getCompany']
  data.companyName = company.compName
  data.company = company
  console.log(company.compName);

  try {
    const boardRes = await Board.listBoards()
    compBoards.value = boardRes.list ?? []
  } catch (e) {}
})

const compType = parseInt(data.company.compType)
const isWork = () => compType === Company.type.work
const isBuilding = () => compType === Company.type.building
const isAdmin = () => data.session.level == 4

const isMenuActive = (routeName: string) => routeName === route.name

const goGuide = () => {
  window.open("https://guide.zkeep.space");
}

const isPlanMax = computed(() => store.getters['getCompany']?.planType === 'MAX')

const getMemType = () => store.getters['getUser']?.memType
const getHeadFlag = () => store.getters['getUser']?.headFlag
const getSalesFlag = () => store.getters['getUser']?.salesFlag

const showDashboard = () => canView(getMemType(), 'ManagementDashboard', getHeadFlag(), getSalesFlag())

const showCustomerGroup = () => hasVisibleRoutes(getMemType(), 'customer', getHeadFlag(), getSalesFlag())

const showCustomerSub = (name: string) => visibleInGroup(getMemType(), 'customer', name, getHeadFlag(), getSalesFlag())

const salesDefaultRoute = () => defaultRouteForGroup(getMemType(), 'sales', getHeadFlag(), getSalesFlag())

const customerDefaultRoute = () => defaultRouteForGroup(getMemType(), 'customer', getHeadFlag(), getSalesFlag())

const companyDefaultRoute = () => defaultRouteForGroup(getMemType(), 'company', getHeadFlag(), getSalesFlag())

const showSalesSub = (name: string) => visibleInGroup(getMemType(), 'sales', name, getHeadFlag(), getSalesFlag())

const showSafetySub = (name: string) => visibleInGroup(getMemType(), 'safety', name, getHeadFlag(), getSalesFlag())

const showCompanySub = (name: string) => visibleInGroup(getMemType(), 'company', name, getHeadFlag(), getSalesFlag())

const showBoardSub = (name: string) => visibleInGroup(getMemType(), 'board', name, getHeadFlag(), getSalesFlag())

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
</style>
