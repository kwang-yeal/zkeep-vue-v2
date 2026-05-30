import request from '~/global/request'

export default class Equipment {

    static readonly statLabel: Record<string, string> = {
        'AVAIL': '사용가능',
        'IN_USE': '사용중',
        'NEED_CALIB': '검교정필요',
        'REPAIR': '수리중',
        'DISCARD': '폐기',
    }

    static readonly statColor: Record<string, string> = {
        'AVAIL': '#52c41a',
        'IN_USE': '#1890ff',
        'NEED_CALIB': '#fa8c16',
        'REPAIR': '#f5222d',
        'DISCARD': '#8c8c8c',
    }

    static statName(stat: string) {
        return this.statLabel[stat] ?? stat
    }

    static async list(params: any = {}) {
        return request({ method: 'GET', url: '/api/v1/equipment/list', params }) as any
    }

    static async get(equipSeq: number) {
        return request({ method: 'GET', url: `/api/v1/equipment/${equipSeq}` }) as any
    }

    static async add(data: any) {
        return request({ method: 'POST', url: '/api/v1/equipment/add', data }) as any
    }

    static async update(data: any) {
        return request({ method: 'POST', url: '/api/v1/equipment/update', data }) as any
    }

    static async remove(equipSeq: number) {
        return request({ method: 'POST', url: '/api/v1/equipment/delete', data: { equipSeq } }) as any
    }

    static async rent(data: any) {
        return request({ method: 'POST', url: '/api/v1/equipment/rent', data }) as any
    }

    static async returnEquip(data: any) {
        return request({ method: 'POST', url: '/api/v1/equipment/return', data }) as any
    }

    static async addHist(data: any) {
        return request({ method: 'POST', url: '/api/v1/equipment/hist/add', data }) as any
    }
}
