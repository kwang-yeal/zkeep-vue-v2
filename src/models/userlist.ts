import request from '~/global/request'
import util from '~/global/util'

export default class Userlist {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/userlist',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/userlist/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/userlist',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/userlist',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/userlist/batch',
            data: item
        })

        return res
    }

    /**
     * 직원 목록
     * @param params 
     * @returns 
     */
    static async list(params: any) {
        console.log(util.objectToQueryString(params))
        const res = await request({
            method: 'GET',
            // url: `/api/v1/member/list?${util.objectToQueryString(params)}`,
            url: `/api/v1/company/tf/member/list?${util.objectToQueryString(params)}`,
        })
        
        return res
    }

    /**
     * 외부소속직원 목록(완속충전기용)
     * @param params 
     * @returns 
     */
    static async listTfMember(params: any) {
        // console.log(util.objectToQueryString(params))
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/tf/member/list?${util.objectToQueryString(params)}`,
        })
        
        return res
    }

    /**
     * 직원별 담당 건물목록 -> 01: 점검자(선임자)
     * @param params 
     * @returns 
     */
    static async listBuilding(params: any) {
        params.roleType = '01'; //점검자로 설정된 건물들만
        console.log(util.objectToQueryString(params))
        const res = await request({
            method: 'GET',
            url: `/api/v1/member/building/list?${util.objectToQueryString(params)}`,
        })
        
        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/userlist/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/userlist/${id}`
        })

        return res
    }

    static async memSummary(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/member/summary?${util.objectToQueryString(params)}`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/userlist/sum?${params}`
        })

        return res
    }


}
