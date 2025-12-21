import request from '~/global/request'
import util from '~/global/util'

export default class Billinglist {
    static readonly status = { wait: 1, complete: 2} as const 
    static readonly statuss = ['', '입금대기', '입금완료']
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
            url: '/api/billinglist',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/billinglist/batch',
            data: item
        })

        return res
    }

    static async update(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/bill/update',
            data: item
        })

        return res
    }

    static async remove(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/billinglist',
            data: item
        })

        return res
    }

    static async removebatch(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/billinglist/batch',
            data: item
        })

        return res
    }

    /**
     * 매출 목록
     * @param params 
     * @returns 
     */
    static async find(params: any) {
        console.log(params)
        console.log(util.objectToQueryString(params))
        const res = await request({
            method: 'GET',
            url: `/api/v1/bill/list?${util.objectToQueryString(params)}`,
        })

        // if (res.items == null) {
        //     res.items = []
        // }
        return res
    }

    
    /**
     * 세금계산서 발행 대상 목록
     * @param params 
     * @returns 
     */
    static async listTaxTarget(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/bill/tax/target/list?${util.objectToQueryString(params)}`,
        })
        return res
    }

    /**
     * 세금계산서 발행
     * @param item 
     * @returns 
     */
    static async insertTaxBill(item: any) {
        console.log(item)
        const res = await request({
            method: 'POST',
            url: '/api/v1/tax/issue/add',
            data: item
        })

        return res
    }

    static async reqWithdraw(item: any) {
        console.log(item)
        const res = await request({
            method: 'POST',
            url: '/api/v1/bill/cms/withdraw',
            data: item
        });
        return res
    }

}
