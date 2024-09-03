import request from '~/global/request'

export default class Login {
    /**
     * 로그인 처리
     * @param item memId, memPwd
     * @returns 
     */
    static async login(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/login',
            data: item
        })

        return res
    }
    // static async login(item: any) {
    //     const res = await request({
    //         method: 'GET',
    //         url: '/api/jwt',
    //         params: item
    //     })

    //     return res
    // }
}
