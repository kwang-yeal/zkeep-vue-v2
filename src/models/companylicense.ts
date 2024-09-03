import request from '~/global/request'
import util from '~/global/util'

export default class Companylicense {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/license/add',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/companylicense/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/license/update',
            data: item
        })

        return res
    }

    /**
     * 보유면허들 삭제
     * @param item 
     * @returns 
     */
    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/v1/company/license/delete',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/companylicense/batch',
            data: item
        })

        return res
    }

    static async find(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/license/list?${util.objectToQueryString(params)}`,
        })

        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/companylicense/count',
            params: params
        })
        
        return res.total
    }

    //사용안함 -> 삭제
    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/companylicense/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/companylicense/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/companylicense/sum?${params}`
        })

        return res
    }


}
