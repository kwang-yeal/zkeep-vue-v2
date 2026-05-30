<template>
  <div class="board-editor" :class="{ focused: isFocused }">
    <!-- 툴바 -->
    <div class="editor-toolbar" v-if="editor">
      <!-- 텍스트 서식 -->
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('bold') }" @click="editor.chain().focus().toggleBold().run()" title="굵게">
        <b>B</b>
      </button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('italic') }" @click="editor.chain().focus().toggleItalic().run()" title="기울임">
        <i>I</i>
      </button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('underline') }" @click="editor.chain().focus().toggleUnderline().run()" title="밑줄">
        <u>U</u>
      </button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('strike') }" @click="editor.chain().focus().toggleStrike().run()" title="취소선">
        <s>S</s>
      </button>
      <div class="tb-divider"></div>

      <!-- 제목 -->
      <button type="button" class="tb-btn tb-text" :class="{ active: editor.isActive('heading', { level: 1 }) }" @click="editor.chain().focus().toggleHeading({ level: 1 }).run()" title="제목1">H1</button>
      <button type="button" class="tb-btn tb-text" :class="{ active: editor.isActive('heading', { level: 2 }) }" @click="editor.chain().focus().toggleHeading({ level: 2 }).run()" title="제목2">H2</button>
      <button type="button" class="tb-btn tb-text" :class="{ active: editor.isActive('heading', { level: 3 }) }" @click="editor.chain().focus().toggleHeading({ level: 3 }).run()" title="제목3">H3</button>
      <div class="tb-divider"></div>

      <!-- 정렬 -->
      <button type="button" class="tb-btn" :class="{ active: editor.isActive({ textAlign: 'left' }) }" @click="editor.chain().focus().setTextAlign('left').run()" title="왼쪽 정렬">≡</button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive({ textAlign: 'center' }) }" @click="editor.chain().focus().setTextAlign('center').run()" title="가운데 정렬">☰</button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive({ textAlign: 'right' }) }" @click="editor.chain().focus().setTextAlign('right').run()" title="오른쪽 정렬">≡</button>
      <div class="tb-divider"></div>

      <!-- 목록 -->
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('bulletList') }" @click="editor.chain().focus().toggleBulletList().run()" title="글머리 목록">• ≡</button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('orderedList') }" @click="editor.chain().focus().toggleOrderedList().run()" title="번호 목록">1. ≡</button>
      <div class="tb-divider"></div>

      <!-- 인용/코드/구분선 -->
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('blockquote') }" @click="editor.chain().focus().toggleBlockquote().run()" title="인용">❝</button>
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('codeBlock') }" @click="editor.chain().focus().toggleCodeBlock().run()" title="코드블록">&lt;/&gt;</button>
      <button type="button" class="tb-btn" @click="editor.chain().focus().setHorizontalRule().run()" title="구분선">—</button>
      <div class="tb-divider"></div>

      <!-- 링크 -->
      <button type="button" class="tb-btn" :class="{ active: editor.isActive('link') }" @click="setLink" title="링크">🔗</button>

      <!-- 이미지 업로드 -->
      <button type="button" class="tb-btn tb-img-btn" @click="triggerImageUpload" title="이미지 삽입">🖼</button>
      <input ref="imageInput" type="file" accept="image/*" multiple style="display:none" @change="onImageSelected" />
      <span v-if="uploading" class="tb-uploading">업로드 중...</span>
      <div class="tb-divider"></div>

      <!-- 실행취소/다시실행 -->
      <button type="button" class="tb-btn" @click="editor.chain().focus().undo().run()" :disabled="!editor.can().undo()" title="실행취소">↩</button>
      <button type="button" class="tb-btn" @click="editor.chain().focus().redo().run()" :disabled="!editor.can().redo()" title="다시실행">↪</button>
    </div>

    <!-- 에디터 본문 -->
    <div class="editor-body" @click="editor?.chain().focus().run()">
      <editor-content :editor="editor" class="editor-content" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Editor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Color from '@tiptap/extension-color'
import TextStyle from '@tiptap/extension-text-style'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import request from '~/global/request'

const props = defineProps<{
  modelValue: string
  uploadUrl?: string
  minHeight?: string
}>()
const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>()

const editor = ref<Editor | null>(null)
const imageInput = ref<HTMLInputElement | null>(null)
const uploading = ref(false)
const isFocused = ref(false)

const resolvedUploadUrl = props.uploadUrl || '/api/v1/comp/board/post/file/upload'

