<script lang="ts">
export interface DialogProps {
  title: string
  explanation: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
}
</script>
<script setup lang="ts">
import { useId } from 'vue'
import { useConfirmModal } from '../../composables/useConfirmModal'
import BaseButton from './Button.vue'
import BaseBadge from './Badge.vue'
const props = withDefaults(defineProps<DialogProps>(), { cancelLabel: 'Cancel' })
const emit = defineEmits<{ confirm: []; cancel: [] }>()
const titleId = useId()
const descriptionId = useId()
const { dialog, open, cancel, confirm, onClose } = useConfirmModal({ onConfirm: () => emit('confirm'), onCancel: () => emit('cancel') })
defineExpose({ open, close: cancel, dialog })
</script>
<template>
  <dialog
    ref="dialog"
    :aria-labelledby="titleId"
    :aria-describedby="descriptionId"
    class="w-[min(100%-32px,480px)] rounded-lg border-0 bg-surface p-6 text-ink shadow-card backdrop:bg-ink/50"
    @close="onClose"
  >
    <div class="flex items-center gap-2">
      <BaseBadge status="Demo" />
      <span class="text-xs text-muted">Simulation only</span>
    </div>
    <h2 :id="titleId" class="mt-4 text-lg font-semibold">{{ props.title }}</h2>
    <p :id="descriptionId" class="mt-2 text-sm text-muted">{{ props.explanation }}</p>
    <div v-if="$slots.default" class="mt-5"><slot /></div>
    <div class="mt-6 flex justify-end gap-2">
      <BaseButton data-cancel variant="secondary" @click="cancel">{{ props.cancelLabel }}</BaseButton>
      <BaseButton :variant="destructive ? 'destructive' : 'primary'" @click="confirm">{{ props.confirmLabel }}</BaseButton>
    </div>
  </dialog>
</template>
