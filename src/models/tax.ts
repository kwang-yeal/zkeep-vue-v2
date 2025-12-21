import request from '~/global/request'
import util from '~/global/util'

export default class Tax {
    /**
     * 팝빌 연동 업체인지 확인
     * @param bizNo 
     * @returns 
     */
    static async checkPopbillMember(bizNo:string) {
        const res = await request({
            method: 'GET',
            url: '/api/v1/tax/check-popbill/' + bizNo,
        })

        return res;
    }
}