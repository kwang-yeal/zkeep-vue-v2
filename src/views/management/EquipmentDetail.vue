<template>
  <div class="page-wrap">
    <div class="page-hd">
      <button class="btn-back" @click="goBack">← 목록</button>
      <div class="hd-actions" v-if="item">
        <button class="btn-outline-sm" @click="goEdit">수정</button>
        <button class="btn-primary-sm" @click="openRentModal">대여/반납</button>
        <button class="btn-danger-sm" @click="handleDelete">삭제</button>
      </div>
    </div>

    <div v-if="item" class="detail-wrap">
      <div class="detail-card">
        <div class="detail-hd">
          <div>
            <h2 class="equip-name">{{ item.equipName }}</h2>
            <span v-if="item.modelName" class="equip-model">{{ item.modelName }}</span>
          </div>
          <span :class="['stat-badge', statColorClass(item.equipStat)]">{{ statLabel(item.equipStat) }}</span>
        </div>

        <div class="info-grid">
          <div class="info-item"><span class="info-label">장비번호</span><span>{{ item.equipNo || '-' }}</span></div>
          <div class="info-item"><span class="info-label">제조사</span><span>{{ item.maker || '-' }}</span></div>
          <div class="info-item"><span class="info-label">시리얼번호</span><span>{{ item.serialNo || '-' }}</span></div>
          <div class="info-item"><span class="info-label">현재 사용자</span><span>{{ item.currMemName || '-' }}</span></div>
          <div class="info-item"><span class="info-label">사용 시작일</span><span>{{ formatDate(item.useStartDt) }}</span></div>
          <div class="info-item"><span class="info-label">반납 예정일</span><span>{{ formatDate(item.returnPlanDt) }}</span></div>
          <div class="info-item">
            <span class="info-label">최종 교정일</span><span>{{ formatDate(item.lastCalibDt) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">다음 교정일</span>
            <span :class="isExpired(item.nextCalibDt) ? 'c-danger' : ''">{{ formatDate(item.nextCalibDt) }}</span>
          </div>
          <div class="info-item"><span class="info-label">교정 주기</span><span>{{ item.calibCycle ? item.calibCycle + '개월' : '-' }}</span></div>
        </div>

        <div v-if="item.memo" class="memo-box">
          <span class="info-label">메모</span>
          <p>{{ item.memo }}</p>
        </div>
      </div>

      <div class="hist-card">
        <h3 class="hist-title">이력</h3>
        <div v-if="!item.hist || item.hist.length === 0" class="empty-cell">이력이 없습니다.</div>
        <div v-for="h in item.hist" :key="h.histSeq" class="hist-item">
          <span :class="['hist-type', histTypeClass(h.histType)]">{{ histTypeLabel(h.histType) }}</span>
          <span class="hist-mem">{{ h.memName }}</span>
          <span class="hist-date">{{ formatDate(h.startDt) }}{{ h.endDt ? ' ~ ' + formatDate(h.endDt) : '' }}</span>
          <span v-if="h.memo" class="hist-memo">{{ h.memo }}</span>
        </div>
      </div>
    </div>

    <!-- 대여/반납 모달 -->
    <div v-if="rentModal.show" class="modal-overlay" @click.self="rentModal.show = false">
      <div class="modal">
        <h3 class="modal-title">{{ item?.equipStat === 'IN_USE' ? '반납 처리' : '대여 처리' }}</h3>
        <div class="form-row" v-if="item?.equipStat !== 'RENT'">
          <label>대여자</label>
          <select v-model="rentModal.memSeq" class="form-sel">
            <option value="">직원 선택</option>
            <option v-for="m in memberList" :key="m.memSeq" :value="String(m.memSeq)">{{ m.memName }}</option>
          </select>
        </div>
        <div class="form-row" v-if="item?.equipStat !== 'RENT'">
          <label>반납 예정일</label>
          <input type="date" v-model="rentModal.returnPlanDt" class="form-inp" />
        </div>
        <div class="form-row">
          <label>메모</label>
          <input v-model="rentModal.memo" class="form-inp" placeholder="메모 (선택)" />
        </div>
        <div class="modal-actions">
          <button class="btn-primary" @click="submitRent">{{ item?.equipStat === 'IN_USE' ? '반납' : '대여' }}</button>
          <button class="btn-outline" @click="rentModal.show = false">취소</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { util } from '~/global'

const route = useRoute()
const router = useRouter()
const item = ref<any>(null)
const memberList = ref<any[]>([])

const statOptions = [
  { value: 'AVAIL', label: '보관중' },
  { value: 'IN_USE', label: '대여중' },
  { value: 'CALIB', label: '검교정 필요' },
  { value: 'REPAIR', label: '수리중' },
  { value: 'DISCARD', label: '폐기' },
]
const statLabel = (v: string) => statOptions.find(s => s.value === v)?.label ?? v
const statColorClass = (v: string): string => ({ AVAIL: 'stat-avail', IN_USE: 'stat-rent', CALIB: 'stat-calib', REPAIR: 'stat-repair', DISCARD: 'stat-discard' } as Record<string,string>)[v] || ''

const histTypeLabel = (v: string) => ({ RENT: '대여', RETURN: '반납', CALIB: '교정', REPAIR: '수리' }[v] || v)
const histTypeClass = (v: string) => ({ RENT: 'ht-rent', RETURN: 'ht-return', CALIB: 'ht-calib', REPAIR: 'ht-repair' }[v] || '')

const formatDate = (d: any) => d ? new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-'
const isExpired = (dt: any) => dt && new Date(dt) < new Date()

const rentModal = reactive({ show: false, memSeq: '', returnPlanDt: '', memo: '' })

const load = async () => {
  const res = await util.get(`/api/v1/equipment/${route.params.equipSeq}`)
  item.value = res.item
}

const goBack = () => router.push({ name: 'Equipment' })
const goEdit = () => router.push({ name: 'EquipmentAdd', query: { equipSeq: route.params.equipSeq } })

const handleDelete = async () => {
  if (!confirm('삭제하시겠습니까?')) return
  await util.post('/api/v1/equipment/delete', { equipSeq: Number(route.params.equipSeq) })
  goBack()
}

const openRentModal = () => {
  rentModal.memSeq = ''
  rentModal.returnPlanDt = ''
  rentModal.memo = ''
  rentModal.show = true
}

const submitRent = async () => {
  const isReturn = item.value?.equipStat === 'RENT'
  const url = isReturn ? '/api/v1/equipment/return' : '/api/v1/equipment/rent'
  const payload: any = { equipSeq: Number(route.params.equipSeq), memo: rentModal.memo }
  if (!isReturn) {
    if (!rentModal.memSeq) { alert('대여자를 선택하세요.'); return }
    payload.memSeq = rentModal.memSeq
    payload.returnPlanDt = rentModal.returnPlanDt
  }
  await util.post(url, payload)
  rentModal.show = false
  await load()
}

const loadMembers = async () => {
  try {
    const res = await util.get('/api/v1/member/list', { pageSize: 100, memStat: '02' })
    memberList.value = res.memberList ?? []
  } catch (e) {}
}

onMounted(() => { loadMembers(); load() })
</script>

<style scoped>
.page-wrap { padding: 24px; max-width: 900px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.btn-back { background: none; border: none; font-size: 14px; cursor: pointer; color: #1890ff; }
.hd-actions { display: flex; gap: 8px; }
.detail-wrap { display: flex; flex-direction: column; gap: 16px; }
.detail-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.detail-hd { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px; }
.equip-name { font-size: 20px; font-weight: 600; }
.equip-model { font-size: 13px; color: #999; margin-left: 8px; }
.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.info-item { display: flex; gap: 12px; font-size: 13px; padding: 8px 0; border-bottom: 1px solid #f5f5f5; }
.info-label { width: 80px; color: #888; flex-shrink: 0; }
.memo-box { margin-top: 16px; padding: 12px; background: #fafafa; border-radius: 4px; font-size: 13px; }
.hist-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 20px; }
.hist-title { font-size: 15px; font-weight: 600; margin-bottom: 16px; }
.hist-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f5f5f5; font-size: 13px; }
.hist-item:last-child { border-bottom: none; }
.hist-type { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; flex-shrink: 0; }
.ht-rent { background: #e6f7ff; color: #1890ff; }
.ht-return { background: #f6ffed; color: #52c41a; }
.ht-calib { background: #fff7e6; color: #fa8c16; }
.ht-repair { background: #fff1f0; color: #ff4d4f; }
.hist-mem { font-weight: 500; }
.hist-date { color: #888; }
.hist-memo { color: #666; font-style: italic; }
.stat-badge { padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; }
.stat-avail { background: #f6ffed; color: #52c41a; }
.stat-rent { background: #e6f7ff; color: #1890ff; }
.stat-calib { background: #fff7e6; color: #fa8c16; }
.stat-repair { background: #fff1f0; color: #ff4d4f; }
.stat-discard { background: #f5f5f5; color: #999; }
.c-danger { color: #ff4d4f; font-weight: 600; }
.empty-cell { text-align: center; color: #999; padding: 24px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal { background: #fff; border-radius: 8px; padding: 28px; width: 420px; }
.modal-title { font-size: 16px; font-weight: 600; margin-bottom: 20px; }
.form-row { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; font-size: 13px; }
.form-row label { width: 80px; flex-shrink: 0; }
.form-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; }
.form-sel { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; }
.modal-actions { display: flex; gap: 8px; margin-top: 20px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-danger-sm { background: #ff4d4f; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
</style>
