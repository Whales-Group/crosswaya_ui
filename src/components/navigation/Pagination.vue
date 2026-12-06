<script lang="ts">export interface PaginationProps { page: number; pageCount: number; label?: string; siblingCount?: number }</script>
<script setup lang="ts">
import { computed } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
const props = withDefaults(defineProps<PaginationProps>(), { label: 'Pagination', siblingCount: 1 })
const emit = defineEmits<{ 'update:page': [page: number] }>()
const visible = computed(() => { const pages = new Set([1, props.pageCount]); for (let p = props.page - props.siblingCount; p <= props.page + props.siblingCount; p++) if (p >= 1 && p <= props.pageCount) pages.add(p); return [...pages].filter(p => p >= 1 && p <= props.pageCount).sort((a,b) => a-b) })
function go(page: number) { if (page >= 1 && page <= props.pageCount && page !== props.page) emit('update:page', page) }
</script>
<template><nav :aria-label="label" class="cw-pagination"><button type="button" :disabled="page <= 1" aria-label="Previous page" @click="go(page - 1)"><CrosswayaIcon.ChevronLeft :size="18" /></button><template v-for="(item, index) in visible" :key="item"><span v-if="index && item - visible[index - 1]! > 1" aria-hidden="true">…</span><button type="button" :aria-label="`Page ${item}`" :aria-current="page === item ? 'page' : undefined" @click="go(item)">{{ item }}</button></template><button type="button" :disabled="page >= pageCount" aria-label="Next page" @click="go(page + 1)"><CrosswayaIcon.ChevronRight :size="18" /></button></nav></template>
<style scoped>.cw-pagination{display:flex;align-items:center;gap:4px}.cw-pagination button{display:grid;place-items:center;min-width:40px;min-height:40px;padding:0 8px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-size:14px;cursor:pointer}.cw-pagination button:hover:not(:disabled){border-color:var(--accent)}.cw-pagination button[aria-current="page"]{background:var(--accent-soft);color:var(--accent);font-weight:700}.cw-pagination button:disabled{opacity:.35;cursor:not-allowed}.cw-pagination span{padding:0 4px;color:var(--muted)}</style>
