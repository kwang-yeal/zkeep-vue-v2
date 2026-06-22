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
  customer: ['ManagementCustomerTotal', 'ManagementCustomercompany', 'ManagementLinkRequest'],
  sales: ['ManagementCustomer', 'ManagementBillTarget', 'ManagementBilling', 'ManagementGiro', 'ManagementCms'],
  safety: ['ManagementMgmtLink', 'ManagementBuilding', 'ManagementInspect', 'ManagementInspectDefect'],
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

/* =====================================================================================
 * 3축 권한 레이어 (compType + planType + memType)  — 2026-06-17 추가
 * - 기존 memType 로직(위쪽) 위에 회사유형/구독플랜 차원을 덧씌운다. 기존 함수/메뉴 구조는 그대로 유지.
 * - 우선순위: ① memType 기본 노출 → ② compType(관리주체 숨김) → ③ planType(점검업체 잠금)
 *   compType='01' 점검업체 / '02' 관리주체(고객사). planType: FREE/MINI/BASIC/PRO/MAX.
 * ===================================================================================== */

export type MenuState = 'visible' | 'hidden' | 'locked'

export interface MenuCtx {
  memType: string
  headFlag?: string
  salesFlag?: string
  compType?: string   // 01 점검업체 / 02 관리주체
  planType?: string   // FREE/MINI/BASIC/PRO/MAX
}

const PLAN_ORDER: Record<string, number> = { FREE: 0, MINI: 1, BASIC: 2, PRO: 3, MAX: 4 }
const planRank = (p?: string) => PLAN_ORDER[(p || 'FREE').toUpperCase()] ?? 0

/**
 * 라우트별 최소 요구 플랜 (없으면 플랜 제한 없음)
 * - 계약/매출/지로/CMS = PRO 이상 / 게시판·공지·문의·장비 = MAX 이상
 */
export const ROUTE_MIN_PLAN: Record<string, 'PRO' | 'MAX'> = {
  ManagementCustomer: 'PRO',     // 계약관리
  ManagementBillTarget: 'PRO',   // 매출실행
  ManagementBilling: 'PRO',      // 매출현황
  ManagementGiro: 'PRO',         // 지로관리
  ManagementCms: 'PRO',          // CMS관리
  ManagementBoardManage: 'MAX',  // 게시판관리 (기존 MAX 배지 유지)
  Equipment: 'MAX',              // 장비관리 (기존 MAX 배지 유지)
  // 공지사항/문의관리는 기존대로 전 플랜 노출 — 잠금 미적용
}

/** 해당 라우트가 현재 플랜에서 잠금인지 */
export const isPlanLocked = (planType: string | undefined, name: string) => {
  const req = ROUTE_MIN_PLAN[name]
  if (!req) return false
  return planRank(planType) < planRank(req)
}

/** 잠금 배지 라벨(PRO/MAX) — 잠금 여부와 무관하게 라우트의 요구 플랜 표시용 */
export const planBadge = (name: string): 'PRO' | 'MAX' | null => ROUTE_MIN_PLAN[name] ?? null

/**
 * 관리주체(compType='02')에게 숨기는 라우트 (계약/매출/지로/CMS).
 * - 점검대상관리/안전관리/사업자관리/게시판은 유지(메뉴 구조 변경 아님, 노출만 제어).
 */
export const COMP02_HIDDEN_ROUTES: string[] = [
  'ManagementCustomer',         // 계약관리
  'ManagementBillTarget',       // 매출실행
  'ManagementBilling',          // 매출현황
  'ManagementGiro',             // 지로관리
  'ManagementCms',              // CMS관리
  'ManagementCustomercompany',  // 고객현황 — 관리주체는 고객이 없으므로 숨김
  'ManagementCompanylicene',    // 보유면허 관리 — 점검업체 자격이므로 관리주체 숨김
]

export const isHiddenByCompType = (compType: string | undefined, name: string) =>
  compType === '02' && COMP02_HIDDEN_ROUTES.includes(name)

/** 특정 회사유형 전용 라우트 (해당 compType에서만 노출) */
export const COMP_ONLY_ROUTES: Record<string, '01' | '02'> = {
  ManagementMgmtLink: '02',     // 내 건물 연결 — 관리주체 전용
  ManagementLinkRequest: '01',  // 연결 요청 — 점검업체 전용
}
export const isHiddenByCompOnly = (compType: string | undefined, name: string) =>
  COMP_ONLY_ROUTES[name] !== undefined && COMP_ONLY_ROUTES[name] !== compType

/**
 * 3축 메뉴 상태 판정: visible / hidden / locked
 * - hidden: 렌더링 안 함 (memType 미허용 또는 관리주체 숨김)
 * - locked: 표시하되 [PRO]/[MAX] 배지 + 클릭 시 업그레이드 안내 (점검업체 플랜 부족)
 */
