<template>
  <div class="page-wrap">
    <div class="page-hd">
      <h2 class="page-title">{{ isEdit ? '공지 수정' : '공지 작성' }}</h2>
    </div>

    <div class="form-card">
      <div class="form-row">
        <label class="form-label">카테고리</label>
        <div class="cate-row">
          <select v-model="form.cateCode" class="form-sel">
            <option value="">선택</option>
            <option v-for="c in cateOptions" :key="c.cateSeq" :value="String(c.cateSeq)">{{ c.cateName }}</option>
          </select>
          <button class="btn-cate-manage" @click="openCateModal">카테고리 관리</button>
        </div>
      </div>

      <div class="form-row">
        <label class="form-label">제목 <span class="req">*</span></label>
        <input v-model="form.title" class="form-inp" placeholder="제목을 입력하세요" />
      </div>

      <div class="form-row">
        <label class="form-label">본문 <span class="req">*</span></label>
        <div class="editor-wrap">
          <BoardEditor v-model="form.content" :minHeight="'300px'" />
        </div>
      </div>

      <div class="form-row">
        <label class="form-label">게시 여부</label>
        <select v-model="form.pubYn" class="form-sel-sm">
          <option value="Y">공개</option>
          <option value="N">비공개</option>
        </select>
      </div>

      <div class="form-row">
        <label class="form-label">옵션</label>
        <div class="check-group">
          <label><input type="checkbox" v-model="form.impYn" true-value="Y" false-value="N" /> 중요공지</label>
          <label><input type="checkbox" v-model="form.pinYn" true-value="Y" false-value="N" /> 상단 고정</label>
          <label><input type="checkbox" v-model="form.notifYn" true-value="Y" false-value="N" /> 알림 발송</label>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn-primary" @click="submit">{{ isEdit ? '수정' : '등록' }}</button>
        <button class="btn-outline" @click="goBack">취소</button>
      </div>
    </div>

    <!-- 카테고리 관리 모달 -->
    <div v-if="cateModal" class="modal-overlay" @click.self="cateModal = false">
      <div class="modal-box">
        <div class="modal-hd">
          <span class="modal-title">카테고리 관리</span>
          <button class="modal-close" @click="cateModal = false">×</button>
        </div>
        <div class="modal-body">
          <table class="cate-table">
            <colgroup>
              <col />
              <col style="width: 90px" />
              <col style="width: 170px" />
            </colgroup>
            <thead>
              <tr><th>카테고리명</th><th>상태</th><th>관리</th></tr>
            </thead>
            <tbody>
              <tr v-for="c in allCates" :key="c.cateSeq">
                <td>
                  <template v-if="editingCate?.cateSeq === c.cateSeq">
                    <input v-model="editingCate.cateName" class="cate-inp" @keyup.enter="saveCate" />
                  </template>
                  <template v-else>
                    <span :class="{ disabled: c.useYn === 'N' }">{{ c.cateName }}</span>
                  </template>
                </td>
                <td>
                  <span :class="['use-badge', c.useYn === 'Y' ? 'active' : 'inactive']">
                    {{ c.useYn === 'Y' ? '사용중' : '사용중지' }}
                  </span>
                </td>
                <td>
                  <div class="cate-actions">
                    <template v-if="editingCate?.cateSeq === c.cateSeq">
                      <button class="btn-act btn-act-primary" @click="saveCate">저장</button>
                      <button class="btn-act" @click="editingCate = null">취소</button>
                    </template>
                    <template v-else>
                      <button class="btn-act" @click="startEdit(c)">수정</button>
                      <button class="btn-act" @click="toggleCateUse(c)">{{ c.useYn === 'Y' ? '중지' : '복원' }}</button>
                      <button class="btn-act btn-act-danger" @click="deleteCate(c)">삭제</button>
                    </template>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          <div class="cate-add-row">
            <input v-model="newCateName" class="cate-inp" placeholder="새 카테고리명 입력" @keyup.enter="addCate" />
            <button class="btn-add" @click="addCate">추가</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Board from '~/models/board'
import BoardEditor from '~/components/BoardEditor.vue'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.query.noticeSeq)

const form = reactive({
  noticeSeq: null as number | null,
  title: '',
  content: '',
  cateCode: '',
  pubYn: 'Y',
  impYn: 'N',
  pinYn: 'N',
  notifYn: 'N',
})

const cateOptions = ref<any[]>([])
const allCates = ref<any[]>([])
const cateModal = ref(false)
const editingCate = ref<any>(null)
const newCateName = ref('')

const loadActiveCates = async () => {
  const res = await Board.listActiveNoticeCates()
  cateOptions.value = res.list ?? []
}

const loadAllCates = async () => {
  const res = await Board.listNoticeCates()
  allCates.value = res.list ?? []
}

const openCateModal = async () => {
  await loadAllCates()
  cateModal.value = true
}

const startEdit = (c: any) => {
  editingCate.value = { ...c }
}

const saveCate = async () => {
  if (!editingCate.value?.cateName?.trim()) return
  await Board.updateNoticeCate({
    cateSeq: editingCate.value.cateSeq,
    cateName: editingCate.value.cateName.trim(),
    useYn: editingCate.value.useYn,
  })
  editingCate.value = null
  await loadAllCates()
  await loadActiveCates()
}

const toggleCateUse = async (c: any) => {
  await Board.updateNoticeCate({
    cateSeq: c.cateSeq,
    cateName: c.cateName,
    useYn: c.useYn === 'Y' ? 'N' : 'Y',
  })
  await loadAllCates()
  await loadActiveCates()
}

