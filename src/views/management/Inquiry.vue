<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">문의관리</h2>
    </div>

    <div v-if="!isPlanBasic" class="plan-notice">
      문의관리는 BASIC 플랜 이상 전용 기능입니다.
    </div>

    <div v-else>
      <div class="tab-bar">
        <button :class="['tab-btn', { active: activeTab === 'customer' }]" @click="switchTab('customer')">고객문의</button>
        <button :class="['tab-btn', { active: activeTab === 'estimate' }]" @click="switchTab('estimate')">견적문의</button>
      </div>

      <div class="search-bar">
        <select v-model="search.inqStat" class="search-sel">
          <option value="">전체 상태</option>
          <option v-for="s in statOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
        </select>
        <input v-model="search.title" class="search-inp" placeholder="제목 검색" @keyup.enter="load" />
        <button class="btn-outline-sm" @click="load">검색</button>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:60px">번호</th>
              <th>제목</th>
              <th style="width:90px">작성자</th>
              <th style="width:80px">상태</th>
              <th style="width:90px">담당자</th>
              <th style="width:110px">등록일</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="list.length === 0">
              <td colspan="6" class="empty-cell">문의 내역이 없습니다.</td>
            </tr>
            <tr v-for="item in list" :key="item.inqSeq" class="clickable" @click="openDetail(item)">
              <td>{{ item.inqSeq }}</td>
              <td>{{ item.title }}</td>
              <td>{{ item.regMemName }}</td>
              <td><span :class="['stat-badge', statClass(item.inqStat)]">{{ statLabel(item.inqStat) }}</span></td>
              <td>{{ item.assignMemName || '-' }}</td>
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

    <!-- 상세 모달 -->
    <div v-if="detail.show" class="modal-overlay" @click.self="closeDetail">
      <div class="modal modal-lg">
        <div class="modal-hd">
          <h3 class="modal-title">문의 상세</h3>
          <button class="modal-close" @click="closeDetail">✕</button>
        </div>

        <div class="detail-meta">
          <div class="meta-row"><span class="meta-label">제목</span><span class="meta-val">{{ detail.item?.title }}</span></div>
          <div class="meta-row"><span class="meta-label">작성자</span><span class="meta-val">{{ detail.item?.regMemName }}</span></div>
          <div class="meta-row"><span class="meta-label">등록일</span><span class="meta-val">{{ formatDate(detail.item?.regDtm) }}</span></div>
          <div class="meta-row">
            <span class="meta-label">상태</span>
            <select v-model="detail.inqStat" class="form-sel-sm">
              <option v-for="s in statOptions" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
          </div>
          <div class="meta-row">
            <span class="meta-label">담당자</span>
            <select v-model="detail.assignMemSeq" class="form-sel-sm">
              <option value="">미배정</option>
              <option v-for="m in memberList" :key="m.memSeq" :value="String(m.memSeq)">{{ m.memName }}</option>
            </select>
          </div>
        </div>

        <div class="detail-content" v-html="detail.item?.content"></div>

        <div class="detail-section">
          <h4 class="section-title">메모 / 답변</h4>
          <div v-for="memo in detail.memos" :key="memo.memoSeq" class="memo-item">
            <div class="memo-author">{{ memo.regMemName }}</div>
            <div class="memo-content">{{ memo.content }}</div>
            <div class="memo-date">{{ formatDate(memo.regDtm) }}</div>
          </div>
          <div class="memo-form">
            <textarea v-model="detail.newMemo" class="memo-inp" rows="3" placeholder="메모/답변을 입력하세요"></textarea>
            <button class="btn-primary-sm" @click="addMemo">등록</button>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn-primary" @click="saveDetail">저장</button>
          <button class="btn-outline" @click="closeDetail">닫기</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { util } from '~/global'

const store = useStore()

const planType = computed(() => store.getters['getCompany']?.planType ?? 'FREE')
const isPlanBasic = computed(() => ['BASIC', 'PRO', 'MAX'].includes(planType.value))

const activeTab = ref('customer')
const list = ref<any[]>([])
const currentPage = ref(1)
const totalCnt = ref(0)
const pageSize = 20
const memberList = ref<any[]>([])
const search = reactive({ title: '', inqStat: '' })

const totalPages = computed(() => Math.ceil(totalCnt.value / pageSize) || 1)

const statOptions = [
  { value: 'WAIT', label: '접수대기' },
  { value: 'PROC', label: '처리중' },
  { value: 'DONE', label: '처리완료' },
  { value: 'CLOSE', label: '종결' },
]

const statLabel = (v: string) => statOptions.find(s => s.value === v)?.label ?? v
const statClass = (v: string) => ({ WAIT: 'stat-wait', PROC: 'stat-proc', DONE: 'stat-done', CLOSE: 'stat-close' }[v] || '')

const formatDate = (d: any) => d ? new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '-'

const switchTab = (tab: string) => { activeTab.value = tab; currentPage.value = 1; fetchList() }
const load = () => { currentPage.value = 1; fetchList() }
const changePage = (p: number) => { currentPage.value = p; fetchList() }

