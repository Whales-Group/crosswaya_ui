<script lang="ts">export interface AccordionItem { id: string; title: string; content: string; disabled?: boolean }; export interface AccordionProps { items: AccordionItem[]; modelValue?: string | null; allowCollapse?: boolean }</script>
<script setup lang="ts">
import { useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
const props = withDefaults(defineProps<AccordionProps>(), { modelValue: null, allowCollapse: true })
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()
const groupId = useId()
function toggle(id: string) { emit('update:modelValue', props.modelValue === id && props.allowCollapse ? null : id) }
</script>
<template><div class="cw-accordion"><section v-for="item in items" :key="item.id"><h3><button :id="`${groupId}-${item.id}-trigger`" type="button" :disabled="item.disabled" :aria-expanded="modelValue === item.id" :aria-controls="`${groupId}-${item.id}-panel`" @click="toggle(item.id)">{{ item.title }}<CrosswayaIcon.ChevronDown :size="18" :class="{ 'cw-accordion-open': modelValue === item.id }" /></button></h3><div :id="`${groupId}-${item.id}-panel`" role="region" :aria-labelledby="`${groupId}-${item.id}-trigger`" :hidden="modelValue !== item.id" class="cw-accordion-panel"><slot :name="item.id" :item="item">{{ item.content }}</slot></div></section></div></template>
<style scoped>.cw-accordion{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--surface)}.cw-accordion section+section{border-top:1px solid var(--line)}.cw-accordion h3{margin:0}.cw-accordion button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:52px;padding:12px 16px;border:0;background:transparent;color:var(--ink);font:inherit;font-size:14px;font-weight:600;text-align:left;cursor:pointer}.cw-accordion button:hover{background:var(--subtle)}.cw-accordion button:disabled{opacity:.45;cursor:not-allowed}.cw-accordion svg{transition:transform .16s}.cw-accordion-open{transform:rotate(180deg)}.cw-accordion-panel{padding:0 16px 16px;color:var(--muted);font-size:14px}.cw-accordion-panel[hidden]{display:none}</style>
