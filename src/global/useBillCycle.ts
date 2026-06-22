import { ref, computed } from 'vue'

// 청구주기 → 간격(개월). 09 수동 / 99 커스텀(직접수정)
const N: Record<string, number> = { '01': 1, '02': 2, '03': 3, '04': 6, '05': 12 }
const CYCLE_NAME: Record<string, string> = { '01': '매월', '02': '격월', '03': '분기', '04': '반기', '05': '연간', '09': '수동' }

/**
 * 청구주기/청구월/금액기준 입력 로직 (계약폼·일괄청구설정 공용)
 * @param getItem 현재 편집 대상 객체(billCycle/billMonths/amountBasis/supplyPrice/vatFlag 보유)를 반환
 */
export function useBillCycle(getItem: () => any) {
  const billCyclePreset = ref('03')   // 드롭다운 도구(저장값 아님)
  const billStartMonth = ref(1)
  const it = () => getItem() || {}

  const billMonthsArr = (): number[] => String(it().billMonths || '')
    .split(',').map((s: any) => parseInt(s, 10)).filter((n: number) => n >= 1 && n <= 12)
  const isBillMonth = (m: number) => billMonthsArr().includes(m)

  // 시작월 기준 12개월 순환 계산 (다음해로 넘어가는 월 포함)
  const genMonths = (cycle: string, start: number): number[] => {
    if (cycle === '09') return []
    const n = N[cycle]; if (!n) return []
    const arr: number[] = []
    for (let i = 0; i * n < 12; i++) arr.push(((start - 1 + i * n) % 12) + 1)
    return arr
  }
  // 청구주기 또는 시작월 변경 시 자동 반영 (추천) — 버튼 없이 즉시
  const applyPreset = () => {
    const item = it(); const c = billCyclePreset.value
    if (c === '09') { item.billMonths = ''; item.billCycle = '09'; item.billCycleName = '수동'; return }
    item.billMonths = Array.from(new Set(genMonths(c, billStartMonth.value))).sort((a, b) => a - b).join(',')
    item.billCycle = c
    item.billCycleName = CYCLE_NAME[c]
  }
  // 청구하는 달 직접 토글 → 커스텀
  const toggleBillMonth = (m: number) => {
    const item = it(); const arr = billMonthsArr(); const i = arr.indexOf(m)
    if (i >= 0) arr.splice(i, 1); else arr.push(m)
    item.billMonths = Array.from(new Set(arr)).sort((a, b) => a - b).join(',')
    item.billCycle = '99'; item.billCycleName = '커스텀'
  }
  const amountBasisVal = computed(() => it().amountBasis || '02')   // 기본=청구시점 1회분

  // 스티커: 추천 / 커스텀 (두 상태만)
  const billSticker = computed(() => {
    if (!billMonthsArr().length) return ''
    return it().billCycle === '99' ? '커스텀' : '추천'
  })

  const money = (n: number) => (n || 0).toLocaleString()
  // 회당 청구금액 미리보기 (균등 가정: coveredMonths = 12 / 청구횟수)
  const billPreview = computed(() => {
    const months = billMonthsArr(); const cnt = months.length
    const sp = Number(it().supplyPrice) || 0
    if (!cnt || !sp) return ''
    const basis = it().amountBasis || '02'
    const covered = 12 / cnt
    let perSupply = 0
    if (basis === '01') perSupply = Math.round(sp * covered)   // 월기준 × 커버개월
    else if (basis === '03') perSupply = Math.round(sp / cnt)  // 연간 ÷ 횟수
    else perSupply = sp                                        // 청구시점 1회분 고정
    const taxable = (it().vatFlag || '01') === '01'
    const vat = taxable ? Math.round(perSupply * 0.1) : 0
    return `${months.join('·')}월 청구 · 회당 공급가 ${money(perSupply)} + 부가세 ${money(vat)} = ${money(perSupply + vat)}원 (연 ${cnt}회)`
  })

  // 기존 데이터 로드 후 호출: 저장된 cycle/months로 드롭다운만 동기화(자동적용 안 함)
  const syncFromItem = () => {
    const c = it().billCycle
    if (c && c !== '99' && c !== '09') {
      billCyclePreset.value = c
      const ms = billMonthsArr(); billStartMonth.value = ms.length ? Math.min(...ms) : 1
    } else if (c === '09') { billCyclePreset.value = '09' }
    else { billCyclePreset.value = '03'; billStartMonth.value = 1 }
  }

  return { billCyclePreset, billStartMonth, isBillMonth, applyPreset, toggleBillMonth,
    amountBasisVal, billSticker, billPreview, syncFromItem }
}
