import request from '~/global/request'
import util from '~/global/util'

export default class Billing {
    static readonly status = { wait: 1, part: 2, complete: 3} as const 
    static readonly statuss = ['', '입금대기', '부분입금', '입금완료']
    static readonly giro = { wait: 1, complete: 2} as const 
    static readonly giros = ['', '미발행', '발행']
        
    
    static getStatus(value: number) {
        return this.statuss[value]
    }
    
    static getGiro(value: number) {
        return this.giros[value]
    }
    
    
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/billing',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/billing/batch',
            data: item
        })

        return res
    }

    /**
     * 적요, 비고 수정
     * @param item 
     * @returns 
     */
    static async updateSummary(item: any) {
        console.log(item)
        const res = await request({
            method: 'POST',
            url: '/api/v1/bill/summary/update',
            data: item
        })

        return res
    }

    /**
     * 미수 매출 삭제
     * @param seqs 
     * @returns 
     */
    static async remove(seqs: string) {
        const res = await request({
            method: 'GET',
            url: '/api/v1/bill/delete/' + seqs,
        })

        return res
    }

    /**
     * 과수금내역
     * @param params 
     * @returns 
     */
    static async listOverpay(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/bill/overpay/list?${util.objectToQueryString(params)}`,
        })
        return res
    }

}
