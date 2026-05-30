import request from '~/global/request'

export default class Notification {

    static readonly typeLabel: Record<string, string> = {
        'ZKEEP_NOTICE': '지킴E 공지',
        'INNER_NOTICE': '내부 공지',
        'BOARD_POST': '게시글',
        'COMMENT': '댓글',
        'QNA_ANSWER': '문의 답변',
        'EQUIP_CALIB': '검교정 알림',
    }

    static async list() {
        return request({ method: 'GET', url: '/api/v1/notification/list' }) as any
    }

    static async unreadCount() {
        return request({ method: 'GET', url: '/api/v1/notification/unread-count' }) as any
    }

    static async markRead(notifSeq: number) {
        return request({ method: 'POST', url: '/api/v1/notification/read', data: { notifSeq } }) as any
    }

    static async markAllRead() {
        return request({ method: 'POST', url: '/api/v1/notification/read-all' }) as any
    }
}
