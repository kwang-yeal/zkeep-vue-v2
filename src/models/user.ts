import { config } from 'process'
import request from '~/global/request'

export default class User {
    static readonly level = { normal: 1, manager: 2, admin: 3, rootadmin: 4} as const 
    static readonly levels = ['', '일반', '팀장', '관리자', '전체관리자']
    static readonly status = { use: 1, notuse: 2} as const 
    static readonly statuss = ['', '사용', '사용안함']
    static readonly approval = { wait: 1, reject: 2, complete: 3} as const 
    static readonly approvals = ['', '미승인', ' 거절', '승인']
        
    
    static getLevel(value: number) {
        return this.levels[value]
    }
    
    static getStatus(value: number) {
        return this.statuss[value]
    }
    
    static getApproval(value: number) {
        return this.approvals[value]
    }
    
    /**
     * 회원 등록
     * @param item 
     * @returns 
     */
    static async insert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/join',
            data: item
        })

        return res
    }

    static async insertbatch(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/user/batch',
            data: item
        })

        return res
    }

    /**
     * 회사 관리자가 회원정보 수정
     * @param item 
     * @returns 
     */
    static async updateByCompany(item: any) {

        const res = await request({
            method: 'POST',
            url: '/api/v1/member/update-by-comp',
            data: item
        })

        return res
    }

    /**
     * 회원정보 수정
     * @param item 
     * @returns 
     */
    static async update(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/update',
            data: item
        })
        return res
    }

    /**
     * 비밀번호 수정
     * @param item 
     * @returns 
     */
    static async updatePassword(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/password-update',
            data: item
        })
        return res
    }

    /**
     * 자격기술 등록
     * @param item 
     * @returns 
     */
    static async addMemCert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/cert/add',
            data: item
        })

        return res
    }
    /**
     * 자격기술 삭제
     * @param item 
     * @returns 
     */
    static async deleteMemCert(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/cert/delete',
            data: item
        })

        return res
    }
    
    /**
     * 업체에서 직원 삭제(현재는 퇴사와 동일) -> 향후 회원-업체 근무이력 관계 추가 필요
     * 근속 관리 진행 전까지 가입 거절과 같이 사용
     * @param item 
     * @returns 
     */
    static async removeMulti(item: any) {
        const res = await request({
            method: 'DELETE',
            url: '/api/v1/company/member/delete',
            data: item,
        });
        return res
    }

    /**
     * 가입요청 승인, 회원 조직 이동과 같은 api사용
     * @param item 
     */
    static async acceptJoin(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/join/accept',
            data: item,
        });
        return res;
    }

    static async addCompTfMember(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/company/tf/member/add',
            data: item,
        });
        return res;
    }

    static async getMemSiteAccount(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/v1/member/site/account',
            data: item,
        });
        return res;
    }

    /**
     * 파워체크 스크래핑
     */
    static async scrapPowerCheck(item: any) {
        await request({
            method: 'POST',
            url: '/api/v1/scrap/power-check',
            withCredentials: true,
            data: item
        });
    }

    /**
     * 파워체크 스크래핑 (WebSocket)
     */
    static async scrapPowerCheckWebSocket(item: any) {
        await request({
            method: 'POST',
            url: '/api/v1/scrap/power-check/ws',
            withCredentials: true,
            data: item
        });
    }
    //id로 검색 (equal)
    static async find(memId:string) {
        const res = await request({
            method: 'GET',
            url: '/api/v1/member/id?memId=' + memId,
        })

        // console.log(res);

        return res
    }
    
    static async findTfMem(memId:string) {
        const res = await request({
            method: 'GET',
            url: '/api/v1/member/tf/id?memId=' + memId,
        })

        // console.log(res);

        return res
    }
    
    /**
     * 가입시 아이디 또는 이메일 중복여부 체크
     * @param params 
     * @returns 
     */
    static async checkDupleMember(params: any) {
        const res = await request({
            method: "POST",
            url: '/api/v1/member/check-duple',
            params: params
        });
        // console.log(res);
        return res;
    }

    /**
     * 회원가입+소속 점검업체 등록
     * @param params 
     */
    static async joinMemWithCompany(params: any) {
        params.memStat = "02";  //마스터이므로 사용으로 설정
        params.memType = "10";  //마스터이므로 대표계정으로 설정
        console.log("회원가입 파라미터::");
        console.log(params);
        const res = await request({
            method: "POST",
            url: '/api/v1/member/join',
            // params: params,
            data: params
        })
        console.log(res);
        return res;
    }

    static async count(params: any) {
        const res = await request({
            method: 'GET',
            url: '/api/user/count',
            params: params
        })
        
        return (res as any).total
    }

    /**
     * 내 정보 조회
     * @returns 
     */
    static async getMyInfo() {
        const res = await request({
            method: 'GET',
            url: '/api/v1/member/my'
        })
        return res as any
    }

    /**
     * 회원정보 조회
     * @param id 
     * @returns 
     */
    static async get(id: number) {
        const res = await request({
            method: 'GET',
            // url: `/api/user/${id}`
            url: `/api/v1/member/${id}`
        })

        return res
    }

    static async init() {
        const res = await request({
            method: 'GET',
            url: `/api/user/initdata`
        })

        return res
    }

    static async sum(params: string) {
        const res = await request({
            method: 'GET',
            url: `/api/user/sum?${params}`
        })

        return res
    }


    

    

    

    

    

    

}
