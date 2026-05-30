import request from '~/global/request'

export default class Board {

    static async listZkeepNotice(params: any = {}) {
        return request({ method: 'GET', url: '/api/v1/notice/zkeep/list', params }) as any
    }

    static async getZkeepNotice(artcSeq: number) {
        return request({ method: 'GET', url: `/api/v1/notice/zkeep/${artcSeq}` }) as any
    }

    static async listInnerNotice(params: any = {}) {
        return request({ method: 'GET', url: '/api/v1/notice/inner/list', params }) as any
    }

    static async getInnerNotice(noticeSeq: number) {
        return request({ method: 'GET', url: `/api/v1/notice/inner/${noticeSeq}` }) as any
    }

    static async addInnerNotice(data: any) {
        return request({ method: 'POST', url: '/api/v1/notice/inner/add', data }) as any
    }

    static async updateInnerNotice(data: any) {
        return request({ method: 'POST', url: '/api/v1/notice/inner/update', data }) as any
    }

    static async deleteInnerNotice(noticeSeq: number) {
        return request({ method: 'POST', url: '/api/v1/notice/inner/delete', data: { noticeSeq } }) as any
    }

    static async addNoticeComment(data: any) {
        return request({ method: 'POST', url: '/api/v1/notice/comment/add', data }) as any
    }

    static async deleteNoticeComment(commentSeq: number) {
        return request({ method: 'POST', url: '/api/v1/notice/comment/delete', data: { commentSeq } }) as any
    }

    // ─── 내부공지 카테고리 ───

    static async listNoticeCates() {
        return request({ method: 'GET', url: '/api/v1/notice/cate/list' }) as any
    }

    static async listActiveNoticeCates() {
        return request({ method: 'GET', url: '/api/v1/notice/cate/active' }) as any
    }

    static async addNoticeCate(data: any) {
        return request({ method: 'POST', url: '/api/v1/notice/cate/add', data }) as any
    }

    static async updateNoticeCate(data: any) {
        return request({ method: 'POST', url: '/api/v1/notice/cate/update', data }) as any
    }

    static async deleteNoticeCate(cateSeq: number) {
        return request({ method: 'POST', url: '/api/v1/notice/cate/delete', data: { cateSeq } }) as any
    }

    // ─── 게시판 관리 ───

    static async listBoards() {
        return request({ method: 'GET', url: '/api/v1/comp/board/list' }) as any
    }

    static async getBoard(boardSeq: number) {
        return request({ method: 'GET', url: `/api/v1/comp/board/${boardSeq}` }) as any
    }

    static async addBoard(data: any) {
        return request({ method: 'POST', url: '/api/v1/comp/board/add', data }) as any
    }

    static async updateBoard(data: any) {
        return request({ method: 'POST', url: '/api/v1/comp/board/update', data }) as any
    }

    static async deleteBoard(boardSeq: number) {
        return request({ method: 'POST', url: '/api/v1/comp/board/delete', data: { boardSeq } }) as any
    }

    // ─── 게시글 ───

    static async listPosts(params: any) {
        return request({ method: 'GET', url: '/api/v1/comp/board/posts', params }) as any
    }

    static async getPost(postSeq: number) {
        return request({ method: 'GET', url: `/api/v1/comp/board/post/${postSeq}` }) as any
    }

    static async addPost(data: any) {
        return request({ method: 'POST', url: '/api/v1/comp/board/post/add', data }) as any
    }

    static async updatePost(data: any) {
        return request({ method: 'POST', url: '/api/v1/comp/board/post/update', data }) as any
    }

    static async deletePost(postSeq: number) {
        return request({ method: 'POST', url: '/api/v1/comp/board/post/delete', data: { postSeq } }) as any
    }

    static async addPostComment(data: any) {
        return request({ method: 'POST', url: '/api/v1/comp/board/comment/add', data }) as any
    }

    static async deletePostComment(commentSeq: number) {
        return request({ method: 'POST', url: '/api/v1/comp/board/comment/delete', data: { commentSeq } }) as any
    }

    static async uploadPostFiles(formData: FormData) {
        return request({ method: 'POST', url: '/api/v1/comp/board/post/file/upload', data: formData }) as any
    }
}
