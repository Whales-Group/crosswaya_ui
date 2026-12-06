import { inject, provide, readonly, ref, type DeepReadonly, type InjectionKey, type Ref } from 'vue'

export interface ToastOptions {
  message: string
  title?: string
  tone?: 'neutral' | 'success' | 'info' | 'warning' | 'danger'
  duration?: number | null
  actionLabel?: string
  onAction?: () => void
}

export interface ToastEntry extends ToastOptions { id: number; open: boolean }
export interface ToastController {
  items: DeepReadonly<Ref<ToastEntry[]>>
  show: (options: ToastOptions) => number
  dismiss: (id: number) => void
  clear: () => void
  action: (id: number) => void
}

export function createToastController(maxVisible = 3): ToastController {
  const items = ref<ToastEntry[]>([])
  let sequence = 0
  function dismiss(id: number) {
    const entry = items.value.find(item => item.id === id)
    if (!entry || !entry.open) return
    entry.open = false
    setTimeout(() => { items.value = items.value.filter(item => item.id !== id) }, 250)
  }
  function show(options: ToastOptions) {
    const id = ++sequence
    const openItems = items.value.filter(item => item.open)
    if (openItems.length >= maxVisible) dismiss(openItems[0]!.id)
    items.value.push({ ...options, id, open: true })
    return id
  }
  return {
    items: readonly(items), show, dismiss,
    clear: () => { for (const item of items.value) dismiss(item.id) },
    action: id => { items.value.find(item => item.id === id)?.onAction?.() },
  }
}

const toastKey: InjectionKey<ToastController> = Symbol('CrosswayaToasts')
export function provideToast(controller: ToastController) { provide(toastKey, controller); return controller }
export function useToast(): ToastController {
  const controller = inject(toastKey)
  if (!controller) throw new Error('useToast must be called inside ToastProvider.')
  return controller
}
