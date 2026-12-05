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
    <div role="tablist" :aria-label="label" class="inline-flex rounded-pill bg-subtle p-1">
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
        :class="{ 'bg-surface text-ink shadow-card': modelValue === tab.id }"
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
<style scoped>.cw-tab-trigger{transition:background-color .18s ease,color .18s ease,box-shadow .18s ease,transform .18s ease}.cw-tab-trigger[aria-selected="true"]{animation:cw-tab-select .18s ease-out}@keyframes cw-tab-select{from{transform:scale(.98);opacity:.86}to{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){.cw-tab-trigger{transition:none}.cw-tab-trigger[aria-selected="true"]{animation:none}}</style>