onMounted(() => {
  editor.value = new Editor({
    content: props.modelValue,
    extensions: [
      StarterKit,
      Underline,
      Color,
      TextStyle,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ inline: false, allowBase64: false }),
      Link.configure({ openOnClick: false, autolink: true }),
    ],
    onUpdate: () => {
      emit('update:modelValue', editor.value!.getHTML())
    },
    onFocus: () => { isFocused.value = true },
    onBlur: () => { isFocused.value = false },
  })
})

onBeforeUnmount(() => {
  editor.value?.destroy()
})

watch(() => props.modelValue, (val) => {
  if (editor.value && editor.value.getHTML() !== val) {
    editor.value.commands.setContent(val || '', false)
  }
})

const triggerImageUpload = () => {
  imageInput.value?.click()
}

const onImageSelected = async (e: Event) => {
  const input = e.target as HTMLInputElement
  if (!input.files?.length) return
  const files = Array.from(input.files)
  input.value = ''

  uploading.value = true
  try {
    for (const file of files) {
      const fd = new FormData()
      fd.append('files', file)
      const res = await request({ method: 'POST', url: resolvedUploadUrl, data: fd })
      const info = res.files?.[0]
      if (info?.fileUrl) {
        editor.value?.chain().focus().setImage({ src: info.fileUrl }).run()
      }
    }
  } catch (err) {
    console.error('이미지 업로드 실패', err)
    alert('이미지 업로드 중 오류가 발생했습니다.')
  } finally {
    uploading.value = false
  }
}

const setLink = () => {
  const prev = editor.value?.getAttributes('link').href ?? ''
  const url = window.prompt('링크 URL을 입력하세요', prev)
  if (url === null) return
  if (url === '') {
    editor.value?.chain().focus().unsetLink().run()
  } else {
    editor.value?.chain().focus().setLink({ href: url, target: '_blank' }).run()
  }
}
</script>

<style scoped>
.board-editor {
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
  transition: border-color 0.2s;
}
.board-editor.focused { border-color: #1890ff; }

.editor-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 6px 8px;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}

.tb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 5px;
  font-size: 13px;
  background: transparent;
  color: #555;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.15s;
}
.tb-btn:hover { background: #e8e8e8; }
.tb-btn.active { background: #1890ff; color: #fff; }
.tb-btn:disabled { opacity: 0.35; cursor: not-allowed; }
.tb-text { font-size: 11px; font-weight: 700; }
.tb-img-btn { font-size: 16px; }
.tb-divider { width: 1px; height: 20px; background: #e8e8e8; margin: 0 4px; }
.tb-uploading { font-size: 11px; color: #fa8c16; }

.editor-body {
  min-height: v-bind("props.minHeight ?? '280px'");
  cursor: text;
}
</style>

<style>
.editor-content .ProseMirror {
  min-height: 280px;
  padding: 14px 16px;
  outline: none;
  font-size: 14px;
  line-height: 1.8;
  color: #333;
}
.editor-content .ProseMirror p { margin: 0 0 0.5em; }
.editor-content .ProseMirror h1 { font-size: 1.6em; font-weight: 700; margin: 0.6em 0 0.3em; }
.editor-content .ProseMirror h2 { font-size: 1.3em; font-weight: 700; margin: 0.6em 0 0.3em; }
.editor-content .ProseMirror h3 { font-size: 1.1em; font-weight: 700; margin: 0.5em 0 0.2em; }
.editor-content .ProseMirror ul { padding-left: 1.4em; margin: 0.3em 0; }
.editor-content .ProseMirror ol { padding-left: 1.4em; margin: 0.3em 0; }
.editor-content .ProseMirror blockquote { border-left: 3px solid #d9d9d9; margin: 0.5em 0; padding: 4px 12px; color: #777; }
.editor-content .ProseMirror pre { background: #f5f5f5; border-radius: 4px; padding: 10px 14px; font-family: monospace; font-size: 13px; }
.editor-content .ProseMirror code { background: #f0f0f0; border-radius: 3px; padding: 1px 5px; font-size: 12px; }
.editor-content .ProseMirror hr { border: none; border-top: 2px solid #e8e8e8; margin: 1em 0; }
.editor-content .ProseMirror img { max-width: 100%; height: auto; border-radius: 4px; display: block; margin: 8px 0; cursor: pointer; }
.editor-content .ProseMirror img.ProseMirror-selectednode { outline: 2px solid #1890ff; }
.editor-content .ProseMirror a { color: #1890ff; text-decoration: underline; }
.editor-content .ProseMirror p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: #bbb;
  pointer-events: none;
  float: left;
  height: 0;
}
</style>
