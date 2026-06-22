import request from '~/global/request'
import util from '~/global/util'

export default class Building {
        
    
    /**
     * 건물 추가 -> item에서 불필요한 필드 제거 후 submit
     * @param item 
     * @returns 
     */
    static async insert(item: any) {
        delete item['visible']
        delete item['check']
        delete item['checkpost']
        delete item['items']
        const res = await request({
            method: 'POST',
            // url: '/api/building',
            url: '/api/v1/company/building/add',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/building/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        delete item['visible']
        delete item['check']
        delete item['checkpost']
        delete item['items']
        const res = await request({
            method: 'POST',
            // url: '/api/building',
            url: '/api/v1/company/building/update',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/building',
            data: item
        })

        return res
    }

    static async saveKepcoBuildingMatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/building/kepco/match',
            data: item
        })

        return res
    }

    /** 안전관리 사용여부(service_status) 변경 (01 사용 / 02 중지) */
    static async updateServiceStatus(bdSeq: number, serviceStatus: string) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/building/service-status',
            data: { bdSeq, serviceStatus }
        })
        return res
    }

    /**
     * 건물 목록
     * @param params compSeq
     * @returns 
     */
    static async find(params: any) {
        const res = await request({
            method: 'GET',
            // url: '/api/building',
            url: `/api/v1/company/building/list?${util.objectToQueryString(params)}`,
        })

        // if (res.items == null) {
        //     res.items = []
        // }
        return res
    }

    /**
     * 완속충전기 목록
     * @param params 
     * @returns 
     */
    static async listSlowCharger(params: any) {
        const res = await request({
            method: 'GET',
            // url: '/api/building',
            url: `/api/v1/company/charger/list?${util.objectToQueryString(params)}`,
        })

        // if (res.items == null) {
        //     res.items = []
        // }
        return res
    }

    /**
     * 건물담당자 교체
     * @param item 
     * @returns 
     */
    static async updateBdMem(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/building/member/update',
            data: item
        })

        return res
    }


    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/building/count',
            params: params
        })
        
        return res.total
    }

    static async get(bdSeq: number) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/building/info/?bdSeq=${bdSeq}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/building/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/building/sum?${params}`
        })

        return res
    }


    

}
