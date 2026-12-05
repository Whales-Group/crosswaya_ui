<script lang="ts">
export interface TabItem { id: string; label: string }
export interface TabsProps { tabs: TabItem[]; modelValue: string; label: string }
</script>
<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, useId, ref, watch } from 'vue'
const props = defineProps<TabsProps>()
const emit = defineEmits<{ 'update:modelValue': [id: string] }>()
const groupId = useId()
const buttons = ref<HTMLButtonElement[]>([])
const root = ref<HTMLElement | null>(null)
const indicator = ref<HTMLElement | null>(null)
const indicatorReady = ref(false)
let resizeObserver: ResizeObserver | undefined
function positionIndicator() {
  const index = props.tabs.findIndex(tab => tab.id === props.modelValue)
  const button = buttons.value[index]
  if (!button || !root.value || !indicator.value) return
  indicator.value.style.left = `${button.offsetLeft}px`
  indicator.value.style.width = `${button.offsetWidth}px`
}
watch(() => props.modelValue, async () => { await nextTick(); positionIndicator() })
onMounted(async () => { await nextTick(); positionIndicator(); requestAnimationFrame(() => { indicatorReady.value = true }); if (typeof ResizeObserver !== 'undefined' && root.value) { resizeObserver = new ResizeObserver(positionIndicator); resizeObserver.observe(root.value) } })
onBeforeUnmount(() => resizeObserver?.disconnect())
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
    <div ref="root" role="tablist" :aria-label="label" class="cw-tabs-list" :class="{ 'cw-tabs-list--ready': indicatorReady }">
      <span ref="indicator" class="cw-tabs-indicator" aria-hidden="true" />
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
<style scoped>.cw-tabs-list{position:relative;isolation:isolate;display:flex;width:100%;align-items:center;gap:4px;border-radius:999px;background:var(--subtle);padding:4px}.cw-tabs-indicator{opacity:0;position:absolute;z-index:0;left:4px;top:4px;bottom:4px;width:0;border-radius:999px;background:var(--surface);box-shadow:var(--shadow-card);transition:left .24s cubic-bezier(.2,.8,.2,1),width .18s ease}.cw-tabs-list--ready .cw-tabs-indicator{opacity:1}.cw-tab-trigger{position:relative;z-index:1;flex:1;min-width:0;transition:color .18s ease,font-weight .18s ease}.cw-tab-trigger--active{color:var(--ink)}@media(prefers-reduced-motion:reduce){.cw-tabs-indicator,.cw-tab-trigger{transition:none}}</style>
