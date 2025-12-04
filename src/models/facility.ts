import request from '~/global/request'
import { util } from '~/global'

export default class Facility {
        
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/facility',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/facility/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/facility',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/facility',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/facility/batch',
            data: item
        })

        return res
    }

    /**
     * 건물별 설비목록 (설치된 것들만)
     * @param params 
     * @returns 
     */
    static async find(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/building/facility?${util.objectToQueryString(params)}`,
            params: params
        })
        return res
    }

    /**
     * 미설치 설비 포함 건물별 설비목록
     * 
     * @param params => bdSeq, 완속충전기일 때 cateSeq 3 필수
     * @returns 
     */
    static async listAllFcailcity(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/building/facility/list?${util.objectToQueryString(params)}`,
            params: params
        })
        return res
    }

    /**
     * 건물별 점검일정 목록
     * @param params 
     * @returns 
     */
    static async listInspect(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/building/inspect/schedule/list?${util.objectToQueryString(params)}`,
            params: params
        })
        return res
    }

    /**
     * 점검결과 조회
     * @param insSeq 
     * @returns 
     */
    static async selectInspect(insSeq: number) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/building/inspect/info?insSeq=${insSeq}`,
        })
        return res
    }

    

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/facility/count',
            params: params
        })
        
        return res.total
    }

    static async get(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/facility/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/facility/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/facility/sum?${params}`
        })

        return res
    }



     static async deleteByBuildingCategory(building ,category) {
        let item = {
          building ,category
        }
        
        const res = await request({
            method: 'DELETE',
            url: '/api/facility/bybuildingcategory',
            data: item
        })

        return res
    }
    


     static async deleteByBuilding(building) {
        let item = {
          building
        }
        
        const res = await request({
            method: 'DELETE',
            url: '/api/facility/bybuilding',
            data: item
        })

        return res
    }
    

}
