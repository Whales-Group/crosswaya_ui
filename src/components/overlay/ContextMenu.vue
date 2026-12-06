<script lang="ts">import type { DropdownMenuItem } from './DropdownMenu.vue'; export interface ContextMenuProps { label: string; items: DropdownMenuItem[]; disabled?: boolean }</script>
<script setup lang="ts">
import { ref } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import { useOverlayEngine } from '../../composables/overlayEngine'
defineProps<ContextMenuProps>()
const emit = defineEmits<{ select: [id: string] }>()
const open = ref(false)
const x = ref(0)
const y = ref(0)
const { trigger, panel } = useOverlayEngine(open, { onClose: () => { open.value = false } })
void trigger
void panel
function show(event: MouseEvent) { event.preventDefault(); x.value = Math.min(event.clientX, innerWidth - 240); y.value = Math.min(event.clientY, innerHeight - 320); open.value = true }
function choose(id: string) { emit('select', id); open.value = false }
</script>
<template><span ref="trigger" class="cw-context-trigger" @contextmenu="!disabled && show($event)"><slot /></span><Teleport to="body"><div v-if="open" ref="panel" class="cw-context-panel" role="menu" :aria-label="label" :style="{ left: `${Math.max(8,x)}px`, top: `${Math.max(8,y)}px` }" tabindex="-1"><button v-for="item in items" :key="item.id" type="button" role="menuitem" :disabled="item.disabled" :class="{ 'cw-context-danger': item.destructive }" @click="choose(item.id)"><component :is="CrosswayaIcon[item.icon]" v-if="item.icon" :size="18" />{{ item.label }}</button></div></Teleport></template>
<style scoped>.cw-context-trigger{display:inline-flex}.cw-context-panel{position:fixed;z-index:1100;display:grid;min-width:220px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 16px);overflow:auto;padding:8px;border:1px solid var(--line);border-radius:14px;background:var(--surface);box-shadow:0 16px 48px #24242626}.cw-context-panel button{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 10px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-context-panel button:hover,.cw-context-panel button:focus-visible{background:var(--accent-soft)}.cw-context-panel button.cw-context-danger{color:var(--danger)}.cw-context-panel button:disabled{opacity:.45;cursor:not-allowed}</style>
