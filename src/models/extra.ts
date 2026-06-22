import axios from 'axios'
import request from '~/global/request'
import util from '~/global/util'

export default class Extra {
    /**
     * 계약 관련 파일 목록
     */
    static async listCompFile(params: any) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/file/list?${util.objectToQueryString(params)}`,
        })

        return res
    }

    /**
     * 업체 파일 삭제
     * @param params 
     * @returns 
     */
    static async deleteCompFile(fileSeqs: string) {
        const params = {
            fileSeqs: fileSeqs
        }
        const res = await request({
            method: 'POST',
            url: "/api/v1/company/file/delete",
            data: params
        });
        return res;
    }

    /**
     * 계약 관련 파일 업로드
     * @param params 
     * @returns 
     */

    static async fileUpload(params: any) {
        const fileList = params.fileList;
        if(fileList.length == 0) {
            util.alert("파일을 선택해주세요.");
            return
        }
        const formData = new FormData()
        if(!util.isEmpty(params.cntrSeq)) {
            formData.append("cntrSeq", params.cntrSeq);
        }
        if(!util.isEmpty(params.maxSize)) {
            formData.append("maxSize", params.maxSize);
        }
        if(!util.isEmpty(params.bdSeq)) {
            formData.append("bdSeq", params.bdSeq);
        }
        if(util.isEmpty(params.fileCate)) {
            formData.append("fileCate", "SITE");
        } else {
            formData.append("fileCate", params.fileCate);
        }
        // 고객(관리주체) 공유여부 (기본 N)
        formData.append("custShare", params.custShare === 'Y' ? 'Y' : 'N');
        // 기타 문서명
        if(!util.isEmpty(params.docName)) {
            formData.append("docName", params.docName);
        }
        for(let i = 0; i < fileList.length; i++) {
            formData.append("fileList", fileList[i].raw)
        }
        const res = await request({
            method: 'POST',
            url: "/api/v1/company/file/upload2",
            // params: formData,
            data: formData,
        })
        // console.log(res)
        return res
    }

    static async externalUpload(params: any) {
        const url = params.url

        console.log(params.files[0].raw)
        const formData = new FormData()
        formData.append("attach", params.files[0].raw)

        const res = await request({
            method: 'POST',
            url,
            data: formData,
            skipErrorAlert: true,
        } as any)
        console.log(res)
        return res
    }

    /**
     * e지로 수금처리
     * @param filename 
     * @returns 
     */
    static async externalgiro(params: any) {
        if(params.length == 0) {
            util.alert("파일을 선택해주세요.");
            return
        }
        const formData = new FormData()
        for(let i = 0; i < params.length; i++) {
            formData.append("giroList", params[i].raw)
        }
        const res = await request({
            method: 'POST',
            url: "/api/v1/bill/giro/upload",
            // params: formData,
            data: formData,
        })
        // console.log(res)
        return res
    }

    
    /**
     * 직원 검색
     * @param params
     * @returns 
     */
    static async usersearch(params: any) {
        const res = await request({
            method: 'GET',
            // url: `/api/v1/member/list?${util.objectToQueryString(params)}`,
            url: `/api/v1/company/tf/member/list?${util.objectToQueryString(params)}`,
        })

        return res
    }
    
    /**
     * 매출실행 처리
     * @param billList 
     * @returns 
     */
    static async createBill(billList: object) {
        // console.log(billList)
        const res = await request({
            method: "POST",
            url: "/api/v1/bill/add",
            data: billList
        })
        // console.log("@@ response of createBill::")
        // console.log(res)
        return res
    }

    static async companyupload(filename: string) {
        let data = {
            filename: filename
        }

        const res = await request({
            method: 'POST',
            url: '/api/company/upload',
            data: data
        })

        return res
    }

    static async customerstatus(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/status/${id}`
        })

        return res
    }

    static async maxnumber(id: number) {
        const res = await request({
            method: 'GET',
            url: `/api/customer/maxnumber/${id}`
        })

        return res
    }

    /**
     * 수금 추가
     * @param params 
     * @returns 
     */
    static async addBillPay(params: any) {
        const res = await request({
            method: "POST", 
            url: "/api/v1/bill/pay/add",
            data: params
        });
        return res
    }

    /**
     * 수금 내역 삭제
     * @param params : billSeq, paySeq arr
     * @returns 
     */
    static async deleteBillPay(params: any) {
        const res = await request({
            method: "POST", 
            url: "/api/v1/bill/pay/delete",
            data: params
        });
        return res
    }

    static async depositdelete(item: any) {
        const res = await request({
            method: 'POST',
            url: '/api/billinghistory/depositdelete',
            data: item
        })

        return res
    }

    static async score(id: number) {
        const item = {
            id: id
        }
        const res = await request({
            method: 'POST',
            url: `/api/building/score`,
            data: item
        })

        return res
    }

    static async dataitemProcess(item: any) {
        const res = await request({
            method: 'POST',
            url: `/api/dataitem/process`,
            data: item
        })

        return res
    }

    static async dashboard() {
        const res = await request({
            method: 'GET',
            url: "/api/v1/company/summary"
        })
        return res
    }

    static async dashboardStats(params: { dateFrom?: string; dateTo?: string }) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/dashboard?${util.objectToQueryString(params)}`,
            skipErrorAlert: true,
        } as any)
        return res
    }

    static async noticeList(params: { boardSeq: number; 'page.pageSize'?: number }) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/board/article/list?${util.objectToQueryString(params)}`,
            skipErrorAlert: true,
        } as any)
        return res
    }

    static async inspectScheduleCalendar(params: { insDtm?: string }) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/inspect/schedule/list?${util.objectToQueryString(params)}`,
            skipErrorAlert: true,
        } as any)
        return res
    }

    static async recentActivity() {
        const res = await request({
            method: 'GET',
            url: '/api/v1/company/recent/activity',
            skipErrorAlert: true,
        } as any)
        return res
    }

    static async memberList(params: any = {}) {
        const res = await request({
            method: 'GET',
            url: `/api/v1/company/tf/member/list?${util.objectToQueryString(params)}`,
            skipErrorAlert: true,
        } as any)
        return res
    }
}
