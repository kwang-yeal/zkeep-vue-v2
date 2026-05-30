<template>
  <div style="padding: 24px; max-width: 960px; margin: 0 auto;">
    <h2 style="font-size:18px; font-weight:700; margin-bottom:20px;">결제내역</h2>
    <el-table :data="payments" size="small" empty-text="결제 이력이 없습니다">
      <el-table-column prop="billDate" label="결제일" width="110" :formatter="(r:any) => formatDate(r.billDate)" />
      <el-table-column prop="planType" label="플랜" width="90" />
      <el-table-column prop="techCnt" label="과금 인원" width="90" align="center" />
      <el-table-column label="공급가액" align="right" width="130">
        <template #default="{ row }">{{ formatMoney(row.supplyPrice) }}원</template>
      </el-table-column>
      <el-table-column label="부가세" align="right" width="110">
        <template #default="{ row }">{{ formatMoney(row.vat) }}원</template>
      </el-table-column>
      <el-table-column label="청구금액" align="right" width="130">
        <template #default="{ row }">{{ formatMoney(row.totalAmount) }}원</template>
      </el-table-column>
      <el-table-column label="상태" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="payStatType(row.payStat)" size="small">{{ payStatName(row.payStat) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="failReason" label="실패사유" min-width="120" />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Subscription } from '~/models'
import { util } from '~/global'

const payments = ref<any[]>([])

onMounted(async () => {
  const res = await Subscription.getPayments()
  if (util.checkResponse(res)) payments.value = res.list ?? []
})

const payStatLabel: Record<string, string> = { '01': '성공', '02': '실패', '03': '취소', '04': '예약대기' }
const payStatTypeMap: Record<string, string> = { '01': 'success', '02': 'danger', '03': 'info', '04': 'warning' }
function payStatName(s: string) { return payStatLabel[s] ?? s }
function payStatType(s: string) { return payStatTypeMap[s] ?? '' }
function formatMoney(v: number) { return (v ?? 0).toLocaleString('ko-KR') }
function formatDate(d: string) {
  if (!d || d.length < 8) return d ?? '-'
  return `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`
}
</script>
