/**
 * 메뉴 접근/노출/권한 정책 모듈
 * - memType별로 라우트 접근 허용, 탭/사이드 메뉴 노출, 수정 권한을 중앙에서 관리합니다.
 * - 변경 포인트는 이 파일 하나입니다. 운영 중 규칙 변경 시 여기만 조정하면 라우터/탭/사이드 메뉴에 일관되게 반영됩니다.
 * 01: 일반, 02: 계약관리자, 03: 행정관리자, 04: 책임자(영업), 09: 대표관리자, 10: 대표계정
 */
export type MenuGroup = 'customer' | 'sales' | 'safety' | 'company'

/**
 * 그룹별 라우트 이름 목록
 * - 새로운 메뉴를 추가/변경할 때 여기의 해당 그룹 배열에 라우트 name을 등록하세요.
 */
export const GROUP_ROUTES: Record<MenuGroup, string[]> = {
  customer: ['ManagementCustomerTotal', 'ManagementCustomer', 'ManagementCustomercompany'],
  sales: ['ManagementBillTarget', 'ManagementBilling', 'ManagementGiro', 'ManagementCms'],
  safety: ['ManagementBuilding', 'ManagementInspect', 'ManagementInspectDefect'],
  company: ['ManagementCompanyinfo', 'ManagementCompanylicene', 'ManagementUser', 'ManagementDepartment'],
}

const inGroup = (group: MenuGroup, name: string) => GROUP_ROUTES[group].includes(name)

/**
 * 라우트 접근 허용 판단
 * - memType과 라우트 name으로 접근 허용 여부를 결정합니다.
 * - 기존 비즈니스 규칙을 그대로 반영합니다.
 */
