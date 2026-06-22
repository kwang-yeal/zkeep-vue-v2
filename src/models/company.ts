import request from '~/global/request'

export default class Company {
    static readonly type = { work: 1, building: 2} as const 
    static readonly types = ['', '점검', '건물']
        
    
    static getType(value: number) {
        return this.types[value]
    }
    
    /**
     * 고객 등록
     * @param item 
     * @returns 
     */
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            // url: '/api/company',
            url: '/api/v1/company/customer/add',
            data: item
        })

        return res
    }

    /** [회원가입] 사업자번호 통합검색 — 고객사 자동입력 + 연결후보 건물 */
    static async bizSearch(bizNo: string) {
        return await request({ method: 'GET', url: '/api/v1/company/biz-search', params: { bizNo } }) as any
    }

    /** 관리주체(고객사) 조회/관리 계정 발급 */
    static async issueCustomerAccount(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/customer/account',
            data: item
        })
        return res
    }

    /**
     * CMS 이용기관정보 조회
     * @param params {cmsId: string, cmsType: string}
     * @returns 
     */
    static async getCmsInfo(params: any) {
        const res = await request({
            method: "GET",
            url: "/api/v1/company/cms/info",
            params: params,
        })
        return res;
    }

    /**
     * 고객정보 수정
     * @param item 
     * @returns 
     */
    static async update(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/customer/update',
            data: item
        })

        return res
    }

    /**
     * 사업자번호로 중복 체크
     * @param params 
     * @returns 
     */
    static async searchCompNo(params: any) {
        const res = await request({
            method: "GET",
            url: "/api/v1/company/check-duple",
            params: params,
        })
        return res;
    }

    /**
     * 업체별 한전 고객번호 목록
     * @param params 
     * @returns 
     */
    static async listCompKepco(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/v1/company/kepco/list',
            params: params
        });
        return res
    }

    /**
     * 미계약업체목록
     **/
    static async listUnContractCompany() {
        const res = await request({
            method: 'GET',
            url: '/api/v1/company/list/un-contract',
        });
        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/company/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/company/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/company/sum?${params}`
        })

        return res
    }


    

    

}
