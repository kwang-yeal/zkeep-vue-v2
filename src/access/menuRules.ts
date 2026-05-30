/**
 * 메뉴 접근/노출/권한 정책 모듈
 * - memType별로 라우트 접근 허용, 탭/사이드 메뉴 노출, 수정 권한을 중앙에서 관리합니다.
 * - 변경 포인트는 이 파일 하나입니다. 운영 중 규칙 변경 시 여기만 조정하면 라우터/탭/사이드 메뉴에 일관되게 반영됩니다.
 * 01: 일반, 02: 계약관리자, 03: 행정관리자, 04: 사업관리자, 09: 대표관리자, 10: 대표계정
 */
export type MenuGroup = 'customer' | 'sales' | 'safety' | 'company' | 'board' | 'adminOnly'

/**
 * 그룹별 라우트 이름 목록
 * - 새로운 메뉴를 추가/변경할 때 여기의 해당 그룹 배열에 라우트 name을 등록하세요.
 */
export const GROUP_ROUTES: Record<MenuGroup, string[]> = {
  customer: ['ManagementCustomerTotal', 'ManagementCustomer', 'ManagementCustomercompany'],
  sales: ['ManagementBillTarget', 'ManagementBilling', 'ManagementGiro', 'ManagementCms'],
  safety: ['ManagementBuilding', 'ManagementInspect', 'ManagementInspectDefect'],
  company: ['ManagementCompanyinfo', 'ManagementCompanylicene', 'ManagementUser', 'ManagementDepartment'],
  board: ['ManagementNotice', 'ManagementBoardManage', 'ManagementInquiry', 'Equipment'],
  adminOnly: ['MypageSubscription', 'MypagePayments'],
}

const ALL_ROUTE_NAMES: string[] = (() => {
  const set = new Set<string>()
  Object.values(GROUP_ROUTES).forEach(arr => arr.forEach(n => set.add(n)))
  set.add('ManagementDashboard')
  return Array.from(set)
})()

const VIEW_BY_MEMTYPE: Record<string, string[]> = {}
VIEW_BY_MEMTYPE['09'] = ALL_ROUTE_NAMES
VIEW_BY_MEMTYPE['10'] = ALL_ROUTE_NAMES
VIEW_BY_MEMTYPE['01'] = [
  'ManagementBilling',
  'ManagementInspect',
  'ManagementInspectDefect',
  'ManagementCompanylicene',
  'ManagementDepartment',
  'ManagementBuilding',
  'ManagementNotice',
  'ManagementInquiry',
  'Equipment',
]
VIEW_BY_MEMTYPE['02'] = [
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementGiro',
  'ManagementBuilding',
  'ManagementCompanyinfo',
  'ManagementInspect',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
  'ManagementCms',
  'ManagementNotice',
  'ManagementInquiry',
  'Equipment',
]
VIEW_BY_MEMTYPE['03'] = [
  'ManagementCustomerTotal',
  'ManagementCustomercompany',
  'ManagementBuilding',
  'ManagementInspect',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
  'ManagementCustomer',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementInspectDefect',
  'ManagementNotice',
  'ManagementInquiry',
  'Equipment',
]
VIEW_BY_MEMTYPE['04'] = [
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementInspectDefect',
  'ManagementUser',
  'ManagementDepartment',
  'ManagementBuilding',
  'ManagementInspect',
  'ManagementNotice',
  'ManagementInquiry',
  'Equipment',
]

const EDIT_BY_MEMTYPE: Record<string, string[]> = {}
EDIT_BY_MEMTYPE['09'] = ALL_ROUTE_NAMES
EDIT_BY_MEMTYPE['10'] = ALL_ROUTE_NAMES
EDIT_BY_MEMTYPE['01'] = ['ManagementBuilding']
EDIT_BY_MEMTYPE['02'] = [
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementGiro',
  'ManagementBuilding',
  'ManagementCompanyinfo',
  'ManagementCms',
]
EDIT_BY_MEMTYPE['03'] = [
  'ManagementCustomerTotal',
  'ManagementCustomercompany',
  'ManagementBuilding',
  'ManagementInspect',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
]
EDIT_BY_MEMTYPE['04'] = ['ManagementBuilding', 'ManagementInspect']

const VIEW_BY_HEADFLAG: Record<string, string[]> = {}
VIEW_BY_HEADFLAG['01'] = [
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementInspectDefect',
  'ManagementUser',
  'ManagementDepartment',
  'ManagementBuilding',
  'ManagementInspect',
]

const EDIT_BY_HEADFLAG: Record<string, string[]> = {}
EDIT_BY_HEADFLAG['01'] = ['ManagementBuilding', 'ManagementInspect']

const inGroup = (group: MenuGroup, name: string) => GROUP_ROUTES[group].includes(name)

/**
 * 내부 메뉴 권한 체크 (엄격 모드)
 * - 메뉴 목록에 노출 여부를 결정할 때 사용
 */
const checkMenuPermission = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  if (name === 'ManagementDashboard') return true
  const allowedByHead = headFlag ? (VIEW_BY_HEADFLAG[headFlag] || []).includes(name) : false
  if (allowedByHead) return true

  // 일반 회원이면서 영업 권한이 있는 경우 고객종합관리 접근 허용 (읽기전용)
  if (m === '01' && headFlag !== '01' && salesFlag === '01' && name === 'ManagementCustomerTotal') {
    return true
  }

  if (m === '09' || m === '10') return true
  const allowedByMem = (VIEW_BY_MEMTYPE[m] || []).includes(name)
  return allowedByMem
}

