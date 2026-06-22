import request from '~/global/request'

/** 관리주체 ↔ 건물 ↔ 점검업체 연결 */
export default class MgmtLink {
    /** [관리주체] 연결 후보 건물 검색 (로그인 사업자번호 자동 스코핑) */
    static async candidates(params: any) {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/candidates', params }) as any
    }
    /** [관리주체] 내 사업장 보유 점검업체 목록 (드롭다운) */
    static async inspCompanies() {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/insp-companies' }) as any
    }
    /** [관리주체] 연결 요청 */
    static async requestLink(bdSeq: number) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/request', data: { bdSeq } }) as any
    }
    /** [관리주체] 연결 요청 일괄 */
    static async requestLinkBatch(bdSeqs: number[]) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/request-batch', data: { bdSeqs } }) as any
    }
    /** [관리주체] 내 연결 목록 */
    static async myLinks() {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/my' }) as any
    }
    /** [관리주체] 계약 상세 (읽기전용) */
    static async contractDetail(linkSeq: number) {
        return await request({ method: 'GET', url: `/api/v1/company/mgmt-link/contract-detail?linkSeq=${linkSeq}` }) as any
    }
    /** [관리주체] 거래명세서 데이터 (읽기전용) */
    static async statement(billSeq: number, linkSeq: number) {
        return await request({ method: 'GET', url: `/api/v1/company/mgmt-link/statement?billSeq=${billSeq}&linkSeq=${linkSeq}` }) as any
    }
    /** [점검업체] 들어온 연결 요청 목록 */
    static async requests() {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/requests' }) as any
    }
    /** [점검업체] 관리주체와 연결 안 된 내 건물 목록 (미연결 탭) */
    static async unlinked(params?: any) {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/unlinked', params }) as any
    }
    /** [점검업체] 내 건물 전체 + 연결상태 (전체 목록 탭) */
    static async allBuildings(params?: any) {
        return await request({ method: 'GET', url: '/api/v1/company/mgmt-link/all-buildings', params }) as any
    }
    /** [점검업체] 가입추천 초대 토큰 발급 (건물 1개) */
    static async createInvite(bdSeq: number) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/invite', data: { bdSeq } }) as any
    }
    /** [점검업체] 가입완료 관리주체에 건물연결 요청 (동의대기) */
    static async connect(bdSeq: number) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/connect', data: { bdSeq } }) as any
    }
    /** [관리주체] 들어온 연결 동의 */
    static async mgmtAgree(linkSeq: number) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/mgmt-agree', data: { linkSeq } }) as any
    }
    /** [관리주체] 연결 거절 */
    static async mgmtReject(linkSeq: number, rejectRsn: string) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/mgmt-reject', data: { linkSeq, rejectRsn } }) as any
    }
    /** [공개] 초대 토큰 조회 (가입폼 프리필) */
    static async inviteInfo(token: string) {
        return await request({ method: 'GET', url: `/api/v1/company/mgmt-link/invite/${token}` }) as any
    }
    /** [점검업체] 동의 */
    static async agree(linkSeq: number) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/agree', data: { linkSeq } }) as any
    }
    /** [점검업체] 거절 */
    static async reject(linkSeq: number, rejectRsn: string) {
        return await request({ method: 'POST', url: '/api/v1/company/mgmt-link/reject', data: { linkSeq, rejectRsn } }) as any
    }
}
