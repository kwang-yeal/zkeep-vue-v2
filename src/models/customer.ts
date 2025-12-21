import { bg } from 'element-plus/es/locale'
import request from '~/global/request'
import util from '~/global/util'

export default class Customer {
    static readonly type = { direct: 1, outsourcing: 2} as const 
    static readonly types = ['', '직영', '위탁관리']
        
    
    static getType(value: number) {
        return this.types[value]
    }
    
    /**
     * 단건 계약 추가
     * @param item 
     * @returns 
     */
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            // url: '/api/customer',
            url: "/api/v1/company/contract/add",
            data: item
        })

        return res
    }

    /**
     * 일괄 청구 그룹 생성
     * @param param 
     * @returns 
     */
    static async addBillGroup(param: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/bill/group/save',
            data: param,
        });
        return res;
    }


    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/customer/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'POST',
            // url: '/api/customer',
            url: "/api/v1/company/contract/update",
            data: item
        })

        return res
    }

    /**
     * 계약 상세정보
     * @param cntrSeq 
     * @returns 
     */
    static async selectContract(cntrSeq: number, bdSeq?:number) {
        const res = await request({
            method: 'GET',
            url: "/api/v1/company/contract/detail?" + (util.isEmpty(cntrSeq) ? "bdSeq=" + bdSeq : "cntrSeq=" + cntrSeq),
        })

        return res
    }

    /**
     * 고객번호로 계약건 조회. 중복확인용
     * @param compCntrNo 
     * @returns 
     */
    static async selectContractByCompCntrNo(compCntrNo: string) {
        const res = await request({
            method: 'GET',
            url: "/api/v1/company/contract/comp-cntr-no?compCntrNo=" + compCntrNo,
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/customer/batch',
            data: item
        })

        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/customer/count',
            params: params
        })
        
        return res.total
    }

    static async getMyCompany() {
        const res = await request({
            method: 'GET',
            url: "/api/v1/company"
        })

        return res
    }

    //계약관리 목록
    static async getContractList(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/contract/list?${util.objectToQueryString(params)}`
        })
        console.log("@@계약목록::")
        console.log(res)
        return res;
    }
    static async listContractAndBuilding(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/contract-building/list?${util.objectToQueryString(params)}`
        })
        console.log("@@계약목록::")
        console.log(res)
        return res;
    }
    /**
     * 코드목록
     * @param codeType 
     * @returns 
     */
    static async listCode(codeType:string) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/config/code/list?codeType=${codeType}`
        })
        return res;
    }
    /**
     * 
     * @param bgSeq 
     * @returns 
     */
    static async getBillGroup(bgSeq: number) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/bill/group`,
            params: {bgSeq}
        })
        console.log("@@일괄청구의 계약목록::")
        console.log(res)
        return res;
    }
    /**
     * 매출실행 대상 목록
     * @param params 
     * @returns 
     */
    static async getBillTargetList(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/bill/target/list?${util.objectToQueryString(params)}`
        })
        console.log("@@매출실행대상목록::")
        console.log(res)
        return res;
    }

    static async init() {
        let res = await request({
            method: 'GET',
            // url: `/api/customer/initdata`
            url: '/api/v1/company/contract/summary'
        });
        console.log(res)
        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/sum?${params}`
        })

        return res
    }


     static async deleteByCompanyBuilding(company ,building) {
        let item = {
          company ,building
        }
        
        const res = await request({
            method: 'DELETE',
            url: '/api/customer/bycompanybuilding',
            data: item
        })

        return res
    }
    


     static async deleteByCompany(company) {
        let item = {
          company
        }
        
        const res = await request({
            method: 'DELETE',
            url: '/api/customer/bycompany',
            data: item
        })

        return res
    }
    

}
