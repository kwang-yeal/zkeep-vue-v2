import { createRouter, createWebHistory } from 'vue-router'
import store from '~/store'
import { isRouteAllowed, fallbackRoute, isRouteAllowed3 } from '~/access/menuRules'
import FindId from '~/views/FindId.vue'
import MypageSubscription from '~/views/mypage/Subscription.vue'
import MypagePayments from '~/views/mypage/Payments.vue'
import MypageTerms from '~/views/mypage/Terms.vue'
import TermsAgree from '~/views/TermsAgree.vue'
import ManagementBillTarget from '~/views/management/BillTarget.vue'  //매출 실행
import ManagementBilling from '~/views/management/Billing.vue'  //매출 현황
import ManagementBuilding from '~/views/management/Building.vue'  //설비현황
import ManagementSlowCharger from '~/views/management/SlowCharger.vue'  //완속충전기
import ManagementChargerFacility from '~/views/management/ChargerFacility.vue'
import ManagementCompany from '~/views/management/Company.vue'
import ManagementCompanyinfo from '~/views/management/Companyinfo.vue'
import ManagementCompanylicense from '~/views/management/Companylicense.vue'
import ManagementContract from '~/views/management/Contract.vue'  //계약관리(신규 UX)
import ManagementCustomer from '~/views/management/Customer.vue'  //계약관리(구버전 - 미사용)
import ManagementCustomerTotal from '~/views/management/CustomerTotal.vue'  //점검대상관리(통합 관리)
import ManagementCustomercompany from '~/views/management/Customercompany.vue'  //고객현황
import ManagementMgmtLink from '~/views/management/MgmtLink.vue'  //관리주체 내 건물 연결
import ManagementLinkRequest from '~/views/management/LinkRequest.vue'  //점검업체 연결 요청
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
import ManagementNotice from '~/views/management/Notice.vue'
import ManagementNoticeDetail from '~/views/management/NoticeDetail.vue'
import ManagementNoticeAdd from '~/views/management/NoticeAdd.vue'
import ManagementBoardManage from '~/views/management/BoardManage.vue'
import BoardPost from '~/views/management/BoardPost.vue'
import BoardPostDetail from '~/views/management/BoardPostDetail.vue'
import BoardPostAdd from '~/views/management/BoardPostAdd.vue'
import ManagementInquiry from '~/views/management/Inquiry.vue'
import ManagementEquipment from '~/views/management/Equipment.vue'
import ManagementEquipmentDetail from '~/views/management/EquipmentDetail.vue'
import ManagementEquipmentAdd from '~/views/management/EquipmentAdd.vue'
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
    path: '/signup/invite/:inviteId',
    name: 'SignUpInvite',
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
    component: ManagementContract,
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
    path: '/management/mgmt-link',
    name: 'ManagementMgmtLink',
    meta: { authorization: ['admin'] },
    component: ManagementMgmtLink,
  },
  {
    path: '/management/link-request',
    name: 'ManagementLinkRequest',
    meta: { authorization: ['admin'] },
    component: ManagementLinkRequest,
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
    path: '/mypage/subscription',
    name: 'MypageSubscription',
    meta: { authorization: ['admin'] },
    component: MypageSubscription,
  },
  {
    path: '/mypage/payments',
    name: 'MypagePayments',
    meta: { authorization: ['admin'] },
    component: MypagePayments,
  },
  {
    path: '/mypage/terms',
    name: 'MypageTerms',
    meta: { authorization: ['admin'] },
    component: MypageTerms,
  },
  {
    path: '/terms-agree',
    name: 'TermsAgree',
    component: TermsAgree,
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
  {
    path: '/management/notice',
    name: 'ManagementNotice',
    meta: { authorization: ['admin'] },
    component: ManagementNotice,
  },
  {
    path: '/management/notice/detail/:noticeType/:noticeSeq',
    name: 'NoticeDetail',
    meta: { authorization: ['admin'] },
    component: ManagementNoticeDetail,
  },
  {
    path: '/management/notice/add',
    name: 'NoticeAdd',
    meta: { authorization: ['admin'] },
    component: ManagementNoticeAdd,
  },
  {
    path: '/management/board-manage',
    name: 'ManagementBoardManage',
    meta: { authorization: ['admin'] },
    component: ManagementBoardManage,
  },
  {
    path: '/management/board/:boardSeq',
    name: 'BoardPost',
    meta: { authorization: ['admin'] },
    component: BoardPost,
  },
  {
    path: '/management/board/:boardSeq/post/:postSeq',
    name: 'BoardPostDetail',
    meta: { authorization: ['admin'] },
    component: BoardPostDetail,
  },
  {
    path: '/management/board/:boardSeq/add',
    name: 'BoardPostAdd',
    meta: { authorization: ['admin'] },
    component: BoardPostAdd,
  },
  {
    path: '/management/inquiry',
    name: 'ManagementInquiry',
    meta: { authorization: ['admin'] },
    component: ManagementInquiry,
  },
  {
    path: '/management/equipment',
    name: 'Equipment',
    meta: { authorization: ['admin'] },
    component: ManagementEquipment,
  },
  {
    path: '/management/equipment/:equipSeq',
    name: 'EquipmentDetail',
    meta: { authorization: ['admin'] },
    component: ManagementEquipmentDetail,
  },
  {
    path: '/management/equipment/add',
    name: 'EquipmentAdd',
    meta: { authorization: ['admin'] },
    component: ManagementEquipmentAdd,
  },

]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(function (to, from, next) {
  const impersonationToken = to.query.impersonation_token as string

  // BO 관리자의 점검자 앱 접속: impersonation_token이 있으면 기존 세션 초기화 후 SignIn으로
  if (impersonationToken) {
    store.commit('setLogout')
    if (to.path === '/signin') {
      next()
    } else {
      next({ path: '/signin', query: { impersonation_token: impersonationToken }, replace: true })
    }
    return
  }

  const { authorization } = to.meta

  const PUBLIC_PATHS = ['/signin', '/signup', '/findid', '/findpasswd', '/join', '/terms-agree']
  const isPublic = PUBLIC_PATHS.includes(to.path) || to.path.startsWith('/signup/invite/')

  if (store.state.token == '') {
    if (isPublic) {
      next()
    } else {
      next('/signin')
    }
    return
  }

  // 약관 미동의 상태이면 /terms-agree로 강제 이동 (공개 경로 제외)
  if (!store.state.termsAgreed && !isPublic) {
    next('/terms-agree')
    return
  }

  const level = store.getters['getLevel']

  if (to.path === '/signin' || to.path == '/') {
    const user = store.getters['getUser']
    if (user == undefined) {
      store.commit('setLogout')
      next('/signin')
    } else {
      next(`/management/dashboard`)
    }
  } else {
    const user = store.getters['getUser']
    const company = store.getters['getCompany']
    const memType: string = user?.memType || ''
    const headFlag: string = user?.headFlag || ''
    const salesFlag: string = user?.salesFlag || ''
    const routeName: string = String(to.name || '')

    // 3축(memType + compType + planType) 기준 접근 차단 — 숨김/잠금 라우트는 URL 직접 입력도 차단
    const ctx = { memType, headFlag, salesFlag, compType: company?.compType, planType: company?.planType }
    if (memType && !isRouteAllowed3(ctx, routeName)) {
      next(fallbackRoute(memType, routeName, headFlag, salesFlag))
      return
    }

    next()
  }
})

export default router
