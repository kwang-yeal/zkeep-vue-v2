<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">장비관리</h2>
      <button v-if="isPlanMax" class="btn-primary-sm" @click="goAdd">장비 등록</button>
    </div>

    <div v-if="!isPlanMax" class="plan-notice">
      장비관리는 MAX 플랜 전용 기능입니다.
    </div>

    <div v-else>
      <div class="search-bar">
        <select v-model="search.equipStat" class="search-sel">
          <option value="">전체 상태</option>
          <option v-for="s in statOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
        <input v-model="search.equipName" class="search-inp" placeholder="장비명 검색" @keyup.enter="load" />
        <button class="btn-outline-sm" @click="load">검색</button>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:60px">번호</th>
              <th>장비명</th>
              <th style="width:90px">장비번호</th>
              <th style="width:80px">상태</th>
              <th style="width:90px">사용자</th>
              <th style="width:110px">교정만료일</th>
              <th style="width:110px">등록일</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="list.length === 0">
              <td colspan="7" class="empty-cell">등록된 장비가 없습니다.</td>
            </tr>
            <tr v-for="item in list" :key="item.equipSeq" class="clickable" @click="goDetail(item.equipSeq)">
              <td>{{ item.equipSeq }}</td>
              <td>
                <span class="equip-name">{{ item.equipName }}</span>
                <span v-if="item.modelName" class="equip-model">{{ item.modelName }}</span>
              </td>
              <td>{{ item.equipNo || '-' }}</td>
              <td><span :class="['stat-badge', statColorClass(item.equipStat)]">{{ statLabel(item.equipStat) }}</span></td>
              <td>{{ item.currMemName || '-' }}</td>
              <td :class="isCalibExpired(item.nextCalibDt) ? 'c-danger' : ''">{{ formatDate(item.nextCalibDt) }}</td>
              <td>{{ formatDate(item.regDtm) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="paging-wrap">
        <button v-for="p in totalPages" :key="p"
          :class="['page-btn', { active: p === currentPage }]"
          @click="changePage(p)">{{ p }}</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { util } from '~/global'

const store = useStore()
const router = useRouter()

const planType = computed(() => store.getters['getCompany']?.planType ?? 'FREE')
const isPlanMax = computed(() => planType.value === 'MAX')

const list = ref<any[]>([])
const currentPage = ref(1)
const totalCnt = ref(0)
const pageSize = 20
const search = reactive({ equipName: '', equipStat: '' })

const totalPages = computed(() => Math.ceil(totalCnt.value / pageSize) || 1)

const statOptions = [
  { value: 'AVAIL', label: '보관중' },
  { value: 'IN_USE', label: '대여중' },
  { value: 'CALIB', label: '검교정 필요' },
  { value: 'REPAIR', label: '수리중' },
  { value: 'DISCARD', label: '폐기' },
]

const statLabel = (v: string) => statOptions.find(s => s.value === v)?.label ?? v
const statColorClass = (v: string): string => ({ AVAIL: 'stat-avail', IN_USE: 'stat-rent', CALIB: 'stat-calib', REPAIR: 'stat-repair', DISCARD: 'stat-discard' } as Record<string,string>)[v] || ''

const formatDate = (d: any) => d ? new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-'

const isCalibExpired = (dt: any) => {
  if (!dt) return false
  return new Date(dt) < new Date()
}

const load = () => { currentPage.value = 1; fetchList() }
const changePage = (p: number) => { currentPage.value = p; fetchList() }

const fetchList = async () => {
  try {
    const res = await util.get('/api/v1/equipment/list', { equipName: search.equipName, equipStat: search.equipStat, 'page.pageNum': currentPage.value, 'page.pageSize': pageSize })
    list.value = res.list ?? []
    totalCnt.value = res.page?.totalCnt ?? 0
  } catch (e) {
    list.value = []
  }
}

const goDetail = (equipSeq: number) => router.push({ name: 'EquipmentDetail', params: { equipSeq } })
const goAdd = () => router.push({ name: 'EquipmentAdd' })

onMounted(fetchList)
</script>

<style scoped>
.page-wrap { padding: 24px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.plan-notice { padding: 40px; text-align: center; color: #888; background: #fafafa; border-radius: 8px; font-size: 14px; }
.search-bar { display: flex; gap: 8px; margin-bottom: 16px; }
.search-inp { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; width: 200px; }
.search-sel { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; }
.table-wrap { border: 1px solid #e8e8e8; border-radius: 4px; overflow: hidden; }
.data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.data-table th { background: #fafafa; padding: 10px 12px; text-align: left; border-bottom: 1px solid #e8e8e8; font-weight: 600; }
.data-table td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
.clickable { cursor: pointer; }
.clickable:hover { background: #f5f5f5; }
.empty-cell { text-align: center; color: #999; padding: 32px; }
.equip-name { font-weight: 500; }
.equip-model { margin-left: 6px; font-size: 11px; color: #999; }
.paging-wrap { display: flex; gap: 4px; justify-content: center; margin-top: 16px; }
.page-btn { width: 32px; height: 32px; border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; cursor: pointer; font-size: 13px; }
.page-btn.active { background: #1890ff; color: #fff; border-color: #1890ff; }
.stat-badge { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.stat-avail { background: #f6ffed; color: #52c41a; }
.stat-rent { background: #e6f7ff; color: #1890ff; }
.stat-calib { background: #fff7e6; color: #fa8c16; }
.stat-repair { background: #fff1f0; color: #ff4d4f; }
.stat-discard { background: #f5f5f5; color: #999; }
.c-danger { color: #ff4d4f; font-weight: 600; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
</style>
