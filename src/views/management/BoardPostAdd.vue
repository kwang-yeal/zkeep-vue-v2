<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">{{ isEdit ? '게시글 수정' : '게시글 작성' }}</h2>
    </div>

    <div class="form-card">
      <!-- 제목 -->
      <div class="form-row">
        <label class="form-label">제목 <span class="req">*</span></label>
        <input v-model="form.title" class="form-inp" placeholder="제목을 입력하세요" />
      </div>

      <!-- 본문 -->
      <div class="form-row">
        <label class="form-label">본문 <span class="req">*</span></label>
        <div class="editor-wrap">
          <BoardEditor v-model="form.content" :minHeight="'320px'" />
        </div>
      </div>

      <!-- 첨부파일 -->
      <div class="form-row">
        <label class="form-label">첨부파일</label>
        <div class="attach-wrap">
          <label class="btn-file-select">
            <input type="file" multiple ref="fileInput" @change="handleFileChange" style="display:none" />
            파일 선택
          </label>
          <span class="attach-hint">이미지, PDF, 엑셀 등 파일 첨부 가능</span>

          <div v-if="pendingFiles.length > 0" class="file-list">
            <div v-for="(pf, idx) in pendingFiles" :key="idx" class="file-item">
              <span v-if="isImage(pf.file.type)" class="file-icon">🖼</span>
              <span v-else class="file-icon">📎</span>
              <span class="file-name">{{ pf.file.name }}</span>
              <span class="file-size">{{ formatSize(pf.file.size) }}</span>
              <span v-if="pf.uploading" class="file-status uploading">업로드 중...</span>
              <span v-else-if="pf.fileSeq" class="file-status done">완료</span>
              <span v-else-if="pf.error" class="file-status error">실패</span>
              <button class="btn-remove" @click="removeFile(idx)">×</button>
            </div>
          </div>

          <!-- 이미지 미리보기 -->
          <div v-if="imagePreviews.length > 0" class="img-previews">
            <div v-for="(p, i) in imagePreviews" :key="i" class="img-preview-wrap">
              <img :src="p.src" class="img-preview" />
              <span class="img-name">{{ p.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 공유 대상 -->
      <div class="form-row">
        <label class="form-label">공유 대상</label>
        <div class="target-wrap">
          <div class="target-radio-group">
            <label class="radio-label">
              <input type="radio" v-model="targetMode" value="all" /> 전체 직원
            </label>
            <label class="radio-label">
              <input type="radio" v-model="targetMode" value="individual" /> 개별 선택
            </label>
          </div>

          <div v-if="targetMode === 'individual'" class="member-select-wrap">
            <div class="member-list-header">
              <span class="member-count">{{ memberList.length }}명 중 {{ selectedMemSeqs.length }}명 선택</span>
              <button class="btn-xs" @click="toggleAll">{{ selectedMemSeqs.length === memberList.length ? '전체 해제' : '전체 선택' }}</button>
            </div>
            <div class="member-list">
              <button
                v-for="m in memberList" :key="m.memSeq"
                type="button"
                class="member-item"
                :class="{ selected: selectedMemSeqs.includes(m.memSeq) }"
                @click="toggleMember(m.memSeq)"
              >
                <span class="mem-label">{{ m.memName }}{{ m.deptName ? ' / ' + m.deptName : '' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 알림 발송 -->
      <div class="form-row">
        <label class="form-label">알림 발송</label>
        <label class="check-label">
          <input type="checkbox" v-model="form.notifYn" true-value="Y" false-value="N" />
          공유 대상에게 알림 발송
        </label>
      </div>
      <div v-if="form.notifYn === 'Y' && targetMode === 'individual' && selectedMemSeqs.length === 0" class="warn-msg">
        알림을 발송하려면 공유 대상자를 1명 이상 선택해주세요.
      </div>

      <div class="form-actions">
        <button class="btn-primary" @click="submit" :disabled="submitting">{{ isEdit ? '수정' : '등록' }}</button>
        <button class="btn-outline" @click="goBack">취소</button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { util } from '~/global'
import Board from '~/models/board'
import BoardEditor from '~/components/BoardEditor.vue'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.query.postSeq)
const boardSeq = computed(() => Number(route.params.boardSeq))

const form = reactive({ postSeq: null as number | null, title: '', content: '', notifYn: 'N' })

const fileInput = ref<HTMLInputElement | null>(null)
const pendingFiles = ref<{ file: File; fileSeq: number | null; uploading: boolean; error: boolean }[]>([])
const imagePreviews = ref<{ src: string; name: string }[]>([])

const memberList = ref<any[]>([])
const selectedMemSeqs = ref<number[]>([])
const targetMode = ref<'all' | 'individual'>('all')
const submitting = ref(false)

const isImage = (type: string) => type.startsWith('image/')
const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)}KB` : `${(bytes / (1024 * 1024)).toFixed(1)}MB`

const toggleAll = () => {
  if (selectedMemSeqs.value.length === memberList.value.length) {
    selectedMemSeqs.value = []
  } else {
    selectedMemSeqs.value = memberList.value.map((m: any) => m.memSeq)
  }
}

const toggleMember = (memSeq: number) => {
  const idx = selectedMemSeqs.value.indexOf(memSeq)
  if (idx === -1) selectedMemSeqs.value.push(memSeq)
  else selectedMemSeqs.value.splice(idx, 1)
}

const handleFileChange = async (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files) return
  const files = Array.from(input.files)
  input.value = ''

  for (const file of files) {
    const pf = { file, fileSeq: null as number | null, uploading: true, error: false }
    pendingFiles.value.push(pf)
    const idx = pendingFiles.value.length - 1

    if (isImage(file.type)) {
      const reader = new FileReader()
      reader.onload = (ev) => imagePreviews.value.push({ src: ev.target?.result as string, name: file.name })
      reader.readAsDataURL(file)
    }

    try {
      const fd = new FormData()
      fd.append('files', file)
      const res = await Board.uploadPostFiles(fd)
      const info = res.files?.[0]
      if (info?.fileSeq) {
        pendingFiles.value[idx].fileSeq = info.fileSeq
      } else {
        pendingFiles.value[idx].error = true
      }
    } catch {
      pendingFiles.value[idx].error = true
    } finally {
      pendingFiles.value[idx].uploading = false
    }
  }
}

const removeFile = (idx: number) => {
  const pf = pendingFiles.value[idx]
  if (isImage(pf.file.type)) {
    imagePreviews.value = imagePreviews.value.filter(p => p.name !== pf.file.name)
  }
  pendingFiles.value.splice(idx, 1)
}

const goBack = () => router.push({ name: 'BoardPost', params: { boardSeq: boardSeq.value } })

const submit = async () => {
  if (!form.title.trim() || !form.content.trim()) { alert('제목과 내용을 입력해주세요.'); return }
  if (form.notifYn === 'Y' && targetMode.value === 'individual' && selectedMemSeqs.value.length === 0) {
    alert('알림을 발송하려면 공유 대상자를 1명 이상 선택해주세요.')
    return
  }

  const uploadingCount = pendingFiles.value.filter(pf => pf.uploading).length
  if (uploadingCount > 0) { alert('파일 업로드 중입니다. 잠시 후 다시 시도해주세요.'); return }

  const fileSeqs = pendingFiles.value.filter(pf => pf.fileSeq).map(pf => pf.fileSeq)
  const targetMemSeqs = targetMode.value === 'individual' ? selectedMemSeqs.value : []

  submitting.value = true
  try {
    if (isEdit.value) {
      await Board.updatePost({ ...form })
    } else {
      await Board.addPost({ boardSeq: boardSeq.value, ...form, targetMemSeqs, fileSeqs })
    }
    alert(isEdit.value ? '수정되었습니다.' : '등록되었습니다.')
    goBack()
  } catch {
    alert('저장에 실패했습니다.')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    const res = await util.get('/api/v1/member/list', { pageSize: 200, memStat: '02' })
    memberList.value = res.memberList ?? []
  } catch {}

  if (isEdit.value) {
    const res = await Board.getPost(Number(route.query.postSeq))
    const item = res.item
    if (item) { form.postSeq = item.postSeq; form.title = item.title; form.content = item.content }
  }
})
</script>

<style scoped>
.page-wrap { padding: 24px; max-width: 860px; }
.page-hd { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.form-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.form-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 20px; }
.form-label { width: 90px; font-size: 13px; font-weight: 600; padding-top: 6px; flex-shrink: 0; }
.req { color: #ff4d4f; }
.form-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.editor-wrap { flex: 1; }

/* 첨부파일 */
.attach-wrap { flex: 1; }
.btn-file-select { display: inline-block; border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-file-select:hover { background: #f5f5f5; }
.attach-hint { font-size: 12px; color: #999; margin-left: 8px; }
.file-list { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
.file-item { display: flex; align-items: center; gap: 8px; padding: 6px 10px; background: #fafafa; border-radius: 4px; font-size: 13px; border: 1px solid #f0f0f0; }
.file-icon { font-size: 14px; }
.file-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.file-size { color: #999; font-size: 11px; flex-shrink: 0; }
.file-status { font-size: 11px; flex-shrink: 0; }
.file-status.uploading { color: #fa8c16; }
.file-status.done { color: #52c41a; }
.file-status.error { color: #ff4d4f; }
.btn-remove { border: none; background: none; cursor: pointer; color: #999; font-size: 16px; padding: 0 2px; flex-shrink: 0; }
.img-previews { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 12px; }
.img-preview-wrap { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.img-preview { width: 80px; height: 80px; object-fit: cover; border-radius: 4px; border: 1px solid #e8e8e8; }
.img-name { font-size: 10px; color: #888; max-width: 80px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* 공유 대상 */
.target-wrap { flex: 1; }
.target-radio-group { display: flex; gap: 20px; margin-bottom: 10px; }
.radio-label { display: flex; align-items: center; gap: 5px; font-size: 13px; cursor: pointer; white-space: nowrap; }
.member-select-wrap { border: 1px solid #e8e8e8; border-radius: 6px; padding: 10px 12px; }
.member-list-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.member-count { font-size: 12px; color: #888; }
.member-list { display: flex; flex-wrap: wrap; gap: 6px; max-height: 200px; overflow-y: auto; }
.member-item {
  display: inline-flex; align-items: center;
  padding: 5px 12px;
  border: 1px solid #d9d9d9; border-radius: 20px;
  background: #fff; color: #555;
  font-size: 13px; cursor: pointer;
  white-space: nowrap; max-width: 180px;
  overflow: hidden; text-overflow: ellipsis;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}
.member-item:hover { background: #fff7f0; border-color: #ffb86b; }
.member-item.selected { background: #fff3e6; border-color: #ff8c00; color: #cc6a00; font-weight: 500; }
.mem-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.btn-xs { border: 1px solid #d9d9d9; background: #fff; border-radius: 3px; padding: 2px 8px; font-size: 11px; cursor: pointer; }

/* 알림 */
.check-label { display: flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; padding-top: 4px; white-space: nowrap; }
.warn-msg { margin-left: 102px; margin-top: -12px; font-size: 12px; color: #ff4d4f; margin-bottom: 8px; }

.form-actions { display: flex; gap: 8px; margin-top: 24px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }
.btn-primary:disabled { background: #aaa; cursor: not-allowed; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }
</style>
