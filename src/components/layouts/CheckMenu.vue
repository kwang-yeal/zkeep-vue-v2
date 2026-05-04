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
          <div class="profile-box">
            <!-- <div class="group"><img :src="data.user.profile" /></div> -->
            <div style="margin-top: 13px">
              <span style="font-size: 14px; font-weight: 500">{{ data.session.memName }}</span>
            </div>
            <div style="margin-top: 5px">
              <span style="font-size: 12px; font-weight: 500">{{ data.companyName }}</span>
            </div>
            <div style="margin-top: 5px">
              <span style="font-size: 12px; font-weight: 400">{{ data.deptName }}</span>
            </div>
          </div>
          
        </div>
        <div style="text-align: center;">
          <el-button style="text-align: center; background-color: #444; color: white; font-weight: bolder;" size="large" type="default" @click="goGuide">지킴e 이용가이드</el-button>
        </div>
        <br/>
        
      </div>
      
      <ul class="menu">
        <li style="display: block; text-align: center;">
          <!-- <a href="https://guide.zkeep.space" target="_blank"><button>지킴e 이용가이드</button></a> -->
          
        </li>
        <li v-if="showDashboard()" :class="{ on: isMenuActive('ManagementDashboard') }">
          <router-link :to="{ name: 'ManagementDashboard' }">
            <img v-if="!store.getters['getNav'] && !isMenuActive('ManagementDashboard')" class="side-icon" alt="approval" src="../../assets/icon/fill/fill_piechart.svg" />
            <img v-if="store.getters['getNav'] || isMenuActive('ManagementDashboard')" class="side-icon" alt="piechart" src="../../assets/icon/piechart.svg" />
            <h3 class="check-tit hiden">대쉬보드</h3>
          </router-link>
        </li>
        <li v-if="showCustomerGroup()" style="display: block" :class="{ on: isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal')}">
          <router-link :to="customerDefaultRoute()">
            <div class="icon">
              <img
                v-if="!store.getters['getNav'] && !isMenuActive('ManagementCustomercompany') && !isMenuActive('ManagementCustomer') && !isMenuActive('ManagementCustomerTotal')"
                class="side-icon"
                alt="approval"
                src="../../assets/icon/fill/fill_team.svg"
              />
              <img v-if="store.getters['getNav'] || isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal')" class="side-icon" alt="team" src="../../assets/icon/team.svg" />
            </div>
            <h3 class="check-tit hiden">고객관리</h3>
          </router-link>
          <ul class="subtit-ul">
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomerTotal')">
              <router-link :to="{ name: 'ManagementCustomerTotal' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomerTotal') }">점검대상관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomer')">
              <router-link :to="{ name: 'ManagementCustomer' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomer') }">계약관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCustomerSub('ManagementCustomercompany')">
              <router-link :to="{ name: 'ManagementCustomercompany' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCustomercompany') }">고객현황</span>
              </router-link>
            </li>
          </ul>
        </li>
        <li style="display: block" :class="{ on: isMenuActive('ManagementBillTarget') || isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms') || isMenuActive('ManagementDeposit') || isMenuActive('ManagementTax') }">
          <router-link :to="salesDefaultRoute()">
            <img
              v-if="!store.getters['getNav'] && !isMenuActive('ManagementBillTarget') && !isMenuActive('ManagementBilling') && !isMenuActive('ManagementGiro') || isMenuActive('ManagementCms')"
              class="side-icon"
              alt="approval"
              src="../../assets/icon/fill/fill_document.svg"
            />
            <img
              v-if="store.getters['getNav'] || isMenuActive('ManagementBillTarget') || isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms')"
              class="side-icon"
              alt="document"
              src="../../assets/icon/document.svg"
            />
            <h3 class="check-tit hiden">매출관리</h3>
          </router-link>
          <ul class="subtit-ul">
            <li class="subtit-mi" v-if="showSalesSub('ManagementBillTarget')">
              <router-link :to="{ name: 'ManagementBillTarget' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBillTarget') }">매출 실행</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementBilling')">
              <router-link :to="{ name: 'ManagementBilling' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBilling') }">매출 현황</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSalesSub('ManagementGiro')">
              <router-link :to="{ name: 'ManagementGiro' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementGiro') }">지로 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementCms' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCms') }">CMS 관리</span>
              </router-link>
            </li>
            
          </ul>
        </li>
        <li style="display: block" :class="{ on: isMenuActive('ManagementBuilding') || isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect')}"> 
          <router-link :to="{ name: 'ManagementBuilding' }">
            <img v-if="!store.getters['getNav'] && !isMenuActive('ManagementInspect') && !isMenuActive('ManagementInspectTreat') &&  !isMenuActive('ManagementBuilding')" style="width:20px;" class="side-icon" alt="approval" src="../../assets/icon/fill/fill_inspect.svg" />
            <img v-if="store.getters['getNav'] || isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect') || isMenuActive('ManagementBuilding')" style="width:20px;" class="side-icon" alt="setting" src="../../assets/icon/inspect.svg" />
            <h3 class="check-tit hiden">안전관리</h3>
          </router-link>
          <ul class="subtit-ul">
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementBuilding' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementBuilding') }">설비현황</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementInspect' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementInspect') }">점검관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showSafetySub('ManagementInspectDefect')">
              <router-link :to="{ name: 'ManagementInspectDefect' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementInspectDefect') }">결함관리</span>
              </router-link>
            </li>
            <!-- <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementSlowCharger' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementSlowCharger') }">완속충전기현황</span>
              </router-link>
            </li> -->
          </ul>
        </li>
        <li
          style="display: block"
          :class="{ on: isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment') }"
        >
          <router-link :to="companyDefaultRoute()">
            <img
              v-if="
                !store.getters['getNav'] &&
                !isMenuActive('ManagementCompanyinfo') &&
                !isMenuActive('ManagementCompanylicene') &&
                !isMenuActive('ManagementUser') &&
                !isMenuActive('ManagementDepartment')
              "
              class="side-icon"
              alt="approval"
              src="../../assets/icon/fill/fill_approval.svg"
            />
            <img
              v-if="
                store.getters['getNav'] || isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment')
              "
              class="side-icon"
              alt="approval"
              src="../../assets/icon/approval.svg"
            />
            <h3 class="check-tit hiden">사업자 관리</h3>
          </router-link>
          <ul class="subtit-ul">
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanyinfo')">
              <router-link :to="{ name: 'ManagementCompanyinfo' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCompanyinfo') }">기본정보 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementCompanylicene')">
              <router-link :to="{ name: 'ManagementCompanylicene' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementCompanylicene') }">보유면허 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementUser')">
              <router-link :to="{ name: 'ManagementUser' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementUser') }">소속회원 관리</span>
              </router-link>
            </li>
            <li class="subtit-mi" v-if="showCompanySub('ManagementDepartment')">
              <router-link :to="{ name: 'ManagementDepartment' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementDepartment') }">조직 관리</span>
              </router-link>
            </li>
          </ul>
        </li>
      </ul>
      <!-- <ul class="menu" style="border-top: 1px solid #e7e7e7; padding-top: 5px;">
        <li style="display: block" :class="{ on: isMenuActive('ManagementSlowCharger') || isMenuActive('ManagementTfUser')}">
          <router-link :to="{ name: 'ManagementSlowCharger' }">
            <img v-if="!store.getters['getNav'] && !isMenuActive('ManagementSlowCharger') && !isMenuActive('ManagementTfUser')" style="width:20px;" class="side-icon" alt="approval" src="../../assets/icon/fill/fill_charger.png" />
            <img v-if="store.getters['getNav'] || isMenuActive('ManagementSlowCharger') || isMenuActive('ManagementTfUser')" style="width:20px;" class="side-icon" alt="setting" src="../../assets/icon/charger.png" />
            <h3 class="check-tit hiden">완속충전기</h3>
          </router-link>
          <ul class="subtit-ul">
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementSlowCharger' }">
                <span class="sub-check-tit hiden" style="font-size: 13px;" :class="{ subtit: isMenuActive('ManagementSlowCharger') }">완속충전기현황</span>
              </router-link>
            </li>
            <li class="subtit-mi">
              <router-link :to="{ name: 'ManagementTfUser' }">
                <span class="sub-check-tit hiden" :class="{ subtit: isMenuActive('ManagementTfUser') }">점검자현황</span>
              </router-link>
            </li>
            
          </ul>
        </li>
      </ul> -->
    </nav>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { Company, Department } from '~/models'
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
  // store.commit('setLogout')
  data.session = store.getters['getUser']
  console.log(data.session);
  // let res = await Company.get(store.getters['getUser'].company)
  // console.log("@@ checkMenu.vue");
  // console.log(store.getters['getUser']);
  //let res = await Company.get(store.getters['getUser'].compSeq)
  let company = store.getters['getCompany']
  data.companyName = company.compName
  data.company = company
  console.log(company.compName);

  //data.companyName = res.item.name
  // let res2 = await Department.get(store.getters['getUser'].department)
  // if (res2.item != null) {
  //   data.departmentName = res2.item.name
  // }
  // data.company = store.getters['getCompany']
})

// const isWork = () => data.company.type == Company.type.work
// const isBuilding = () => data.company.type == Company.type.building
const compType = parseInt(data.company.compType)
const isWork = () => compType === Company.type.work
const isBuilding = () => compType === Company.type.building
const isAdmin = () => data.session.level == 4

const isMenuActive = (routeName: string) => routeName === route.name

const goGuide = () => {
  window.open("https://guide.zkeep.space");
}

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
</script>
