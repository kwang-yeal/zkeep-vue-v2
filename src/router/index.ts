import { createRouter, createWebHistory } from 'vue-router'
import store from '~/store'
import FindId from '~/views/FindId.vue'
import ManagementBillTarget from '~/views/management/BillTarget.vue'  //매출 실행
import ManagementBilling from '~/views/management/Billing.vue'  //매출 현황
import ManagementBuilding from '~/views/management/Building.vue'  //설비현황
import ManagementSlowCharger from '~/views/management/SlowCharger.vue'  //완속충전기
import ManagementChargerFacility from '~/views/management/ChargerFacility.vue'
import ManagementCompany from '~/views/management/Company.vue'
import ManagementCompanyinfo from '~/views/management/Companyinfo.vue'
import ManagementCompanylicense from '~/views/management/Companylicense.vue'
import ManagementContract from '~/views/management/Contract.vue'  //계약 상세 다이얼로그(미사용)
import ManagementCustomer from '~/views/management/Customer.vue'  //계약관리
import ManagementCustomerTotal from '~/views/management/CustomerTotal.vue'  //점검대상관리(통합 관리)
import ManagementCustomercompany from '~/views/management/Customercompany.vue'  //고객현황
import ManagementDashboard from '~/views/management/Dashboard.vue'
import ManagementDepartment from '~/views/management/Department.vue'  //조직관리
import ManagementDeposit from '~/views/management/Deposit.vue'
import ManagementFacility from '~/views/management/Facility.vue'
import ManagementGiro from '~/views/management/Giro.vue'
import ManagementCms from '~/views/management/Cms.vue'
import ManagementLicense from '~/views/management/License.vue'
import ManagementPayment from '~/views/management/Payment.vue'
import ManagementInspect from '~/views/management/Inspect.vue'
import ManagementInspectDefect from '~/views/management/InspectDefect.vue'  //결함관리
import ManagementStatistics from '~/views/management/Statistics.vue'
import ManagementTax from '~/views/management/Tax.vue'
import ManagementUser from '~/views/management/User.vue'
import ManagementTfUser from '~/views/management/TfUser.vue'
import SignIn from '~/views/SignIn.vue'
import SignUp from '~/views/SignUp.vue'
// import CompanyFormDialog from '~/views/dialog/CompanyFormDialog.vue'





