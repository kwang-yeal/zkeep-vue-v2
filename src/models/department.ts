import request from '~/global/request'
import util from '~/global/util'

export default class Department {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/department',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/department/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/department',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/department',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/department/batch',
            data: item
        })

        return res
    }

    /**
     * 부서목록
     * 
     * @param params 
     * @returns 
     */
    static async find(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/dept/list?${util.objectToQueryString(params)}`,
        })
        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/department/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/department/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/department/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/department/sum?${params}`
        })

        return res
    }


    

}
