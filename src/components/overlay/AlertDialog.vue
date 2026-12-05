<script lang="ts">export interface AlertDialogProps { open?: boolean; title: string; description: string; confirmLabel?: string; cancelLabel?: string; destructive?: boolean; confirm?: () => void | Promise<void> }</script>
<script setup lang="ts">
import { ref } from 'vue'
import Modal from './Modal.vue'
import Button from '../base/Button.vue'
const props = withDefaults(defineProps<AlertDialogProps>(), { open: false, confirmLabel: 'Confirm', cancelLabel: 'Cancel' })
const emit = defineEmits<{ 'update:open': [value: boolean]; confirmed: []; error: [error: unknown] }>()
const busy = ref(false)
async function submit() { if (busy.value) return; busy.value = true; try { await props.confirm?.(); emit('confirmed'); emit('update:open', false) } catch (error) { emit('error', error) } finally { busy.value = false } }
</script>
<template><Modal :open="open" :title="title" :description="description" size="small" @update:open="$emit('update:open', $event)"><slot /><template #footer><Button variant="secondary" :disabled="busy" @click="$emit('update:open', false)">{{ cancelLabel }}</Button><Button :variant="destructive ? 'destructive' : 'primary'" :loading="busy" @click="submit">{{ confirmLabel }}</Button></template></Modal></template>
