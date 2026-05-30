<template>
  <div class="page-wrap">
    <div class="page-hd">
      <div class="hd-left">
        <h2 class="page-title">{{ boardName }}</h2>
      </div>
      <button class="btn-primary-sm" @click="goAdd">글 작성</button>
    </div>

    <div class="search-bar">
      <input v-model="search.title" class="search-inp" placeholder="제목 검색" @keyup.enter="load" />
      <button class="btn-outline-sm" @click="load">검색</button>
    </div>

    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:70px">번호</th>
            <th>제목</th>
            <th style="width:100px">작성자</th>
            <th style="width:70px">조회</th>
            <th style="width:130px">등록일</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="list.length === 0">
            <td colspan="5" class="empty-cell">게시글이 없습니다.</td>
          </tr>
          <tr v-for="item in list" :key="item.postSeq" class="clickable" @click="goView(item.postSeq)">
            <td>{{ item.postSeq }}</td>
            <td>{{ item.title }}</td>
            <td>{{ item.regMemName }}</td>
            <td>{{ item.viewCnt ?? 0 }}</td>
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
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Board from '~/models/board'

const route = useRoute()
const router = useRouter()
const boardSeq = computed(() => Number(route.params.boardSeq))
const boardName = ref('게시판')
const list = ref<any[]>([])
const currentPage = ref(1)
const totalCnt = ref(0)
const pageSize = 20
const search = reactive({ title: '' })

const totalPages = computed(() => Math.ceil(totalCnt.value / pageSize) || 1)

const formatDate = (d: any) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })
}

const load = async () => {
  currentPage.value = 1
  await fetchList()
}

const fetchList = async () => {
  const res = await Board.listPosts({ boardSeq: boardSeq.value, title: search.title, page: currentPage.value, size: pageSize })
  list.value = res.list ?? []
  totalCnt.value = res.page?.totalCnt ?? 0
  if (list.value.length > 0) boardName.value = list.value[0].boardName ?? boardName.value
}

const changePage = async (p: number) => { currentPage.value = p; await fetchList() }

const goView = (postSeq: number) => router.push({ name: 'BoardPostDetail', params: { boardSeq: boardSeq.value, postSeq } })
const goAdd = () => router.push({ name: 'BoardPostAdd', params: { boardSeq: boardSeq.value } })

watch(boardSeq, () => load())
onMounted(async () => {
  const res = await Board.getBoard(boardSeq.value)
  if (res.item) boardName.value = res.item.boardName
  await fetchList()
})
</script>

<style scoped>
.page-wrap { padding: 24px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-title { font-size: 20px; font-weight: 600; }
.search-bar { display: flex; gap: 8px; margin-bottom: 16px; }
.search-inp { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; width: 220px; }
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
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
</style>
