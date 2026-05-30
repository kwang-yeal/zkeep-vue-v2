import request from '~/global/request'
import { util } from '~/global'

export default class Inspect {
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/report',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/report/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'PUT',
            url: '/api/report',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/report',
            data: item
        })

        return res
    }

    /**
     * 점검처리 요청
     * @param item 
     * @returns 
     */
    static async reqInspectTreat(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/inspect/treat/req',
            data: item
        })

        return res
    }

    /**
     * 점검일정 목록
     * @param params 
     * @returns 
     */
    static async find(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/inspect/schedule/list?${util.objectToQueryString(params)}`,
        })

        return res
    }

    /**
     * 결함목록
     * @param params 
     * @returns 
     */
    static async listDefect(params: any) {
        console.log(util.objectToQueryString(params));
        const res = await request({
            method: 'GET',
            url: `/api/v1/inspect/defect/list?${util.objectToQueryString(params)}`,
        })

        return res
    }

    static async deleteSchedule(insSeq: number) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/building/inspect/schedule/delete',
            data: { insSeq },
        })
        return res
    }

}
