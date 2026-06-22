import request from '~/global/request'
import util from '~/global/util'

export default class Department {
        
    
    /**
     * 조직 등록
     * @param item 
     * @returns 
     */
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/dept/add',
            data: item
        })

        return res
    }

    /**
     * 조직 정보 수정
     * @param item 
     * @returns 
     */
    static async update(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/dept/update',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/dept/delete',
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
     * 부서 및 회원목록
     * 
     * @param params 
     * @returns 
     */
    static async find(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/dept/member/list?${util.objectToQueryString(params)}`,
        })
        return res
    }

    /**
     * 조직 목록 (검색조건용)
     * @param params 
     * @returns 
     */
    static async list(params?: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/dept/list`,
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
