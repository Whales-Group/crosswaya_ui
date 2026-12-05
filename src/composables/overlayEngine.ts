import { nextTick, onBeforeUnmount, ref, watch, type Ref } from 'vue'

interface OverlayEntry {
  id: symbol
  modal: boolean
  closeOnOutside: boolean
  panel: () => HTMLElement | null
  trigger: () => HTMLElement | null
  requestClose: () => void
}

const overlays: OverlayEntry[] = []
let savedOverflow = ''
let ownsScrollLock = false

function focusable(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
  )].filter(element => element.getClientRects().length > 0 && element.getAttribute('aria-hidden') !== 'true')
}

function onKeydown(event: KeyboardEvent) {
  const top = overlays.at(-1)
  if (!top) return
  if (event.key === 'Escape') {
    event.preventDefault()
    event.stopPropagation()
    top.requestClose()
  } else if (event.key === 'Tab' && top.modal) {
    const panel = top.panel()
    if (!panel) return
    const items = focusable(panel)
    if (!items.length) {
      event.preventDefault()
      panel.focus({ preventScroll: true })
      return
    }
    const first = items[0]!
    const last = items.at(-1)!
    if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
      event.preventDefault()
      last.focus({ preventScroll: true })
    } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
      event.preventDefault()
      first.focus({ preventScroll: true })
    }
  }
}

function onPointerDown(event: PointerEvent) {
  const top = overlays.at(-1)
  if (!top || !top.closeOnOutside) return
  const target = event.target as Node
  if (top.panel()?.contains(target) || top.trigger()?.contains(target)) return
  top.requestClose()
}

function syncGlobalListeners() {
  document.removeEventListener('keydown', onKeydown, true)
  document.removeEventListener('pointerdown', onPointerDown, true)
  if (overlays.length) {
    document.addEventListener('keydown', onKeydown, true)
    document.addEventListener('pointerdown', onPointerDown, true)
  }
  const modalOpen = overlays.some(entry => entry.modal)
  if (modalOpen && !ownsScrollLock) {
    savedOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ownsScrollLock = true
  } else if (!modalOpen && ownsScrollLock) {
    document.body.style.overflow = savedOverflow
    ownsScrollLock = false
  }
}

function register(entry: OverlayEntry): () => void {
  overlays.push(entry)
  syncGlobalListeners()
  return () => {
    const index = overlays.findIndex(item => item.id === entry.id)
    if (index !== -1) overlays.splice(index, 1)
    syncGlobalListeners()
  }
}

export interface OverlayOptions {
  modal?: boolean
  closeOnOutside?: boolean
  initialFocus?: 'first' | 'panel' | 'none'
  onClose: () => void
}

/** Shared Escape, outside click, focus return, focus containment and scroll lock. */
export function useOverlayEngine(open: Ref<boolean>, options: OverlayOptions) {
  const trigger = ref<HTMLElement | null>(null)
  const panel = ref<HTMLElement | null>(null)
  let unregister: (() => void) | undefined
  let restoreFocus: HTMLElement | null = null
  let generation = 0

  watch(open, async value => {
    if (typeof document === 'undefined') return
    const current = ++generation
    if (value) {
      restoreFocus = trigger.value ?? (document.activeElement as HTMLElement | null)
      await nextTick()
      if (current !== generation || !open.value) return
      unregister = register({
        id: Symbol('overlay'),
        modal: options.modal ?? false,
        closeOnOutside: options.closeOnOutside ?? true,
        panel: () => panel.value,
        trigger: () => trigger.value,
        requestClose: options.onClose,
      })
      await nextTick()
      if (current !== generation || !open.value) return
      if (options.initialFocus === 'panel') panel.value?.focus({ preventScroll: true })
      else if (options.initialFocus !== 'none') (panel.value && focusable(panel.value)[0] || panel.value)?.focus({ preventScroll: true })
    } else {
      unregister?.()
      unregister = undefined
      await nextTick()
      if (current !== generation) return
      restoreFocus?.focus({ preventScroll: true })
      restoreFocus = null
    }
  }, { immediate: true })

  onBeforeUnmount(() => { generation++; unregister?.() })
  return { trigger, panel }
}

export type FloatingPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'

export function useFloatingPosition(open: Ref<boolean>, trigger: Ref<HTMLElement | null>, panel: Ref<HTMLElement | null>, placement: Ref<FloatingPlacement>) {
  const style = ref<Record<string, string>>({})
  let observer: ResizeObserver | undefined
  let frame = 0
  let generation = 0

  function position() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      const anchor = trigger.value
      const floating = panel.value
      if (!anchor || !floating) return
      const rect = anchor.getBoundingClientRect()
      const width = floating.offsetWidth
      const height = floating.offsetHeight
      const spaceBelow = innerHeight - rect.bottom
      const useTop = placement.value.startsWith('top') || (spaceBelow < height + 8 && rect.top > spaceBelow)
      const left = placement.value.endsWith('end') ? rect.right - width : rect.left
      style.value = {
        position: 'fixed',
        left: `${Math.max(8, Math.min(left, innerWidth - width - 8))}px`,
        top: `${Math.max(8, Math.min(useTop ? rect.top - height - 8 : rect.bottom + 8, innerHeight - height - 8))}px`,
        zIndex: '1100',
      }
    })
  }

  watch(open, async value => {
    if (typeof window === 'undefined') return
    const current = ++generation
    if (value) {
      await nextTick()
      if (current !== generation || !open.value) return
      position()
      window.addEventListener('scroll', position, true)
      window.addEventListener('resize', position)
      if (typeof ResizeObserver !== 'undefined' && panel.value) {
        observer = new ResizeObserver(position)
        observer.observe(panel.value)
      }
    } else {
      window.removeEventListener('scroll', position, true)
      window.removeEventListener('resize', position)
      observer?.disconnect()
      cancelAnimationFrame(frame)
    }
  }, { immediate: true })
  onBeforeUnmount(() => {
    generation++
    if (typeof window === 'undefined') return
    window.removeEventListener('scroll', position, true)
    window.removeEventListener('resize', position)
    observer?.disconnect()
    cancelAnimationFrame(frame)
  })

  return { style, position }
}
