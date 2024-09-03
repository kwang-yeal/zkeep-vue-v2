import axios from 'axios'
import request from '~/global/request'
import util from '~/global/util'

export default class Extra {
    static async print(params: any) {
        const ids = params.join(',')

        console.log("ids", ids)
        const res = await request({
            method: 'GET',
            url: `/api/billing/print/${ids}`
        })

        return res
    }

    static async externalUpload(params: any) {
        const url = params.url

        console.log(params.files[0].raw)
        const formData = new FormData()
        formData.append("attach", params.files[0].raw)

        const res = await request({
            method: 'POST',
            url,
            data: formData,
        })
        console.log(res)
        return res
    }

    //구버전 기본정보관리 > 외부 데이터 연동 api. 사용 안함
    static async external(type: number, params: any) {
        const filenames = params.join(',')

        const res = await request({
            method: 'GET',
            url: `/api/external?type=${type}&filenames=${filenames}`
        })

        return res
    }

    static async externaluser(filename: string) {
        const res = await request({
            method: 'GET',
            url: `/api/external/user/${filename}`
        })

        return res
    }

    static async externalall(category: number, filename: string) {
        const res = await request({
            method: 'GET',
            url: `/api/external/all/${category}?filename=${filename}`
        })

        return res
    }
    
    /**
     * e지로 수금처리
     * @param filename 
     * @returns 
     */
    static async externalgiro(params: any) {
        if(params.length == 0) {
            util.alert("파일을 선택해주세요.");
            return
        }
        const formData = new FormData()
        for(let i = 0; i < params.length; i++) {
            formData.append("giroList", params[i].raw)
        }
        const res = await request({
            method: 'POST',
            url: "/api/v1/bill/giro/upload",
            // params: formData,
            data: formData,
        })
        // console.log(res)
        return res
    }

    static async company(filename: string) {
        const res = await request({
            method: 'GET',
            url: `/api/company/upload/${filename}`
        })

        return res
    }

    static async user(filename: string) {
        const res = await request({
            method: 'GET',
            url: `/api/user/upload/${filename}`
        })

        return res
    }

    static async customer(filename: string) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/upload/${filename}`
        })

        return res
    }
    
    /**
     * 직원 검색
     * @param params
     * @returns 
     */
    static async usersearch(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/member/list?${util.objectToQueryString(params)}`,
        })

        return res
    }
    
    /**
     * 매출실행 처리
     * @param billList 
     * @returns 
     */
    static async createBill(billList: object) {
        // console.log(billList)
        const res = await request({
            method: "POST",
            url: "/api/v1/bill/add",
            data: billList
        })
        // console.log("@@ response of createBill::")
        // console.log(res)
        return res
    }

    static async companyupload(filename: string) {
        let data = {
            filename: filename
        }

        const res = await request({
            method: 'POST',
            url: '/api/company/upload',
            data: data
        })

        return res
    }

    static async customerstatus(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/status/${id}`
        })

        return res
    }

    static async maxnumber(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/maxnumber/${id}`
        })

        return res
    }

    /**
     * 수금 추가
     * @param params 
     * @returns 
     */
    static async addBillPay(params: any) {
        const res = await request({
            method: "POST", 
            url: "/api/v1/bill/pay/add",
            data: params
        });
        return res
    }

    /**
     * 수금 내역 삭제
     * @param params : billSeq, paySeq arr
     * @returns 
     */
    static async deleteBillPay(params: any) {
        const res = await request({
            method: "POST", 
            url: "/api/v1/bill/pay/delete",
            data: params
        });
        return res
    }

    static async depositdelete(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/billinghistory/depositdelete',
            data: item
        })

        return res
    }

    static async score(id: number) {
        const item = {
            id: id
        }
        const res = await request({
            method: 'POST',
            url: `/api/building/score`,
            data: item
        })

        return res
    }

    static async dataitemProcess(item: any) {
        const res = await request({
            method: 'POST',
            url: `/api/dataitem/process`,
            data: item
        })

        return res
    }

    static async dashboard() {
        const res = await request({
            method: 'GET',
            url: "/api/v1/company/summary"
        })

        return res
    }


}
