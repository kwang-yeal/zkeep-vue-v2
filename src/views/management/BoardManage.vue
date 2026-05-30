<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">게시판 관리</h2>
      <button v-if="canManage" class="btn-primary-sm" @click="openAdd">게시판 추가</button>
    </div>

    <div v-if="!isPlanMax" class="plan-notice">
      게시판 관리는 MAX 플랜 전용 기능입니다.
    </div>
    <div v-else-if="!isAdminRole" class="plan-notice">
      게시판 관리는 대표계정 또는 대표관리자만 접근할 수 있습니다.
    </div>

    <div v-else-if="canManage">
      <div class="board-list">
        <div v-for="board in boards" :key="board.boardSeq" class="board-card">
          <div class="board-card-hd">
            <span class="board-name">{{ board.boardName }}</span>
            <div class="board-actions" v-if="canManage">
              <button class="btn-xs" @click="openEdit(board)">수정</button>
              <button class="btn-xs btn-danger" @click="handleDelete(board.boardSeq)">삭제</button>
            </div>
          </div>
          <div class="board-card-body">
            <span class="board-meta">게시글: {{ board.postCnt }}개</span>
            <span class="board-meta">읽기: {{ permLabel(board.readPerm) }}</span>
            <span class="board-meta">쓰기: {{ permLabel(board.writePerm) }}</span>
            <span class="board-meta">댓글: {{ board.commentYn === 'Y' ? '허용' : '불허' }}</span>
            <span :class="['board-stat', board.useYn === 'Y' ? 'on' : 'off']">{{ board.useYn === 'Y' ? '사용중' : '비활성' }}</span>
          </div>
        </div>
        <div v-if="boards.length === 0" class="empty-cell">등록된 게시판이 없습니다.</div>
      </div>
    </div>

    <!-- 추가/수정 모달 -->
    <div v-if="modal.show" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h3 class="modal-title">{{ modal.isEdit ? '게시판 수정' : '게시판 추가' }}</h3>
        <div class="form-row"><label>게시판명 *</label><input v-model="form.boardName" class="form-inp" /></div>
        <div class="form-row"><label>설명</label><input v-model="form.boardDesc" class="form-inp" /></div>
        <div class="form-row">
          <label>사용 여부</label>
          <select v-model="form.useYn" class="form-sel">
            <option value="Y">사용</option><option value="N">비활성</option>
          </select>
        </div>
        <div class="form-row">
          <label>읽기 권한</label>
          <select v-model="form.readPerm" class="form-sel">
            <option v-for="p in permOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </div>
        <div class="form-row">
          <label>쓰기 권한</label>
          <select v-model="form.writePerm" class="form-sel">
            <option v-for="p in permOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
        </div>
        <div class="form-row">
          <label>옵션</label>
          <div class="check-group">
            <label><input type="checkbox" v-model="form.commentYn" true-value="Y" false-value="N" /> 댓글 허용</label>
            <label><input type="checkbox" v-model="form.attachYn" true-value="Y" false-value="N" /> 첨부파일 허용</label>
            <label><input type="checkbox" v-model="form.notifYn" true-value="Y" false-value="N" /> 알림 사용</label>
          </div>
        </div>
        <div class="form-row"><label>노출 순서</label><input v-model.number="form.sortOrder" type="number" class="form-inp-sm" /></div>
        <div class="modal-actions">
          <button class="btn-primary" @click="submitForm">{{ modal.isEdit ? '수정' : '등록' }}</button>
          <button class="btn-outline" @click="closeModal">취소</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import Board from '~/models/board'

const store = useStore()
const boards = ref<any[]>([])

const planType = computed(() => store.getters['getCompany']?.planType ?? 'FREE')
const isPlanMax = computed(() => planType.value === 'MAX')
const memType = computed(() => store.getters['getUser']?.memType)
const isAdminRole = computed(() => ['09', '10'].includes(memType.value))
const canManage = computed(() => isPlanMax.value && isAdminRole.value)

const permOptions = [
  { value: 'ALL', label: '전체 직원' },
  { value: 'ADMIN', label: '관리자만' },
  { value: 'TEAM', label: '특정 팀' },
  { value: 'MEMBER', label: '특정 직원' },
]

const permLabel = (p: string) => permOptions.find(o => o.value === p)?.label ?? p

const modal = reactive({ show: false, isEdit: false })
const form = reactive({
  boardSeq: null as number | null,
  boardName: '',
  boardDesc: '',
  useYn: 'Y',
  readPerm: 'ALL',
  writePerm: 'ALL',
  commentYn: 'Y',
  attachYn: 'Y',
  notifYn: 'N',
  sortOrder: 0,
})

const openAdd = () => {
  Object.assign(form, { boardSeq: null, boardName: '', boardDesc: '', useYn: 'Y', readPerm: 'ALL', writePerm: 'ALL', commentYn: 'Y', attachYn: 'Y', notifYn: 'N', sortOrder: 0 })
  modal.isEdit = false
  modal.show = true
}

const openEdit = (board: any) => {
  Object.assign(form, { ...board })
  modal.isEdit = true
  modal.show = true
}

const closeModal = () => { modal.show = false }

const submitForm = async () => {
  if (!form.boardName.trim()) { alert('게시판명을 입력하세요.'); return }
  if (modal.isEdit) {
    await Board.updateBoard({ ...form })
  } else {
    await Board.addBoard({ ...form })
  }
  closeModal()
  await load()
}

const handleDelete = async (boardSeq: number) => {
  if (!confirm('삭제하시겠습니까?')) return
  await Board.deleteBoard(boardSeq)
  await load()
}

const load = async () => {
  const res = await Board.listBoards()
  boards.value = res.list ?? []
}

onMounted(load)
</script>

<style scoped>
.page-wrap { padding: 24px; }
.page-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.plan-notice { padding: 40px; text-align: center; color: #888; background: #fafafa; border-radius: 8px; font-size: 14px; }
.board-list { display: flex; flex-direction: column; gap: 12px; }
.board-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 16px 20px; }
.board-card-hd { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.board-name { font-size: 16px; font-weight: 600; }
.board-actions { display: flex; gap: 6px; }
.board-card-body { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: #666; }
.board-meta::before { content: ''; }
.board-stat { font-size: 11px; padding: 2px 8px; border-radius: 10px; }
.board-stat.on { background: #f6ffed; color: #52c41a; }
.board-stat.off { background: #fafafa; color: #999; }
.empty-cell { padding: 40px; text-align: center; color: #999; background: #fafafa; border-radius: 8px; }
.btn-primary-sm { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 6px 14px; font-size: 13px; cursor: pointer; }
.btn-xs { border: 1px solid #d9d9d9; background: #fff; border-radius: 3px; padding: 3px 10px; font-size: 12px; cursor: pointer; }
.btn-xs.btn-danger { border-color: #ff4d4f; color: #ff4d4f; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.45); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal { background: #fff; border-radius: 8px; padding: 28px; width: 480px; max-height: 90vh; overflow-y: auto; }
.modal-title { font-size: 16px; font-weight: 600; margin-bottom: 20px; }
.form-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px; font-size: 13px; }
.form-row label { width: 90px; padding-top: 6px; flex-shrink: 0; }
.form-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; }
.form-inp-sm { width: 80px; border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 10px; font-size: 13px; }
.form-sel { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; }
.check-group { display: flex; gap: 14px; padding-top: 4px; }
.check-group label { display: flex; align-items: center; gap: 4px; cursor: pointer; width: auto; }
.modal-actions { display: flex; gap: 8px; margin-top: 20px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 20px; font-size: 13px; cursor: pointer; }
</style>
