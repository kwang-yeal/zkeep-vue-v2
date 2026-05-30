import request from '~/global/request'

export default class Subscription {
    static readonly statLabel: Record<string, string> = {
        '01': '무료기간',
        '02': '구독중',
        '03': '일시정지',
        '04': '해지',
    }

    static statName(stat: string) {
        return this.statLabel[stat] ?? stat
    }

    static async getMy() {
        return request({ method: 'GET', url: '/api/v1/subscription/my' }) as any
    }

    static async getPlans() {
        return request({ method: 'GET', url: '/api/v1/subscription/plans' }) as any
    }

    static async apply(planType: string, smartPkgFlag = '00') {
        return request({
            method: 'POST',
            url: '/api/v1/subscription/apply',
            data: { planType, smartPkgFlag },
        }) as any
    }

    static async getPayments() {
        return request({ method: 'GET', url: '/api/v1/subscription/payments' }) as any
    }

    static async registerBillingKey(payload: {
        channelKey: string
        cardNumber: string
        expiry: string
        birthOrBizNo: string
        cardPwd: string
    }) {
        return request({
            method: 'POST',
            url: '/api/v1/subscription/billing-key',
            data: payload,
        }) as any
    }

    static async checkPromotion(code: string) {
        return request({
            method: 'GET',
            url: `/api/v1/subscription/promotion/check?code=${encodeURIComponent(code)}`,
        }) as any
    }
}
