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
import { ref } from 'vue'
import BaseButton from './Button.vue'
import BaseBadge from './Badge.vue'
import Modal from '../overlay/Modal.vue'

const props = withDefaults(defineProps<DialogProps>(), { cancelLabel: 'Cancel' })
const emit = defineEmits<{ confirm: []; cancel: [] }>()
const visible = ref(false)
const dialog = ref<InstanceType<typeof Modal> | null>(null)
function open() { visible.value = true }
function cancel() { if (!visible.value) return; visible.value = false; emit('cancel') }
function confirm() { if (!visible.value) return; visible.value = false; emit('confirm') }
defineExpose({ open, close: cancel, dialog })
</script>
<template>
  <Modal ref="dialog" :open="visible" :title="props.title" :description="props.explanation" size="small" @update:open="value => { if (!value) cancel() }">
    <div class="cw-legacy-dialog-badge"><BaseBadge status="Demo" /><span>Simulation only</span></div>
    <slot />
    <template #footer>
      <BaseButton data-cancel variant="secondary" @click="cancel">{{ props.cancelLabel }}</BaseButton>
      <BaseButton :variant="destructive ? 'destructive' : 'primary'" @click="confirm">{{ props.confirmLabel }}</BaseButton>
    </template>
  </Modal>
</template>
<style scoped>.cw-legacy-dialog-badge{display:flex;align-items:center;gap:8px;margin-bottom:12px;color:var(--muted);font-size:12px}</style>
