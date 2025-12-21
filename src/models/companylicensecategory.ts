import request from '~/global/request'

export default class Companylicensecategory {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/companylicensecategory',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/companylicensecategory/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/companylicensecategory',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/companylicensecategory',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/companylicensecategory/batch',
            data: item
        })

        return res
    }

    /**
     * 면허 종류 목록
     * @returns 
     */
    static async find() {
        const res = await request({
            method: 'GET',
            url: '/api/v1/company/license/category',
        })
        return res
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/companylicensecategory/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/companylicensecategory/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/companylicensecategory/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/companylicensecategory/sum?${params}`
        })

        return res
    }


}
