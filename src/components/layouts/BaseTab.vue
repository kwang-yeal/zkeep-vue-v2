<template>
  <div class="base-tab">
    <ul v-if="isMenuActive('ManagementCustomercompany') || isMenuActive('ManagementCustomer') || isMenuActive('ManagementCustomerTotal')">
      <li class="tab">
        <router-link v-if="showCustomerTabSub('ManagementCustomerTotal')" class="tab-title" :to="{ name: 'ManagementCustomerTotal' }">
          <h2 :class="isMenuActive('ManagementCustomerTotal') ? 'tab-tit' : 'tab-subtit'">점검대상 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showCustomerTabSub('ManagementCustomer')" class="tab-title" :to="{ name: 'ManagementCustomer' }">
          <h2 :class="isMenuActive('ManagementCustomer') ? 'tab-tit' : 'tab-subtit'">계약 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showCustomerTabSub('ManagementCustomercompany')" class="tab-title" :to="{ name: 'ManagementCustomercompany' }">
          <h2 :class="isMenuActive('ManagementCustomercompany') ? 'tab-tit' : 'tab-subtit'">고객 현황</h2>
        </router-link>
      </li>
      
    </ul>
    <ul v-if="isMenuActive('ManagementBilling') || isMenuActive('ManagementGiro') || isMenuActive('ManagementCms') || isMenuActive('ManagementBillTarget')">
      <li class="tab">
        <router-link v-if="showSalesTabSub('ManagementBillTarget')" class="tab-title" :to="{ name: 'ManagementBillTarget' }">
          <h2 :class="isMenuActive('ManagementBillTarget') ? 'tab-tit' : 'tab-subtit'">매출 실행</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showSalesTabSub('ManagementBilling')" class="tab-title" :to="{ name: 'ManagementBilling' }">
          <h2 :class="isMenuActive('ManagementBilling') ? 'tab-tit' : 'tab-subtit'">매출 현황</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showSalesTabSub('ManagementGiro')" class="tab-title" :to="{ name: 'ManagementGiro' }">
          <h2 :class="isMenuActive('ManagementGiro') ? 'tab-tit' : 'tab-subtit'">지로 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showSalesTabSub('ManagementCms')" class="tab-title" :to="{ name: 'ManagementCms' }">
          <h2 :class="isMenuActive('ManagementCms') ? 'tab-tit' : 'tab-subtit'">CMS 관리</h2>
        </router-link>
      </li>
      <!-- <li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementDeposit' }">
          <h2 :class="isMenuActive('ManagementDeposit') ? 'tab-tit' : 'tab-subtit'">세금계산서 관리</h2>
        </router-link>
      </li> -->
    </ul>
    <ul v-if="isMenuActive('ManagementInspect') || isMenuActive('ManagementInspectDefect') || isMenuActive('ManagementBuilding')">
      <li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementBuilding' }">
          <h2 :class="isMenuActive('ManagementBuilding') ? 'tab-tit' : 'tab-subtit'">설비현황</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showSafetyTabSub('ManagementInspect')" class="tab-title" :to="{ name: 'ManagementInspect' }">
          <h2 :class="isMenuActive('ManagementInspect') ? 'tab-tit' : 'tab-subtit'">점검관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showSafetyTabSub('ManagementInspectDefect')" class="tab-title" :to="{ name: 'ManagementInspectDefect' }">
          <h2 :class="isMenuActive('ManagementInspectDefect') ? 'tab-tit' : 'tab-subtit'">결함관리</h2>
        </router-link>
      </li>
      <!-- <li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementSlowCharger' }">
          <h2 :class="isMenuActive('ManagementSlowCharger') ? 'tab-tit' : 'tab-subtit'">완속충전기현황</h2>
        </router-link>
      </li> -->
      <!--<li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementInspect' }">
          <h2 :class="isMenuActive('ManagementInspect') ? 'tab-tit' : 'tab-subtit'">적합/부적합 결과</h2>
        </router-link>
      </li> -->
    </ul>
    <ul v-if="isMenuActive('ManagementSlowCharger') || isMenuActive('ManagementTfUser')">
      <li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementSlowCharger' }">
          <h2 :class="isMenuActive('ManagementSlowCharger') ? 'tab-tit' : 'tab-subtit'">완속충전기현황</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link class="tab-title" :to="{ name: 'ManagementTfUser' }">
          <h2 :class="isMenuActive('ManagementTfUser') ? 'tab-tit' : 'tab-subtit'">점검자현황</h2>
        </router-link>
      </li>
    </ul>
    <ul v-if="isMenuActive('ManagementCompanyinfo') || isMenuActive('ManagementCompanylicene') || isMenuActive('ManagementUser') || isMenuActive('ManagementDepartment')">
      <li class="tab">
        <router-link v-if="showCompanyTabSub('ManagementCompanyinfo')" class="tab-title" :to="{ name: 'ManagementCompanyinfo' }">
          <h2 :class="isMenuActive('ManagementCompanyinfo') ? 'tab-tit' : 'tab-subtit'">기본정보 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showCompanyTabSub('ManagementCompanylicene')" class="tab-title" :to="{ name: 'ManagementCompanylicene' }">
          <h2 :class="isMenuActive('ManagementCompanylicene') ? 'tab-tit' : 'tab-subtit'">보유면허 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showCompanyTabSub('ManagementUser')" class="tab-title" :to="{ name: 'ManagementUser' }">
          <h2 :class="isMenuActive('ManagementUser') ? 'tab-tit' : 'tab-subtit'">소속회원 관리</h2>
        </router-link>
      </li>
      <li class="tab">
        <router-link v-if="showCompanyTabSub('ManagementDepartment')" class="tab-title" :to="{ name: 'ManagementDepartment' }">
          <h2 :class="isMenuActive('ManagementDepartment') ? 'tab-tit' : 'tab-subtit'">조직 관리</h2>
        </router-link>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch, watchEffect } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import router from '~/router'
import { util } from '~/global'
import { visibleInGroup } from '~/access/menuRules'

const store = useStore()
const route = useRoute()

const data = reactive({
  id: 0,
  apt: {
    id: 0,
    tel: '',
  },
  repair: {
    reportdate: '',
  },
  menu: '',
  title: '',
})

const isMenuActive = (routeName: string) => routeName === route.name

onMounted(async () => {})

const getMemType = () => store.getters['getUser']?.memType
const getHeadFlag = () => store.getters['getUser']?.headFlag
const getSalesFlag = () => store.getters['getUser']?.salesFlag

const showCustomerTabSub = (name: string) => visibleInGroup(getMemType(), 'customer', name, getHeadFlag(), getSalesFlag())

const showSalesTabSub = (name: string) => visibleInGroup(getMemType(), 'sales', name, getHeadFlag(), getSalesFlag())

const showSafetyTabSub = (name: string) => visibleInGroup(getMemType(), 'safety', name, getHeadFlag(), getSalesFlag())

const showCompanyTabSub = (name: string) => visibleInGroup(getMemType(), 'company', name, getHeadFlag(), getSalesFlag())
</script>
