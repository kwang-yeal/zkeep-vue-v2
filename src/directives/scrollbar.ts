// 항상 보이는 커스텀 스크롤바 (OS/브라우저 무관).
// macOS overlay(자동숨김) / Whale 등에서 네이티브 스크롤바가 안 보이는 문제 대응.
// 사용: <div v-scrollbar class="...overflow-y:auto..."> ... </div>
import type { Directive, DirectiveBinding } from 'vue'

interface SB {
  track: HTMLElement
  thumb: HTMLElement
  update: () => void
  ro?: ResizeObserver
  onScroll: () => void
  onThumbDown: (e: MouseEvent) => void
}

const store = new WeakMap<HTMLElement, SB>()

function attach(el: HTMLElement) {
  if (store.has(el)) return
  const cs = getComputedStyle(el)
  if (cs.position === 'static') el.style.position = 'relative'
  el.style.overflowY = 'auto'
  el.classList.add('vsb-host')

  const track = document.createElement('div')
  track.className = 'vsb-track'
  const thumb = document.createElement('div')
  thumb.className = 'vsb-thumb'
  track.appendChild(thumb)
  el.appendChild(track)

  const update = () => {
    const sh = el.scrollHeight
    const ch = el.clientHeight
    if (sh <= ch + 1) { track.style.display = 'none'; return }
    track.style.display = 'block'
    // 트랙을 뷰포트(보이는 영역)에 고정 — 스크롤 컨테이너 자식이므로 top=scrollTop 으로 핀
    track.style.top = el.scrollTop + 'px'
    track.style.height = ch + 'px'
    const thumbH = Math.max((ch / sh) * ch, 30)
    const range = sh - ch
    const maxThumb = ch - thumbH
    const thumbTop = range > 0 ? (el.scrollTop / range) * maxThumb : 0
    thumb.style.height = thumbH + 'px'
    thumb.style.transform = 'translateY(' + thumbTop + 'px)'
  }

  const onScroll = () => update()

  const onThumbDown = (e: MouseEvent) => {
    e.preventDefault(); e.stopPropagation()
    const startY = e.clientY
    const startTop = el.scrollTop
    const sh = el.scrollHeight, ch = el.clientHeight
    const thumbH = Math.max((ch / sh) * ch, 30)
    const maxThumb = ch - thumbH
    const range = sh - ch
    document.body.style.userSelect = 'none'
    const move = (ev: MouseEvent) => {
      const delta = ev.clientY - startY
      const scrollDelta = maxThumb > 0 ? (delta / maxThumb) * range : 0
      el.scrollTop = startTop + scrollDelta
    }
    const up = () => {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseup', up)
      document.body.style.userSelect = ''
    }
    document.addEventListener('mousemove', move)
    document.addEventListener('mouseup', up)
  }

  thumb.addEventListener('mousedown', onThumbDown)
  el.addEventListener('scroll', onScroll, { passive: true })

  let ro: ResizeObserver | undefined
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => update())
    ro.observe(el)
  }

  store.set(el, { track, thumb, update, ro, onScroll, onThumbDown })
  requestAnimationFrame(update)
  setTimeout(update, 200)
}

function detach(el: HTMLElement) {
  const sb = store.get(el)
  if (!sb) return
  el.removeEventListener('scroll', sb.onScroll)
  sb.thumb.removeEventListener('mousedown', sb.onThumbDown)
  sb.ro?.disconnect()
  sb.track.remove()
  el.classList.remove('vsb-host')
  store.delete(el)
}

export const scrollbar: Directive = {
  mounted(el: HTMLElement) { attach(el) },
  updated(el: HTMLElement) {
    const sb = store.get(el)
    if (sb) requestAnimationFrame(sb.update)
    else attach(el)
  },
  unmounted(el: HTMLElement) { detach(el) },
} as Directive

import type { App } from 'vue'
export function setupScrollbarDirective(app: App) {
  app.directive('scrollbar', scrollbar)
}