const routes = [
  {
    path: '/',
    name: 'Home',
    component: SignIn,
  },
  {
    path: '/signin',
    name: 'SignIn',
    component: SignIn,
  },
  {
    path: '/signup',
    name: 'SignUp',
    component: SignUp,
  },
  {
    path: '/findid',
    name: 'FindId',
    component: FindId,
  },

  {
    path: '/management/statistics',
    name: 'ManagementStatistics',
    meta: { authorization: ['admin'] },
    component: ManagementStatistics,
  },
  
  {
    path: '/management/dashboard',
    name: 'ManagementDashboard',
    meta: { authorization: ['admin'] },
    component: ManagementDashboard,
  },
  {
    path: '/management/company',
    name: 'ManagementCompany',
    meta: { authorization: ['admin'] },
    component: ManagementCompany,
  },
  {
    path: '/management/companyinfo',
    name: 'ManagementCompanyinfo',
    meta: { authorization: ['admin'] },
    component: ManagementCompanyinfo,
  },
  {
    path: '/management/department',
    name: 'ManagementDepartment',
    meta: { authorization: ['admin'] },
    component: ManagementDepartment,
  },
  {
    path: '/management/user',
    name: 'ManagementUser',
    meta: { authorization: ['admin'] },
    component: ManagementUser,
  },
  {
    path: '/management/license',
    name: 'ManagementLicene',
    meta: { authorization: ['admin'] },
    component: ManagementLicense,
  },
  {
    path: '/management/companylicense',
    name: 'ManagementCompanylicene',
    meta: { authorization: ['admin'] },
    component: ManagementCompanylicense,
  },
  {
    path: '/management/building',
    name: 'ManagementBuilding',
    meta: { authorization: ['admin'] },
    component: ManagementBuilding,
  },
  {
    path: '/management/customer',
    name: 'ManagementCustomer',
    meta: { authorization: ['admin'] },
    component: ManagementCustomer,
  },
  {
    path: '/management/customer-total',
    name: 'ManagementCustomerTotal',
    meta: { authorization: ['admin'] },
    component: ManagementCustomerTotal,
  },
  {
    path: '/management/customercompany',
    name: 'ManagementCustomercompany',
    meta: { authorization: ['admin'] },
    component: ManagementCustomercompany,
  },
  {
    path: '/management/bill-target',
    name: 'ManagementBillTarget',
    meta: { authorization: ['admin'] },
    component: ManagementBillTarget,
  },
  {
    path: '/management/billing',
    name: 'ManagementBilling',
    meta: { authorization: ['admin'] },
    component: ManagementBilling,
  },
  {
    path: '/management/giro',
    name: 'ManagementGiro',
    meta: { authorization: ['admin'] },
    component: ManagementGiro,
  },
  {
    path: '/management/cms',
    name: 'ManagementCms',
    meta: { authorization: ['admin'] },
    component: ManagementCms,
  },
  {
    path: '/management/deposit',
    name: 'ManagementDeposit',
    meta: { authorization: ['admin'] },
    component: ManagementDeposit,
  },
  {
    path: '/management/inspect',
    name: 'ManagementInspect',
    meta: { authorization: ['admin'] },
    component: ManagementInspect,
  },
  {
    path: '/management/inspect-defect',
    name: 'ManagementInspectDefect',
    meta: { authorization: ['admin'] },
    component: ManagementInspectDefect,
  },
  {
    path: '/management/slow-charger',
    name: 'ManagementSlowCharger',
    meta: { authorization: ['admin'] },
    component: ManagementSlowCharger,
  },
  {
    path: '/management/tf-user',
    name: 'ManagementTfUser',
    meta: { authorization: ['admin'] },
    component: ManagementTfUser,
  },
  {
    path: '/management/contract',
    name: 'ManagementContract',
    meta: { authorization: ['admin'] },
    component: ManagementContract,
  },
  {
    path: '/management/payment',
    name: 'ManagementPayment',
    meta: { authorization: ['admin'] },
    component: ManagementPayment,
  },
  {
    path: '/management/tax',
    name: 'ManagementTax',
    meta: { authorization: ['admin'] },
    component: ManagementTax,
  },
  {
    path: '/report/facility/:bdSeq',
    name: 'ManagementFacility',
    meta: { authorization: ['admin'] },
    component: ManagementFacility,
  },
  {
    path: '/management/charger/:bdSeq',
    name: 'ManagementChargerFacility',
    meta: { authorization: ['admin'] },
    component: ManagementChargerFacility,
  },

]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(function (to, from, next) {
  // console.log("to::")
  // console.log(to)
  // console.log("to.meta::");
  // console.log(to.meta)
  const { authorization } = to.meta

  if (store.state.token == '') {
    //토큰이 없어도 접속 가능
    if (to.path === '/signin' || to.path == '/signup' || to.path == '/findid' || to.path == '/findpasswd' || to.path == '/join') {
      next()
    } else {
      next('/signin')
    }

    return
  }

  const level = store.getters['getLevel']

  // console.log(level)
  // console.log(authorization)

  // if (authorization != undefined && !authorization.includes(level)) {
  //   next('/not-found')

  //   return
  // }

  if (to.path === '/signin' || to.path == '/') {
    const user = store.getters['getUser']
    if (user == undefined) {
      next('/signin')
    } else {
      next(`/management/dashboard`)
    }
  } else {
    const user = store.getters['getUser']
    const memType: string = user?.memType || ''
    const routeName: string = String(to.name || '')

    const customerRoutes = ['ManagementCustomerTotal', 'ManagementCustomer', 'ManagementCustomercompany']
    const salesRoutes = ['ManagementBillTarget', 'ManagementBilling', 'ManagementGiro']

    const allowed = (m: string, name: string) => {
      if (m === '04' || m === '10') return true
      if (m === '01') {
        if (customerRoutes.includes(name)) return false
        if (salesRoutes.includes(name) && name !== 'ManagementBilling') return false
        return true
      }
      if (m === '02') {
        if (name === 'ManagementInspectDefect') return false
        return true
      }
      if (m === '05') {
        if (customerRoutes.includes(name) && name !== 'ManagementCustomerTotal') return false
        if (salesRoutes.includes(name) && name !== 'ManagementBilling') return false
        if (name === 'ManagementCompanyinfo') return false
        return true
      }
      return true
    }

    const fallback = (m: string, name: string) => {
      if (m === '01') {
        if (customerRoutes.includes(name)) return '/management/dashboard'
        if (salesRoutes.includes(name)) return '/management/billing'
        return '/management/dashboard'
      }
      if (m === '02') {
        if (name === 'ManagementInspectDefect') return '/management/inspect'
        return '/management/dashboard'
      }
      if (m === '05') {
        if (customerRoutes.includes(name)) return '/management/customer-total'
        if (salesRoutes.includes(name)) return '/management/billing'
        if (name === 'ManagementCompanyinfo') return '/management/companylicense'
        return '/management/dashboard'
      }
      return '/management/dashboard'
    }

    if (memType && !allowed(memType, routeName)) {
      next(fallback(memType, routeName))
      return
    }

    next()
  }
})

export default router
