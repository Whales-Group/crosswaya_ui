import { nextTick, onBeforeUnmount, ref } from 'vue'

export interface ConfirmModalOptions {
  onConfirm?: () => void
  onCancel?: () => void
}

export function useConfirmModal(options: ConfirmModalOptions = {}) {
  const dialog = ref<HTMLDialogElement | null>(null)
  let trigger: HTMLElement | null = null
  let confirmed = false

  async function open() {
    if (!dialog.value || dialog.value.open) return
    trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    confirmed = false
    dialog.value.showModal()
    await nextTick()
    dialog.value.querySelector<HTMLButtonElement>('[data-cancel]')?.focus()
  }

  function cancel() {
    dialog.value?.close()
  }

  function confirm() {
    if (!dialog.value?.open) return
    confirmed = true
    dialog.value.close()
    options.onConfirm?.()
  }

  function onClose() {
    if (!confirmed) options.onCancel?.()
    trigger?.focus()
    trigger = null
  }

  onBeforeUnmount(() => {
    if (dialog.value?.open) dialog.value.close()
  })

  return { dialog, open, cancel, confirm, onClose }
}