/**
 * 라우트 접근 허용 판단
 * - memType과 라우트 name으로 접근 허용 여부를 결정합니다.
 * - 기존 비즈니스 규칙을 그대로 반영합니다.
 * - [변경] 메뉴에 정의되지 않은 상세 페이지나 팝업 등은 권한 체크를 느슨하게 처리하여(무조건 허용)
 *   버튼 노출 여부로만 제어되도록 함.
 */
export const isRouteAllowed = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  // 1. 대시보드는 언제나 허용
  if (name === 'ManagementDashboard') return true

  // 2. 메뉴 그룹에 포함된 라우트인지 확인
  const isMenuItem = Object.values(GROUP_ROUTES).some(groupRoutes => groupRoutes.includes(name))

  if (isMenuItem) {
    // 메뉴 아이템이라면 엄격한 권한 체크 적용
    return checkMenuPermission(m, name, headFlag, salesFlag)
  }

  // 3. 메뉴에 없는 상세 페이지/보고서 등은 접근 허용 (버튼 노출 제어에 의존)
  return true
}

/**
 * 접근 불가 시 이동 경로
 * - 허용되지 않은 라우트 접근 시, memType에 따라 적절한 대체 경로를 반환합니다.
 */
export const fallbackRoute = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  // 우선 대쉬보드가 접근 가능한지 확인
  if (isRouteAllowed(m, 'ManagementDashboard', headFlag, salesFlag)) {
    return '/management/dashboard'
  }
  // 각 그룹별 첫 번째 접근 가능한 라우트로 이동 시도
  const groups: MenuGroup[] = ['customer', 'sales', 'safety', 'company']
  for (const g of groups) {
    if (hasVisibleRoutes(m, g, headFlag, salesFlag)) {
      const def = defaultRouteForGroup(m, g, headFlag, salesFlag)
      // 라우트 이름을 경로로 변환하는 간단한 매핑 필요하나,
      // 현재 프로젝트 구조상 이름->경로 매핑 테이블이 없으므로
      // 주요 진입점만 하드코딩으로 대응하거나, 일단 대쉬보드로 보냄
      // 여기서는 안전하게 기존 하드코딩 패턴을 단순화하여 반환
      if (g === 'customer') return '/management/customer-total'
      if (g === 'sales') return '/management/billing'
      if (g === 'safety') return '/management/building'
      if (g === 'company') return '/management/user'
    }
  }
  return '/management/dashboard'
}

/**
 * 그룹 내 메뉴 노출 판단
 * - 탭/사이드 메뉴에서 개별 메뉴 노출 여부를 결정합니다.
 * - 메뉴 노출은 엄격한 권한 체크를 따릅니다.
 */
export const visibleInGroup = (m: string, group: MenuGroup, name: string, headFlag?: string, salesFlag?: string) => {
  return checkMenuPermission(m, name, headFlag, salesFlag)
}

/**
 * 그룹에 노출 가능한 메뉴가 하나라도 있는지 판단
 * - 사이드 메뉴 그룹 자체를 숨길지 결정할 때 사용합니다.
 */
export const hasVisibleRoutes = (m: string, group: MenuGroup, headFlag?: string, salesFlag?: string) => {
  return GROUP_ROUTES[group].some(n => visibleInGroup(m, group, n, headFlag, salesFlag))
}

/**
 * 그룹 기본 이동 라우트
 * - 사이드 메뉴 그룹 클릭 시 이동할 기본 라우트를 memType별로 결정합니다.
 */
export const defaultRouteForGroup = (m: string, group: MenuGroup, headFlag?: string, salesFlag?: string) => {
  const routes = GROUP_ROUTES[group]
  for (const n of routes) {
    if (isRouteAllowed(m, n, headFlag, salesFlag)) {
      return { name: n }
    }
  }
  return { name: 'ManagementDashboard' }
}

/**
 * 조회 권한 판단
 * - 버튼 노출과는 무관하게, 화면 접근/노출 허용 여부를 판단합니다.
 */
export const canView = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  return isRouteAllowed(m, name, headFlag, salesFlag)
}

/**
 * 수정 권한 판단
 * - 조회 권한을 만족하면서 수정 금지 오버라이드에 포함되지 않아야 합니다.
 */
export const canEdit = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  if (!canView(m, name, headFlag, salesFlag)) return false
  if (m === '09' || m === '10') return true
  const editableByMem = (EDIT_BY_MEMTYPE[m] || []).includes(name)
  const editableByHead = headFlag ? (EDIT_BY_HEADFLAG[headFlag] || []).includes(name) : false
  return editableByMem || editableByHead
}

/**
 * 작성/수정/삭제/저장 버튼 노출 여부
 * - UI 단계에서 이 값을 기준으로 작성 관련 컨트롤을 숨김/표시합니다.
 */
export const canShowWriteControls = (m: string, name: string, headFlag?: string, salesFlag?: string) => {
  return canEdit(m, name, headFlag, salesFlag)
}

