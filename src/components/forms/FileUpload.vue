<script lang="ts">export interface FileUploadProps { id: string; label: string; accept?: string; multiple?: boolean; disabled?: boolean; helper?: string; error?: string }</script>
<script setup lang="ts">
import { ref } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Label from './Label.vue'
const props = defineProps<FileUploadProps>()
const emit = defineEmits<{ select: [files: File[]] }>()
const input = ref<HTMLInputElement | null>(null)
const dragging = ref(false)
const selected = ref<string[]>([])
function acceptFiles(files: FileList | null) { if (props.disabled) return; const list = files ? [...files] : []; selected.value = list.map(file => file.name); emit('select', list); if (input.value) input.value.value = '' }
function drop(event: DragEvent) { dragging.value = false; if (!props.disabled && event.dataTransfer?.files) acceptFiles(event.dataTransfer.files) }
</script>
<template><div class="cw-upload"><Label :html-for="id">{{ label }}</Label><input :id="id" ref="input" type="file" class="cw-upload-input" :accept="accept" :multiple="multiple" :disabled="disabled" :aria-describedby="helper ? `${id}-helper` : error ? `${id}-error` : undefined" @change="acceptFiles(($event.target as HTMLInputElement).files)" /><label :for="id" class="cw-upload-drop" :class="{ 'cw-upload-dragging': dragging, 'cw-upload-disabled': disabled }" @dragover.prevent="dragging = true" @dragleave="dragging = false" @drop.prevent="drop"><CrosswayaIcon.Upload :size="24" /><strong>Choose a file or drop it here</strong><span v-if="accept">{{ accept }}</span></label><p v-if="selected.length" role="status">{{ selected.join(', ') }}</p><p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p><p v-else-if="helper" :id="`${id}-helper`" class="cw-helper">{{ helper }}</p></div></template>
<style scoped>.cw-upload{display:grid;align-content:start;gap:8px}.cw-upload-input{position:absolute;width:1px;height:1px;opacity:0}.cw-upload-drop{display:grid;justify-items:center;gap:6px;min-height:124px;padding:20px;border:1px dashed var(--color-input-border);border-radius:16px;background:var(--surface);color:var(--accent);text-align:center;cursor:pointer}.cw-upload-drop strong{color:var(--ink);font-size:14px}.cw-upload-drop span,.cw-helper,.cw-upload p{color:var(--muted);font-size:12px}.cw-upload-dragging,.cw-upload-drop:hover,.cw-upload-input:focus-visible+.cw-upload-drop{border-color:var(--accent);background:var(--accent-soft)}.cw-upload-disabled{opacity:.5;cursor:not-allowed}.cw-upload p{margin:0}.cw-upload .cw-error{color:var(--danger)}</style>