const fetchList = async () => {
  try {
    const res = await util.get('/api/v1/inquiry/list', { inqType: activeTab.value === 'customer' ? 'CUSTOMER' : 'ESTIMATE', title: search.title, inqStat: search.inqStat, 'page.pageNum': currentPage.value, 'page.pageSize': pageSize })
    list.value = res.list ?? []
    totalCnt.value = res.page?.totalCnt ?? 0
  } catch (e) {
    list.value = []
  }
}

const detail = reactive({ show: false, item: null as any, inqStat: '', assignMemSeq: '', memos: [] as any[], newMemo: '' })

const openDetail = async (item: any) => {
  detail.item = item
  detail.inqStat = item.inqStat
  detail.assignMemSeq = item.assignMemSeq ? String(item.assignMemSeq) : ''
  detail.memos = []
  detail.newMemo = ''
  detail.show = true
  try {
    const res = await util.get(`/api/v1/inquiry/${item.inqSeq}`)
    if (res.item) { detail.item = res.item; detail.memos = res.item.memos ?? [] }
  } catch (e) {}
}

const closeDetail = () => { detail.show = false }

const saveDetail = async () => {
  try {
    await util.post('/api/v1/inquiry/update', { inqSeq: detail.item?.inqSeq, inqStat: detail.inqStat, assignMemSeq: detail.assignMemSeq || null })
    alert('저장되었습니다.')
    closeDetail()
    await fetchList()
  } catch (e) {
    alert('저장에 실패했습니다.')
  }
}

const addMemo = async () => {
  if (!detail.newMemo.trim()) return
  try {
    await util.post('/api/v1/inquiry/memo/add', { inqSeq: detail.item?.inqSeq, content: detail.newMemo })
    detail.newMemo = ''
    const res = await util.get(`/api/v1/inquiry/${detail.item?.inqSeq}`)
    if (res.item) { detail.item = res.item; detail.memos = res.item.memos ?? [] }
  } catch (e) {
    alert('메모 등록에 실패했습니다.')
  }
}

const loadMembers = async () => {
  try {
    const res = await util.get('/api/v1/member/list', { pageSize: 100 })
    memberList.value = res.list ?? []
  } catch (e) {}
}

onMounted(() => { loadMembers(); fetchList() })
</script>

<style scoped>
.page-wrap { padding: 24px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.plan-notice { padding: 40px; text-align: center; color: #888; background: #fafafa; border-radius: 8px; font-size: 14px; }
.tab-bar { display: flex; gap: 0; margin-bottom: 16px; border-bottom: 2px solid #e8e8e8; }
.tab-btn { background: none; border: none; padding: 8px 20px; font-size: 14px; cursor: pointer; color: #888; border-bottom: 2px solid transparent; margin-bottom: -2px; }
.tab-btn.active { color: #1890ff; font-weight: 600; border-bottom-color: #1890ff; }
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
.paging-wrap { display: flex; gap: 4px; justify-content: center; margin-top: 16px; }
.page-btn { width: 32px; height: 32px; border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; cursor: pointer; font-size: 13px; }
.page-btn.active { background: #1890ff; color: #fff; border-color: #1890ff; }
.stat-badge { padding: 2px 8px; border-radius: 10px; font-size: 11px; font-weight: 600; }
.stat-wait { background: #fff7e6; color: #fa8c16; }
.stat-proc { background: #e6f7ff; color: #1890ff; }
.stat-done { background: #f6ffed; color: #52c41a; }
.stat-close { background: #f5f5f5; color: #999; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal { background: #fff; border-radius: 8px; padding: 28px; width: 640px; max-height: 90vh; overflow-y: auto; }
.modal-lg { width: 720px; }
.modal-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.modal-title { font-size: 16px; font-weight: 600; }
.modal-close { background: none; border: none; font-size: 18px; cursor: pointer; color: #888; }
.detail-meta { background: #fafafa; border-radius: 6px; padding: 16px; margin-bottom: 16px; }
.meta-row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 13px; }
.meta-row:last-child { margin-bottom: 0; }
.meta-label { width: 60px; font-weight: 600; color: #666; flex-shrink: 0; }
.meta-val { flex: 1; }
.form-sel-sm { border: 1px solid #d9d9d9; border-radius: 4px; padding: 4px 8px; font-size: 13px; }
.detail-content { border: 1px solid #f0f0f0; border-radius: 4px; padding: 16px; min-height: 80px; font-size: 14px; line-height: 1.7; margin-bottom: 20px; }
.detail-section { border-top: 1px solid #f0f0f0; padding-top: 16px; }
.section-title { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.memo-item { padding: 10px; background: #fafafa; border-radius: 4px; margin-bottom: 8px; }
.memo-author { font-size: 12px; font-weight: 600; margin-bottom: 4px; }
.memo-content { font-size: 13px; }
.memo-date { font-size: 11px; color: #999; margin-top: 4px; }
.memo-form { display: flex; gap: 8px; margin-top: 10px; }
.memo-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 8px; font-size: 13px; resize: vertical; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.modal-actions { display: flex; gap: 8px; margin-top: 20px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
</style>
