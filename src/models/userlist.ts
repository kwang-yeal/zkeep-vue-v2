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

    static async list(params: any) {
        console.log(util.objectToQueryString(params))
        const res = await request({
            method: 'GET',
            url: `/api/v1/member/list?${util.objectToQueryString(params)}`,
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

    static async memSummary() {
        const res = await request({
            method: 'GET',
            url: `/api/v1/member/summary`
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
