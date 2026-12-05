<script lang="ts">
export interface TabItem { id: string; label: string }
export interface TabsProps { tabs: TabItem[]; modelValue: string; label: string }
</script>
<script setup lang="ts">
import { useId, ref } from 'vue'
const props = defineProps<TabsProps>()
const emit = defineEmits<{ 'update:modelValue': [id: string] }>()
const groupId = useId()
const buttons = ref<HTMLButtonElement[]>([])
function select(index: number) {
  const tab = props.tabs[index]
  if (!tab) return
  emit('update:modelValue', tab.id)
  requestAnimationFrame(() => buttons.value[index]?.focus())
}
function onKeydown(event: KeyboardEvent, index: number) {
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % props.tabs.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + props.tabs.length) % props.tabs.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = props.tabs.length - 1
  else return
  event.preventDefault()
  select(next)
}
</script>
<template>
  <div>
    <div role="tablist" :aria-label="label" class="cw-tabs-list" :style="{ '--cw-tab-count': tabs.length, '--cw-tab-index': Math.max(0, tabs.findIndex(tab => tab.id === modelValue)) }">
      <span class="cw-tabs-indicator" aria-hidden="true" />
      <button
        v-for="(tab, index) in tabs"
        :id="groupId + '-tab-' + tab.id"
        :key="tab.id"
        :ref="el => { if (el) buttons[index] = el as HTMLButtonElement }"
        type="button"
        role="tab"
        :aria-selected="modelValue === tab.id"
        :aria-controls="groupId + '-panel-' + tab.id"
        :tabindex="modelValue === tab.id ? 0 : -1"
        class="cw-tab-trigger min-h-[44px] rounded-pill px-4 text-sm font-semibold text-muted"
        :class="{ 'cw-tab-trigger--active': modelValue === tab.id }"
        @click="select(index)"
        @keydown="onKeydown($event, index)"
      >{{ tab.label }}</button>
    </div>
    <div
      v-for="tab in tabs"
      :id="groupId + '-panel-' + tab.id"
      :key="tab.id"
      role="tabpanel"
      :aria-labelledby="groupId + '-tab-' + tab.id"
      :hidden="modelValue !== tab.id"
      tabindex="0"
    ><slot :name="tab.id" /></div>
  </div>
</template>
<style scoped>.cw-tabs-list{position:relative;isolation:isolate;display:flex;width:100%;align-items:center;gap:4px;border-radius:999px;background:var(--subtle);padding:4px}.cw-tabs-indicator{position:absolute;z-index:-1;left:4px;top:4px;bottom:4px;width:calc((100% - 8px - (4px * (var(--cw-tab-count) - 1))) / var(--cw-tab-count));border-radius:999px;background:var(--surface);box-shadow:var(--shadow-card);transform:translateX(calc(var(--cw-tab-index) * (100% + 4px)));transition:transform .24s cubic-bezier(.2,.8,.2,1)}.cw-tab-trigger{position:relative;z-index:1;flex:1;min-width:0;transition:color .18s ease,font-weight .18s ease}.cw-tab-trigger--active{color:var(--ink)}@media(prefers-reduced-motion:reduce){.cw-tabs-indicator,.cw-tab-trigger{transition:none}}</style>
