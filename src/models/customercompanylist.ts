import request from '~/global/request'
import util from '~/global/util'

export default class Customercompanylist {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/customercompanylist',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/customercompanylist/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/customercompanylist',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/customercompanylist',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/customercompanylist/batch',
            data: item
        })

        return res
    }
    /**
     * 고객관리 -> 고객현황 목록용 신규 api
     * @param params 
     * @returns 
     */
    static async listCustomer(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/customer/list?${util.objectToQueryString(params)}`,
        })
        return res
    }

    /**
     * 소유건물을 포함한 고객정보
     * @param params 
     * @returns 
     */
    static async selectCustomer(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/customer`,
            // params: new URLSearchParams(params.page).toString()
            params: params
        })
        console.log(res)
        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/customercompanylist/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/customercompanylist/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/customercompanylist/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/customercompanylist/sum?${params}`
        })

        return res
    }


}
