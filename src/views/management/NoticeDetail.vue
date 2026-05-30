<template>
  <div class="page-wrap">
    <div class="page-hd">
      <button class="btn-back" @click="goBack">← 목록</button>
      <div class="hd-actions" v-if="isInner && canEdit">
        <button class="btn-outline-sm" @click="goEdit">수정</button>
        <button class="btn-danger-sm" @click="handleDelete">삭제</button>
      </div>
    </div>

    <div v-if="item" class="notice-detail">
      <div class="notice-meta">
        <div class="meta-row">
          <span class="badge-type" :class="isInner ? 'inner' : 'zkeep'">{{ isInner ? '내부공지' : '지킴E 공지' }}</span>
          <span v-if="item.cateName || item.impYn === 'Y'" class="badge-cate">{{ item.cateName }}</span>
          <span v-if="item.impYn === 'Y'" class="badge-imp">중요</span>
        </div>
        <h1 class="notice-title">
          <span v-if="item.pinYn === 'Y'" class="pin-icon">📌 </span>
          {{ item.title }}
        </h1>
        <div class="meta-info">
          <span>작성자: {{ item.adminId || item.regMemName }}</span>
          <span>등록일: {{ formatDate(item.regDtm) }}</span>
          <span>조회: {{ item.viewCnt ?? 0 }}</span>
        </div>
      </div>

      <div class="notice-content" v-html="item.content"></div>

      <!-- 댓글 (내부공지만) -->
      <div v-if="isInner" class="comment-section">
        <h3 class="comment-title">댓글 {{ item.comments?.length ?? 0 }}개</h3>
        <div v-for="c in item.comments" :key="c.commentSeq" class="comment-item">
          <div class="comment-author">{{ c.regMemName }}</div>
          <div class="comment-content">{{ c.content }}</div>
          <div class="comment-date">{{ formatDate(c.regDtm) }}</div>
        </div>
        <div class="comment-form">
          <textarea v-model="newComment" class="comment-inp" placeholder="댓글을 입력하세요" rows="2"></textarea>
          <button class="btn-primary-sm" @click="submitComment">등록</button>
        </div>
      </div>
    </div>

    <div v-else class="empty-cell">내용을 불러오는 중...</div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import Board from '~/models/board'

const route = useRoute()
const router = useRouter()
const store = useStore()
const item = ref<any>(null)
const newComment = ref('')

const isInner = computed(() => route.params.noticeType === 'inner')
const loginUser = computed(() => store.getters['getUser'])
const memSeq = computed(() => loginUser.value?.memSeq)
const memType = computed(() => loginUser.value?.memType)
const isAdmin = computed(() => ['09', '10'].includes(memType.value))
const canEdit = computed(() =>
  item.value && (isAdmin.value || String(item.value.regMemSeq) === String(memSeq.value))
)

const formatDate = (d: any) => {
  if (!d) return '-'
  return new Date(d).toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const load = async () => {
  try {
    if (isInner.value) {
      const res = await Board.getInnerNotice(Number(route.params.noticeSeq))
      item.value = res.item
    } else {
      const res = await Board.getZkeepNotice(Number(route.params.noticeSeq))
      item.value = res.item
    }
  } catch (e) {
    console.error(e)
  }
}

const goBack = () => {
  router.push({ name: 'ManagementNotice' })
}

const goEdit = () => {
  router.push({ name: 'NoticeAdd', query: { noticeSeq: route.params.noticeSeq } })
}

const handleDelete = async () => {
  if (!confirm('삭제하시겠습니까?')) return
  await Board.deleteInnerNotice(Number(route.params.noticeSeq))
  router.push({ name: 'ManagementNotice' })
}

const submitComment = async () => {
  if (!newComment.value.trim()) return
  await Board.addNoticeComment({
    noticeSeq: Number(route.params.noticeSeq),
    content: newComment.value,
  })
  newComment.value = ''
  await load()
}

onMounted(load)
</script>

<style scoped>
.page-wrap { padding: 24px; max-width: 900px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.btn-back { background: none; border: none; font-size: 14px; cursor: pointer; color: #1890ff; }
.hd-actions { display: flex; gap: 8px; }
.notice-detail { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.notice-meta { border-bottom: 1px solid #f0f0f0; padding-bottom: 16px; margin-bottom: 20px; }
.meta-row { display: flex; gap: 8px; margin-bottom: 10px; }
.badge-type { font-size: 11px; padding: 2px 8px; border-radius: 10px; }
.badge-type.zkeep { background: #e6f7ff; color: #1890ff; }
.badge-type.inner { background: #f6ffed; color: #52c41a; }
.badge-cate { font-size: 11px; padding: 2px 8px; border-radius: 10px; background: #fafafa; border: 1px solid #d9d9d9; }
.badge-imp { background: #ff4d4f; color: #fff; font-size: 10px; padding: 2px 6px; border-radius: 3px; }
.notice-title { font-size: 20px; font-weight: 600; margin-bottom: 10px; }
.pin-icon { font-size: 16px; }
.meta-info { display: flex; gap: 16px; font-size: 13px; color: #888; }
.notice-content { font-size: 14px; line-height: 1.8; min-height: 120px; }
.comment-section { margin-top: 32px; border-top: 1px solid #f0f0f0; padding-top: 20px; }
.comment-title { font-size: 15px; font-weight: 600; margin-bottom: 16px; }
.comment-item { padding: 12px; background: #fafafa; border-radius: 6px; margin-bottom: 8px; }
.comment-author { font-size: 13px; font-weight: 600; margin-bottom: 4px; }
.comment-content { font-size: 14px; }
.comment-date { font-size: 12px; color: #999; margin-top: 4px; }
.comment-form { display: flex; gap: 8px; margin-top: 12px; }
.comment-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 8px; resize: vertical; font-size: 13px; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-danger-sm { background: #ff4d4f; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.empty-cell { text-align: center; padding: 60px; color: #999; }
</style>
