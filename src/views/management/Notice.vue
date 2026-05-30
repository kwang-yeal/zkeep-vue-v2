<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">공지사항</h2>
      <div class="hd-btns">
        <button v-if="canWrite" class="btn-primary-sm" @click="goAdd">공지 작성</button>
      </div>
    </div>

    <!-- 탭 -->
    <div class="notice-tabs">
      <button :class="['tab-btn', { active: tab === 'inner' }]" @click="tab = 'inner'; load()">내부 공지</button>
      <button :class="['tab-btn', { active: tab === 'zkeep' }]" @click="tab = 'zkeep'; load()">지킴E 공지</button>
    </div>

    <!-- 검색 -->
    <div class="search-bar">
      <input v-model="search.title" class="search-inp" placeholder="제목 검색" @keyup.enter="load" />
      <select v-if="tab === 'inner'" v-model="search.cateCode" class="search-sel">
        <option value="">전체 카테고리</option>
        <option v-for="c in activeCates" :key="c.cateSeq" :value="String(c.cateSeq)">{{ c.cateName }}</option>
      </select>
      <button class="btn-outline-sm" @click="load">검색</button>
    </div>

    <!-- 목록 -->
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:80px">번호</th>
            <th v-if="tab === 'inner'" style="width:100px">카테고리</th>
            <th>제목</th>
            <th style="width:100px">작성자</th>
            <th style="width:80px">조회</th>
            <th style="width:130px">등록일</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="list.length === 0">
            <td :colspan="tab === 'inner' ? 6 : 5" class="empty-cell">공지사항이 없습니다.</td>
          </tr>
          <tr v-for="item in list" :key="item.artcSeq || item.noticeSeq"
              class="clickable" @click="goView(item)">
            <td>{{ item.artcSeq || item.noticeSeq }}</td>
            <td v-if="tab === 'inner'">
              <span v-if="item.cateName" class="badge-cate">{{ item.cateName }}</span>
              <span v-else class="text-muted">-</span>
            </td>
            <td>
              <span v-if="item.impYn === 'Y'" class="badge-imp">중요</span>
              <span v-if="item.pinYn === 'Y'" class="pin-icon">📌 </span>
              {{ item.title }}
            </td>
            <td>{{ item.adminId || item.regMemName }}</td>
            <td>{{ item.viewCnt ?? 0 }}</td>
            <td>{{ formatDate(item.regDtm) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 페이징 -->
    <div class="paging-wrap">
      <button v-for="p in totalPages" :key="p"
        :class="['page-btn', { active: p === currentPage }]"
        @click="changePage(p)">{{ p }}</button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import Board from '~/models/board'

const router = useRouter()
const store = useStore()
const tab = ref<'zkeep' | 'inner'>('inner')
const list = ref<any[]>([])
const currentPage = ref(1)
const totalCnt = ref(0)
const pageSize = 20
const search = reactive({ title: '', cateCode: '' })

const memType = computed(() => store.getters['getUser']?.memType)
const canWrite = computed(() => tab.value === 'inner' && ['09', '10', '04'].includes(memType.value))
const totalPages = computed(() => Math.ceil(totalCnt.value / pageSize) || 1)

const activeCates = ref<any[]>([])

const loadActiveCates = async () => {
  const res = await Board.listActiveNoticeCates()
  activeCates.value = res.list ?? []
}

const formatDate = (d: any) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

const load = async () => {
  currentPage.value = 1
  if (tab.value === 'inner') search.cateCode = ''
  await fetchList()
}

const fetchList = async () => {
  const params = { title: search.title, page: currentPage.value, size: pageSize, cateCode: search.cateCode }
  try {
    if (tab.value === 'zkeep') {
      const res = await Board.listZkeepNotice(params)
      list.value = res.list ?? []
      totalCnt.value = res.page?.totalCnt ?? 0
    } else {
      const res = await Board.listInnerNotice(params)
      list.value = res.list ?? []
      totalCnt.value = res.page?.totalCnt ?? 0
    }
  } catch (e) {
    list.value = []
  }
}

const changePage = async (p: number) => {
  currentPage.value = p
  await fetchList()
}

const goView = (item: any) => {
  if (tab.value === 'zkeep') {
    router.push({ name: 'NoticeDetail', params: { noticeType: 'zkeep', noticeSeq: item.artcSeq } })
  } else {
    router.push({ name: 'NoticeDetail', params: { noticeType: 'inner', noticeSeq: item.noticeSeq } })
  }
}

const goAdd = () => {
  router.push({ name: 'NoticeAdd' })
}

onMounted(async () => {
  await loadActiveCates()
  await fetchList()
})
</script>

<style scoped>
.page-wrap { padding: 16px 20px; }
.page-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.page-title { font-size: 16px; font-weight: 600; }
.hd-btns { display: flex; gap: 8px; }
.notice-tabs { display: flex; gap: 8px; margin-bottom: 12px; border-bottom: 1px solid #e8e8e8; }
.tab-btn { padding: 6px 16px; border: none; background: none; cursor: pointer; font-size: 13px; color: #666; border-bottom: 2px solid transparent; }
.tab-btn.active { color: #1890ff; border-bottom-color: #1890ff; font-weight: 600; }
.search-bar { display: flex; gap: 8px; margin-bottom: 10px; }
.search-inp { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; width: 220px; }
.search-sel { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; }
.table-wrap { border: 1px solid #e8e8e8; border-radius: 4px; overflow: hidden; }
.data-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.data-table th { background: #fafafa; padding: 7px 10px; text-align: left; border-bottom: 1px solid #e8e8e8; font-weight: 600; font-size: 12px; }
.data-table td { padding: 7px 10px; border-bottom: 1px solid #f0f0f0; }
.clickable { cursor: pointer; }
.clickable:hover { background: #f5f5f5; }
.empty-cell { text-align: center; color: #999; padding: 20px; font-size: 13px; }
.badge-cate { background: #f0f0f0; color: #555; font-size: 11px; padding: 2px 7px; border-radius: 10px; }
.badge-imp { background: #ff4d4f; color: #fff; font-size: 10px; padding: 2px 6px; border-radius: 3px; margin-right: 4px; }
.pin-icon { font-size: 12px; }
.text-muted { color: #bbb; }
.paging-wrap { display: flex; gap: 4px; justify-content: center; margin-top: 16px; }
.page-btn { width: 32px; height: 32px; border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; cursor: pointer; font-size: 13px; }
.page-btn.active { background: #1890ff; color: #fff; border-color: #1890ff; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
</style>