export const isRouteAllowed = (m: string, name: string, headFlag?: string) => {
  if (headFlag === '01') {
    const allowedForHead = [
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
    return allowedForHead.includes(name)
  }
  if (m === '09' || m === '10') return true
  if (m === '01') {
    if (inGroup('customer', name)) return false
    if (inGroup('sales', name)) return name === 'ManagementBilling'
    if (name === 'ManagementCompanyinfo' || name === 'ManagementUser') return false
    return true
  }
  if (m === '02') {
    if (name === 'ManagementInspectDefect') return false
    return true
  }
  if (m === '03') {
    const allowed = [
      'ManagementCustomerTotal',
      'ManagementCustomer',
      'ManagementBillTarget',
      'ManagementBilling',
      'ManagementBuilding',
      'ManagementInspect',
      'ManagementInspectDefect',
      'ManagementCompanylicene',
      'ManagementUser',
      'ManagementDepartment',
    ]
    return allowed.includes(name)
  }
  if (m === '04') {
    if (inGroup('customer', name)) return name === 'ManagementCustomerTotal'
    if (inGroup('sales', name)) return name === 'ManagementBilling'
    if (name === 'ManagementCompanyinfo') return false
    return true
  }
  return true
}

/**
 * 접근 불가 시 이동 경로
 * - 허용되지 않은 라우트 접근 시, memType에 따라 적절한 대체 경로를 반환합니다.
 */
export const fallbackRoute = (m: string, name: string, headFlag?: string) => {
  if (headFlag === '01') {
    if (inGroup('customer', name)) return '/management/customer-total'
    if (inGroup('sales', name)) return '/management/billing'
    if (inGroup('safety', name)) return '/management/building'
    if (inGroup('company', name)) return '/management/user'
    return '/management/customer-total'
  }
  if (m === '01') {
    if (inGroup('customer', name)) return '/management/dashboard'
    if (inGroup('sales', name)) return '/management/billing'
    if (name === 'ManagementCompanyinfo' || name === 'ManagementUser') return '/management/companylicense'
    return '/management/dashboard'
  }
  if (m === '03') {
    if (inGroup('customer', name)) return '/management/customer-total'
    if (inGroup('sales', name)) return '/management/billing'
    if (inGroup('safety', name)) return '/management/building'
    if (name === 'ManagementCompanyinfo') return '/management/companylicense'
    return '/management/customer-total'
  }
  if (m === '02') {
    if (name === 'ManagementInspectDefect') return '/management/inspect'
    return '/management/dashboard'
  }
  if (m === '04') {
    if (inGroup('customer', name)) return '/management/customer-total'
    if (inGroup('sales', name)) return '/management/billing'
    if (name === 'ManagementCompanyinfo') return '/management/companylicense'
    return '/management/dashboard'
  }
  return '/management/dashboard'
}

/**
 * 그룹 내 메뉴 노출 판단
 * - 탭/사이드 메뉴에서 개별 메뉴 노출 여부를 결정합니다.
 * - 현재는 접근 허용 여부와 동일하게 동작합니다.
 */
export const visibleInGroup = (m: string, group: MenuGroup, name: string, headFlag?: string) => {
  return isRouteAllowed(m, name, headFlag)
}

/**
 * 그룹에 노출 가능한 메뉴가 하나라도 있는지 판단
 * - 사이드 메뉴 그룹 자체를 숨길지 결정할 때 사용합니다.
 */
export const hasVisibleRoutes = (m: string, group: MenuGroup, headFlag?: string) => {
  return GROUP_ROUTES[group].some(n => visibleInGroup(m, group, n, headFlag))
}

/**
 * 그룹 기본 이동 라우트
 * - 사이드 메뉴 그룹 클릭 시 이동할 기본 라우트를 memType별로 결정합니다.
 */
export const defaultRouteForGroup = (m: string, group: MenuGroup, headFlag?: string) => {
  if (headFlag === '01') {
    if (group === 'sales') return { name: 'ManagementBilling' }
    if (group === 'customer') return { name: 'ManagementCustomerTotal' }
    if (group === 'safety') return { name: 'ManagementBuilding' }
    if (group === 'company') return { name: 'ManagementUser' }
    return { name: 'ManagementCustomerTotal' }
  }
  if (group === 'sales') {
    return m === '01' || m === '04' ? { name: 'ManagementBilling' } : { name: 'ManagementBillTarget' }
  }
  if (group === 'customer') {
    return m === '04' ? { name: 'ManagementCustomerTotal' } : { name: 'ManagementCustomer' }
  }
  if (group === 'safety') {
    return { name: 'ManagementBuilding' }
  }
  if (group === 'company') {
    return m === '03' ? { name: 'ManagementCompanylicene' } : { name: 'ManagementCompanyinfo' }
  }
  return { name: 'ManagementDashboard' }
}

/**
 * 수정 권한 오버라이드 저장소
 * - memType별로 수정이 금지된 라우트 name 목록을 등록합니다.
 * - 조회 권한과는 별개로, 수정 권한만 제한하려는 경우에 사용합니다.
 */
export const EDIT_DENY_BY_MEMTYPE: Record<string, string[]> = {}
EDIT_DENY_BY_MEMTYPE['03'] = ['ManagementCustomer', 'ManagementBillTarget', 'ManagementBilling', 'ManagementInspectDefect']
EDIT_DENY_BY_MEMTYPE['01'] = [
  'ManagementDashboard',
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementGiro',
  'ManagementCms',
  'ManagementInspect',
  'ManagementInspectDefect',
  'ManagementCompanyinfo',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
]
EDIT_DENY_BY_MEMTYPE['04'] = [
  'ManagementDashboard',
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementGiro',
  'ManagementCms',
  'ManagementInspect',
  'ManagementInspectDefect',
  'ManagementCompanyinfo',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
]
EDIT_DENY_BY_MEMTYPE['02'] = [
  'ManagementInspect',
  'ManagementCompanylicene',
  'ManagementUser',
  'ManagementDepartment',
]
export const EDIT_DENY_BY_HEADFLAG: Record<string, string[]> = {}
EDIT_DENY_BY_HEADFLAG['01'] = [
  'ManagementCustomerTotal',
  'ManagementCustomer',
  'ManagementCustomercompany',
  'ManagementBillTarget',
  'ManagementBilling',
  'ManagementInspectDefect',
  'ManagementUser',
  'ManagementDepartment',
]

const isEditDenied = (m: string, name: string, headFlag?: string) => {
  const listMem = EDIT_DENY_BY_MEMTYPE[m] || []
  const listHead = headFlag ? EDIT_DENY_BY_HEADFLAG[headFlag] || [] : []
  return listMem.includes(name) || listHead.includes(name)
}

/**
 * 조회 권한 판단
 * - 버튼 노출과는 무관하게, 화면 접근/노출 허용 여부를 판단합니다.
 */
export const canView = (m: string, name: string, headFlag?: string) => {
  return isRouteAllowed(m, name, headFlag)
}

/**
 * 수정 권한 판단
 * - 조회 권한을 만족하면서 수정 금지 오버라이드에 포함되지 않아야 합니다.
 */
export const canEdit = (m: string, name: string, headFlag?: string) => {
  return canView(m, name, headFlag) && !isEditDenied(m, name, headFlag)
}

/**
 * 작성/수정/삭제/저장 버튼 노출 여부
 * - UI 단계에서 이 값을 기준으로 작성 관련 컨트롤을 숨김/표시합니다.
 */
export const canShowWriteControls = (m: string, name: string, headFlag?: string) => {
  return canEdit(m, name, headFlag)
}

/**
 * 수정 권한 오버라이드 일괄 설정
 * - 운영에서 memType별로 특정 메뉴의 수정 권한을 빠르게 제한할 때 사용합니다.
 *
 * 사용 예시)
 * setEditDenyOverrides({
 *   '04': ['ManagementCustomer', 'ManagementGiro'],
 *   '02': ['ManagementInspect']
 * })
 */
export const setEditDenyOverrides = (overrides: Record<string, string[]>) => {
  Object.keys(overrides).forEach(k => {
    EDIT_DENY_BY_MEMTYPE[k] = overrides[k]
  })
}
