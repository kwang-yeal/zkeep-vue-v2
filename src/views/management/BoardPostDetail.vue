<template>
  <div class="page-wrap">
    <div class="page-hd">
      <button class="btn-back" @click="goBack">← 목록</button>
      <div class="hd-actions" v-if="canEdit">
        <button class="btn-outline-sm" @click="goEdit">수정</button>
        <button class="btn-danger-sm" @click="handleDelete">삭제</button>
      </div>
    </div>

    <div v-if="item" class="post-detail">
      <div class="post-meta">
        <h1 class="post-title">{{ item.title }}</h1>
        <div class="meta-info">
          <span>{{ item.regMemName }}</span>
          <span>{{ formatDate(item.regDtm) }}</span>
          <span>조회 {{ item.viewCnt ?? 0 }}</span>
        </div>
      </div>
      <div class="post-content" v-html="item.content"></div>

      <!-- 첨부파일 -->
      <div v-if="item.files && item.files.length > 0" class="attach-section">
        <h3 class="attach-title">첨부파일 ({{ item.files.length }}개)</h3>
        <div class="attach-list">
          <a v-for="f in item.files" :key="f.fileSeq"
            :href="f.fileName" target="_blank" download class="attach-item">
            <span v-if="isImage(f.fileType)" class="attach-icon">🖼</span>
            <span v-else class="attach-icon">📎</span>
            <span class="attach-name">{{ f.origName }}</span>
            <span class="attach-size">{{ formatSize(f.fileSize) }}</span>
          </a>
        </div>
        <!-- 이미지 미리보기 -->
        <div v-if="imageFiles.length > 0" class="img-previews">
          <a v-for="f in imageFiles" :key="f.fileSeq"
            :href="f.fileName" target="_blank">
            <img :src="f.fileName" class="img-thumb" :alt="f.origName" />
          </a>
        </div>
      </div>

      <div class="comment-section">
        <h3 class="comment-title">댓글 {{ item.comments?.length ?? 0 }}개</h3>
        <div v-for="c in item.comments" :key="c.commentSeq" class="comment-item">
          <div class="comment-author">{{ c.regMemName }}</div>
          <div class="comment-content">{{ c.content }}</div>
          <div class="comment-date">{{ formatDate(c.regDtm) }}</div>
        </div>
        <div class="comment-form">
          <textarea v-model="newComment" class="comment-inp" rows="2" placeholder="댓글을 입력하세요"></textarea>
          <button class="btn-primary-sm" @click="submitComment">등록</button>
        </div>
      </div>
    </div>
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

const isImage = (type: string) => type?.startsWith('image/')
const formatSize = (bytes: number) => !bytes ? '' : bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)}KB` : `${(bytes / (1024 * 1024)).toFixed(1)}MB`
const imageFiles = computed(() => (item.value?.files ?? []).filter((f: any) => isImage(f.fileType)))

const loginUser = computed(() => store.getters['getUser'])
const memSeq = computed(() => loginUser.value?.memSeq)
const memType = computed(() => loginUser.value?.memType)
const isAdmin = computed(() => ['09', '10'].includes(memType.value))
const canEdit = computed(() =>
  item.value && (isAdmin.value || String(item.value.regMemSeq) === String(memSeq.value))
)

const formatDate = (d: any) => d ? new Date(d).toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'

const load = async () => {
  const res = await Board.getPost(Number(route.params.postSeq))
  item.value = res.item
}

const goBack = () => router.push({ name: 'BoardPost', params: { boardSeq: route.params.boardSeq } })
const goEdit = () => router.push({ name: 'BoardPostAdd', params: { boardSeq: route.params.boardSeq }, query: { postSeq: route.params.postSeq } })

const handleDelete = async () => {
  if (!confirm('삭제하시겠습니까?')) return
  await Board.deletePost(Number(route.params.postSeq))
  goBack()
}

const submitComment = async () => {
  if (!newComment.value.trim()) return
  await Board.addPostComment({ postSeq: Number(route.params.postSeq), content: newComment.value })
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
.post-detail { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.post-meta { border-bottom: 1px solid #f0f0f0; padding-bottom: 16px; margin-bottom: 20px; }
.post-title { font-size: 20px; font-weight: 600; margin-bottom: 10px; }
.meta-info { display: flex; gap: 16px; font-size: 13px; color: #888; }
.post-content { font-size: 14px; line-height: 1.8; min-height: 100px; }
</style>
<style>
.post-content p { margin: 0 0 0.5em; }
.post-content h1 { font-size: 1.6em; font-weight: 700; margin: 0.6em 0 0.3em; }
.post-content h2 { font-size: 1.3em; font-weight: 700; margin: 0.6em 0 0.3em; }
.post-content h3 { font-size: 1.1em; font-weight: 700; margin: 0.5em 0 0.2em; }
.post-content ul { padding-left: 1.4em; margin: 0.3em 0; }
.post-content ol { padding-left: 1.4em; margin: 0.3em 0; }
.post-content blockquote { border-left: 3px solid #d9d9d9; margin: 0.5em 0; padding: 4px 12px; color: #777; }
.post-content pre { background: #f5f5f5; border-radius: 4px; padding: 10px 14px; font-family: monospace; font-size: 13px; }
.post-content code { background: #f0f0f0; border-radius: 3px; padding: 1px 5px; font-size: 12px; }
.post-content hr { border: none; border-top: 2px solid #e8e8e8; margin: 1em 0; }
.post-content img { max-width: 100%; height: auto; border-radius: 4px; display: block; margin: 8px 0; }
.post-content a { color: #1890ff; text-decoration: underline; }
</style>
<style scoped>
.comment-section { margin-top: 32px; border-top: 1px solid #f0f0f0; padding-top: 20px; }
.comment-title { font-size: 15px; font-weight: 600; margin-bottom: 16px; }
.comment-item { padding: 12px; background: #fafafa; border-radius: 6px; margin-bottom: 8px; }
.comment-author { font-size: 13px; font-weight: 600; margin-bottom: 4px; }
.comment-content { font-size: 14px; }
.comment-date { font-size: 12px; color: #999; margin-top: 4px; }
.comment-form { display: flex; gap: 8px; margin-top: 12px; }
.attach-section { margin-top: 24px; padding-top: 20px; border-top: 1px solid #f0f0f0; }
.attach-title { font-size: 14px; font-weight: 600; margin-bottom: 10px; color: #555; }
.attach-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 12px; }
.attach-item { display: flex; align-items: center; gap: 8px; padding: 7px 10px; background: #fafafa; border-radius: 4px; border: 1px solid #f0f0f0; font-size: 13px; text-decoration: none; color: #333; }
.attach-item:hover { background: #e6f7ff; border-color: #91d5ff; }
.attach-icon { font-size: 14px; }
.attach-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.attach-size { color: #999; font-size: 11px; flex-shrink: 0; }
.img-previews { display: flex; gap: 10px; flex-wrap: wrap; }
.img-thumb { width: 100px; height: 100px; object-fit: cover; border-radius: 4px; border: 1px solid #e8e8e8; cursor: pointer; }
.comment-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 8px; resize: vertical; font-size: 13px; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-outline-sm { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-danger-sm { background: #ff4d4f; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
</style>
