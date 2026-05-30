import { request } from '~/global'

export const TERMS_BOARD_SEQ = {
  TERMS: 2,
  PRIVACY: 3,
  REFUND: 9,
}

export const TERMS_LABEL: Record<string, string> = {
  TERMS: '이용약관',
  PRIVACY: '개인정보 수집 및 이용 동의',
  REFUND: '환불규정',
}

export default class Terms {
  static async getLatest(termsType: 'TERMS' | 'PRIVACY' | 'REFUND') {
    return request({ method: 'GET', url: `/api/v1/terms/latest?termsType=${termsType}`, skipErrorAlert: true } as any)
  }

  static async getAgreeStatus() {
    return request({ method: 'GET', url: '/api/v1/terms/agree-status', skipErrorAlert: true } as any)
  }

  static async agree(termsType: string, artcSeq: number) {
    return request({ method: 'POST', url: '/api/v1/terms/agree', data: { termsType, artcSeq }, skipErrorAlert: true } as any)
  }

  static async agreeAll(termsArtcSeq: number, privacyArtcSeq: number, refundArtcSeq: number) {
    return request({
      method: 'POST',
      url: '/api/v1/terms/agree-all',
      data: { termsArtcSeq, privacyArtcSeq, refundArtcSeq },
      skipErrorAlert: true,
    } as any)
  }
}