export const resolveMenuState = (ctx: MenuCtx, name: string): MenuState => {
  // ① memType 기본 노출
  if (!isRouteAllowed(ctx.memType, name, ctx.headFlag, ctx.salesFlag)) return 'hidden'
  // ①-2 회사유형 전용 라우트 (관리주체 전용 / 점검업체 전용)
  if (isHiddenByCompOnly(ctx.compType, name)) return 'hidden'
  // ② 관리주체(02) 숨김 (계약/매출 계열)
  if (isHiddenByCompType(ctx.compType, name)) return 'hidden'
  // ③ 플랜 부족 → 잠금 (점검업체는 계약/매출 PRO, 게시판/장비 MAX. 관리주체는 ②에서 이미 숨김된 것 제외하고 게시판/장비만 해당)
  if (isPlanLocked(ctx.planType, name)) return 'locked'
  return 'visible'
}

/** 메뉴에 렌더링할지 (visible 또는 locked는 렌더, hidden만 제외) */
export const isMenuRendered = (ctx: MenuCtx, name: string) => resolveMenuState(ctx, name) !== 'hidden'
/** 잠금 상태인지 */
export const isMenuLocked = (ctx: MenuCtx, name: string) => resolveMenuState(ctx, name) === 'locked'
/** 완전 접근 가능(잠금/숨김 아님) */
export const isMenuUsable = (ctx: MenuCtx, name: string) => resolveMenuState(ctx, name) === 'visible'

/** 그룹 내 렌더 대상(visible+locked)이 하나라도 있는지 — 사이드 그룹 자체 숨김 판단 */
export const isGroupRendered = (ctx: MenuCtx, group: MenuGroup) =>
  GROUP_ROUTES[group].some(n => isMenuRendered(ctx, n))

/** 그룹의 렌더 대상이 모두 잠금이면 true — 그룹 전체를 단일 잠금 헤더로 표현(하위 미노출) */
export const isGroupLocked = (ctx: MenuCtx, group: MenuGroup) => {
  const rendered = GROUP_ROUTES[group].filter(n => isMenuRendered(ctx, n))
  return rendered.length > 0 && rendered.every(n => isMenuLocked(ctx, n))
}

/** 그룹 단일 잠금 시 표시할 배지(PRO/MAX) — 잠긴 항목의 요구 플랜 */
export const groupBadge = (ctx: MenuCtx, group: MenuGroup): 'PRO' | 'MAX' | null => {
  for (const n of GROUP_ROUTES[group]) {
    if (isMenuRendered(ctx, n) && isMenuLocked(ctx, n)) {
      const b = planBadge(n)
      if (b) return b
    }
  }
  return null
}

/** 라우터 가드용: 3축 기준 실제 접근 허용(잠금/숨김이면 차단). 상세/팝업 등 메뉴 외 라우트는 기존 isRouteAllowed에 위임 */
export const isRouteAllowed3 = (ctx: MenuCtx, name: string) => {
  const isMenuItem = Object.values(GROUP_ROUTES).some(routes => routes.includes(name))
  if (!isMenuItem) return isRouteAllowed(ctx.memType, name, ctx.headFlag, ctx.salesFlag)
  return resolveMenuState(ctx, name) === 'visible'
}

/* ── 점검대상관리 내부 탭 권한 (3단계에서 사용) ──────────────────────────────
 * 탭 표시/숨김/읽기전용/잠금 판정. billing_enabled OFF 또는 관리주체는 계약/계산서 탭 숨김.
 */
export type TabState = 'editable' | 'readonly' | 'hidden' | 'locked'

export interface TabCtx extends MenuCtx {
  billingEnabled?: string  // 01 사용 / 02 중지 (고객사)
}

/** 계약/계산서 계열 탭(name): contract, tax */
const BILLING_TABS = ['contract', 'tax']

/**
 * 점검대상관리 상세 탭 상태 판정.
 * 우선순위: ① 관리주체(02) → 계약/계산서 숨김 ② billing_enabled=02 → 계약/계산서 숨김
 *           ③ 점검업체 plan<PRO → 계약/계산서 잠금(읽기) ④ 그 외 수정 가능
 */
export const resolveTabState = (ctx: TabCtx, tab: string): TabState => {
  if (BILLING_TABS.includes(tab)) {
    if (ctx.compType === '02') return 'hidden'
    if (ctx.billingEnabled === '02') return 'hidden'
    if (isPlanLocked(ctx.planType, 'ManagementCustomer')) return 'locked' // PRO 미만(BASIC 등) → 탭 노출하되 잠금(업그레이드 안내)
    return 'editable'
  }
  // 고객정보: 관리주체는 읽기전용
  if (tab === 'customer' && ctx.compType === '02') return 'readonly'
  return 'editable'
}