const deleteCate = async (c: any) => {
  const msg = `"${c.cateName}" 카테고리를 삭제하시겠습니까?\n사용 중인 게시글이 있으면 사용중지 처리됩니다.`
  if (!confirm(msg)) return
  await Board.deleteNoticeCate(c.cateSeq)
  await loadAllCates()
  await loadActiveCates()
}

const addCate = async () => {
  if (!newCateName.value.trim()) return
  await Board.addNoticeCate({ cateName: newCateName.value.trim() })
  newCateName.value = ''
  await loadAllCates()
  await loadActiveCates()
}

const goBack = () => router.push({ name: 'ManagementNotice' })

const submit = async () => {
  if (!form.title.trim() || !form.content.trim()) {
    alert('제목과 내용을 입력해주세요.')
    return
  }
  try {
    if (isEdit.value) {
      await Board.updateInnerNotice({ ...form })
      alert('수정되었습니다.')
    } else {
      await Board.addInnerNotice({ ...form })
      alert('등록되었습니다.')
    }
    goBack()
  } catch (e) {
    alert('저장에 실패했습니다.')
  }
}

onMounted(async () => {
  await loadActiveCates()

  if (isEdit.value) {
    const res = await Board.getInnerNotice(Number(route.query.noticeSeq))
    const item = res.item
    if (item) {
      form.noticeSeq = item.noticeSeq
      form.title = item.title
      form.content = item.content
      form.cateCode = item.cateCode ?? ''
      form.pubYn = item.pubYn ?? 'Y'
      form.impYn = item.impYn ?? 'N'
      form.pinYn = item.pinYn ?? 'N'
      form.notifYn = item.notifYn ?? 'N'
    }
  }
})
</script>

<style scoped>
.page-wrap { padding: 24px; max-width: 800px; }
.page-hd { margin-bottom: 20px; }
.page-title { font-size: 20px; font-weight: 600; }
.form-card { background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; padding: 24px; }
.form-row { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 16px; }
.form-label { width: 90px; font-size: 13px; font-weight: 600; padding-top: 6px; flex-shrink: 0; }
.req { color: #ff4d4f; }
.cate-row { display: flex; align-items: center; gap: 8px; }
.form-inp { flex: 1; border: 1px solid #d9d9d9; border-radius: 4px; padding: 7px 10px; font-size: 13px; }
.editor-wrap { flex: 1; }
.form-sel { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; min-width: 120px; }
.form-sel-sm { border: 1px solid #d9d9d9; border-radius: 4px; padding: 6px 8px; font-size: 13px; }
.btn-cate-manage { border: 1px solid #1890ff; color: #1890ff; background: #fff; border-radius: 4px; padding: 5px 12px; font-size: 12px; cursor: pointer; white-space: nowrap; }
.btn-cate-manage:hover { background: #e6f7ff; }
.check-group { display: flex; gap: 20px; padding-top: 4px; font-size: 13px; }
.check-group label { display: flex; align-items: center; gap: 4px; cursor: pointer; white-space: nowrap; }
.form-actions { display: flex; gap: 8px; margin-top: 24px; }
.btn-primary { background: #1890ff; color: #fff; border: none; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }
.btn-outline { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 8px 24px; font-size: 14px; cursor: pointer; }

/* 카테고리 관리 모달 */
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 1000; display: flex; align-items: center; justify-content: center; }
.modal-box { background: #fff; border-radius: 8px; width: 580px; max-height: 80vh; display: flex; flex-direction: column; box-shadow: 0 8px 32px rgba(0,0,0,0.2); }
.modal-hd { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #e8e8e8; flex-shrink: 0; }
.modal-title { font-size: 15px; font-weight: 600; }
.modal-close { background: none; border: none; font-size: 22px; cursor: pointer; color: #999; line-height: 1; padding: 0; }
.modal-body { padding: 16px 20px; overflow-y: auto; }
.cate-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 14px; }
.cate-table th { background: #fafafa; padding: 9px 12px; text-align: left; border-bottom: 1px solid #e8e8e8; font-weight: 600; color: #555; }
.cate-table td { padding: 9px 12px; border-bottom: 1px solid #f5f5f5; vertical-align: middle; }
.cate-inp { border: 1px solid #1890ff; border-radius: 4px; padding: 5px 8px; font-size: 13px; width: 100%; box-sizing: border-box; }
.disabled { color: #bbb; text-decoration: line-through; }
.use-badge { font-size: 11px; padding: 3px 8px; border-radius: 10px; font-weight: 500; }
.use-badge.active { background: #f6ffed; color: #52c41a; }
.use-badge.inactive { background: #fff1f0; color: #cf1322; }
.cate-actions { display: flex; gap: 6px; align-items: center; }
.btn-act { border: 1px solid #d9d9d9; background: #fff; border-radius: 4px; padding: 4px 10px; font-size: 12px; cursor: pointer; white-space: nowrap; color: #555; }
.btn-act:hover { background: #f5f5f5; }
.btn-act-primary { border-color: #1890ff; background: #1890ff; color: #fff; }
.btn-act-primary:hover { background: #096dd9; }
.btn-act-danger { border-color: #ff4d4f; color: #ff4d4f; }
.btn-act-danger:hover { background: #fff1f0; }
.cate-add-row { display: flex; gap: 8px; padding-top: 12px; border-top: 1px solid #f0f0f0; align-items: center; }
.cate-add-row .cate-inp { flex: 1; }
.btn-add { border: 1px solid #1890ff; background: #1890ff; color: #fff; border-radius: 4px; padding: 6px 16px; font-size: 13px; cursor: pointer; white-space: nowrap; }
.btn-add:hover { background: #096dd9; }
</style>
