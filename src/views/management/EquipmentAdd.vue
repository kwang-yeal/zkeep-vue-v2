<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">{{ isEdit ? '장비 수정' : '장비 등록' }}</h2>
    </div>

    <div class="form-card">
      <div class="form-row">
        <label class="form-label">장비명 <span class="req">*</span></label>
        <input v-model="form.equipName" class="form-inp" placeholder="장비명을 입력하세요" />
      </div>
      <div class="form-row">
        <label class="form-label">장비번호</label>
        <input v-model="form.equipNo" class="form-inp" placeholder="장비번호 (선택)" />
      </div>
      <div class="form-row">
        <label class="form-label">제조사</label>
        <input v-model="form.maker" class="form-inp" placeholder="제조사 (선택)" />
      </div>
      <div class="form-row">
        <label class="form-label">모델명</label>
        <input v-model="form.modelName" class="form-inp" placeholder="모델명 (선택)" />
      </div>
      <div class="form-row">
        <label class="form-label">시리얼번호</label>
        <input v-model="form.serialNo" class="form-inp" placeholder="시리얼번호 (선택)" />
      </div>
      <div class="form-row">
        <label class="form-label">최종 교정일</label>
        <input type="date" v-model="form.lastCalibDt" class="form-inp-date" />
      </div>
      <div class="form-row">
        <label class="form-label">교정 주기</label>
        <input type="number" v-model.number="form.calibCycle" class="form-inp-sm" placeholder="개월" />
        <span class="inp-unit">개월</span>
      </div>
      <div class="form-row">
        <label class="form-label">다음 교정일</label>
        <input type="date" v-model="form.nextCalibDt" class="form-inp-date" />
      </div>
      <div class="form-row">
        <label class="form-label">상태</label>
        <select v-model="form.equipStat" class="form-sel">
          <option v-for="s in statOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
      </div>
      <div class="form-row">
        <label class="form-label">메모</label>
        <textarea v-model="form.memo" class="form-textarea" rows="3" placeholder="메모 (선택)"></textarea>
      </div>
      <div class="form-actions">
        <button class="btn-primary" @click="submit">{{ isEdit ? '수정' : '등록' }}</button>
        <button class="btn-outline" @click="goBack">취소</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { util } from '~/global'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.query.equipSeq)

const form = reactive({
  equipSeq: null as number | null,
  equipName: '',
  equipNo: '',
  maker: '',
  modelName: '',
  serialNo: '',
  lastCalibDt: '',
  calibCycle: null as number | null,
  nextCalibDt: '',
  equipStat: 'AVAIL',
  memo: '',
})

const statOptions = [
  { value: 'AVAIL', label: '보관중' },
  { value: 'IN_USE', label: '대여중' },
  { value: 'CALIB', label: '검교정 필요' },
  { value: 'REPAIR', label: '수리중' },
  { value: 'DISCARD', label: '폐기' },
]

const goBack = () => {
  if (isEdit.value) router.push({ name: 'EquipmentDetail', params: { equipSeq: String(route.query.equipSeq) } })
  else router.push({ name: 'Equipment' })
}

const submit = async () => {
  if (!form.equipName.trim()) { alert('장비명을 입력해주세요.'); return }
  if (isEdit.value) {
    await util.post('/api/v1/equipment/update', { ...form })
  } else {
    await util.post('/api/v1/equipment/add', { ...form })
  }
  alert(isEdit.value ? '수정되었습니다.' : '등록되었습니다.')
  goBack()
}

onMounted(async () => {
  if (isEdit.value) {
    const res = await util.get(`/api/v1/equipment/${route.query.equipSeq}`)
    const item = res.item
    if (item) {
      Object.assign(form, {
        equipSeq: item.equipSeq,
        equipName: item.equipName || '',
        equipNo: item.equipNo || '',
        maker: item.maker || '',
        modelName: item.modelName || '',
        serialNo: item.serialNo || '',
        lastCalibDt: item.lastCalibDt ? item.lastCalibDt.substring(0, 10) : '',
        calibCycle: item.calibCycle,
        nextCalibDt: item.nextCalibDt ? item.nextCalibDt.substring(0, 10) : '',
        equipStat: item.equipStat || 'AVAIL',
        memo: item.memo || '',
      })
    }
  }
})
</script>

<style scoped>
.page-wrap { padding: 24px; max-width: 700px; }
.page-hd { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.form-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.form-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
.form-label { width: 90px; font-size: 13px; font-weight: 600; padding-top: 6px; flex-shrink: 0; }
.req { color: #ff4d4f; }
.form-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.form-inp-date { border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.form-inp-sm { width: 80px; border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.inp-unit { font-size: 13px; padding-top: 7px; }
.form-sel { border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 8px; font-size: 13px; }
.form-textarea { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 8px 10px; font-size: 13px; resize: vertical; font-family: inherit; }
.form-actions { display: flex; gap: 8px; margin-top: 24px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }
</style>
