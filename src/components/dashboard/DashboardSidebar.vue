<script lang="ts">
import type { DashboardDestination } from '../../composables/dashboard'
export interface DashboardSidebarSection { id: string; label?: string; items: readonly DashboardDestination[] }
export interface DashboardSidebarProps {
  title?: string
  logo?: string
  accountName?: string
  accountEmail?: string
  accountInitials?: string
  destinations?: readonly DashboardDestination[]
  sections?: DashboardSidebarSection[]
  activeDestination?: string
  compact?: boolean
}
</script>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
const props = withDefaults(defineProps<DashboardSidebarProps>(), { title: 'Crosswaya', destinations: () => [], compact: false })
const emit = defineEmits<{ navigate: [id: string]; 'update:compact': [value: boolean] }>()
const query = ref('')
const accountOpen = ref(false)
const expanded = ref<Record<string, boolean>>({})
const groups = computed(() => props.sections?.length ? props.sections : [{ id: 'main', items: props.destinations }])
const filteredGroups = computed(() => groups.value.map(group => ({ ...group, items: group.items.filter(item => item.label.toLowerCase().includes(query.value.toLowerCase())) })).filter(group => group.items.length))
function toggleGroup(id: string) { expanded.value[id] = expanded.value[id] === false }
</script>
<template>
  <aside class="cw-sidebar" :class="{ 'cw-sidebar--compact': compact }" :aria-label="`${title} navigation`">
    <div class="cw-sidebar-rail">
      <button class="cw-sidebar-logo" type="button" :aria-label="`${title} home`" @click="emit('update:compact', false)"><span v-if="logo">{{ logo }}</span><CrosswayaIcon.Sparkles v-else :size="21" /></button>
      <button class="cw-sidebar-rail-action" type="button" aria-label="Expand navigation" @click="emit('update:compact', !compact)"><CrosswayaIcon.Search :size="19" /></button>
      <nav aria-label="Quick navigation"><button v-for="item in destinations" :key="item.id" type="button" :title="item.label" :aria-label="item.label" :aria-current="activeDestination === item.id ? 'page' : undefined" @click="emit('navigate', item.id)"><component :is="CrosswayaIcon[item.icon]" :size="18" /></button></nav>
      <button class="cw-sidebar-rail-user" type="button" :aria-label="accountName || 'Account menu'" @click="accountOpen = !accountOpen">{{ accountInitials || (accountName || title).slice(0, 2).toUpperCase() }}</button>
    </div>
    <div v-if="!compact" class="cw-sidebar-panel">
      <header class="cw-sidebar-header"><span class="cw-sidebar-workspace-mark">{{ logo || title.slice(0, 1) }}</span><div><strong>{{ title }}</strong><small v-if="accountName">{{ accountName }}</small></div><button type="button" aria-label="Collapse navigation" @click="emit('update:compact', true)"><CrosswayaIcon.ChevronDown :size="17" /></button></header>
      <div class="cw-sidebar-search"><CrosswayaIcon.Search :size="17" /><input v-model="query" type="search" aria-label="Search navigation" placeholder="Search" /></div>
      <nav class="cw-sidebar-nav" :aria-label="`${title} sections`"><section v-for="group in filteredGroups" :key="group.id"><button v-if="group.label" class="cw-sidebar-section-title" type="button" :aria-expanded="expanded[group.id] !== false" @click="toggleGroup(group.id)"><CrosswayaIcon.ChevronDown :size="14" :class="{ collapsed: expanded[group.id] === false }" />{{ group.label }}</button><div v-show="expanded[group.id] !== false" class="cw-sidebar-links"><button v-for="item in group.items" :key="item.id" type="button" :aria-current="activeDestination === item.id ? 'page' : undefined" @click="emit('navigate', item.id)"><component :is="CrosswayaIcon[item.icon]" :size="17" /><span>{{ item.label }}</span></button></div></section><p v-if="!filteredGroups.length" class="cw-sidebar-empty">No matching pages</p></nav>
      <slot name="bottom" />
      <footer class="cw-sidebar-footer"><button type="button" class="cw-sidebar-account" :aria-expanded="accountOpen" @click="accountOpen = !accountOpen"><span class="cw-sidebar-avatar">{{ accountInitials || (accountName || title).slice(0, 2).toUpperCase() }}</span><span><strong>{{ accountName || title }}</strong><small v-if="accountEmail">{{ accountEmail }}</small></span><CrosswayaIcon.ChevronDown :size="16" /></button><div v-if="accountOpen" class="cw-sidebar-account-menu"><slot name="account-menu"><span>Account options</span></slot></div></footer>
    </div>
  </aside>
</template>
<style scoped>
.cw-sidebar{display:flex;min-height:100%;width:316px;flex:none;background:var(--surface);border-right:1px solid var(--line);color:var(--ink)}.cw-sidebar--compact{width:64px}.cw-sidebar button{font:inherit;cursor:pointer}.cw-sidebar-rail{display:flex;flex-direction:column;align-items:center;gap:12px;width:64px;flex:none;padding:14px 8px;border-right:1px solid var(--line)}.cw-sidebar-rail nav{display:grid;gap:6px;width:100%}.cw-sidebar-rail nav button,.cw-sidebar-rail-action{display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:10px;background:transparent;color:var(--muted)}.cw-sidebar-rail nav button:hover,.cw-sidebar-rail nav button[aria-current=page],.cw-sidebar-rail-action:hover{background:var(--subtle);color:var(--ink)}.cw-sidebar-logo,.cw-sidebar-rail-user,.cw-sidebar-workspace-mark,.cw-sidebar-avatar{display:grid;place-items:center;flex:none;width:40px;height:40px;border:0;border-radius:10px;background:var(--accent);color:white;font-weight:700}.cw-sidebar-rail-user{margin-top:auto;font-size:12px}.cw-sidebar-panel{display:flex;min-width:0;flex:1;flex-direction:column}.cw-sidebar-header{display:flex;align-items:center;gap:10px;min-height:72px;padding:12px 14px;border-bottom:1px solid var(--line)}.cw-sidebar-header div{display:grid;min-width:0;flex:1}.cw-sidebar-header strong,.cw-sidebar-account strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.cw-sidebar-header small,.cw-sidebar-account small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-size:11px}.cw-sidebar-workspace-mark{width:34px;height:34px;border-radius:8px;font-size:15px}.cw-sidebar-header>button{display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:var(--muted)}.cw-sidebar-header>button svg{transform:rotate(90deg)}.cw-sidebar-search{display:flex;align-items:center;gap:8px;margin:16px 14px 8px;padding:0 10px;height:38px;border:1px solid var(--line);border-radius:9px;background:var(--subtle);color:var(--muted)}.cw-sidebar-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:13px}.cw-sidebar-nav{flex:1;overflow-y:auto;padding:6px 10px 18px}.cw-sidebar-nav section+section{margin-top:20px}.cw-sidebar-section-title{display:flex;align-items:center;gap:7px;width:100%;padding:7px 8px;border:0;background:transparent;color:var(--muted);text-align:left;font-size:12px}.cw-sidebar-section-title svg{transition:transform .2s}.cw-sidebar-section-title svg.collapsed{transform:rotate(-90deg)}.cw-sidebar-links{display:grid;gap:2px}.cw-sidebar-links button{display:flex;align-items:center;gap:11px;width:100%;min-height:38px;padding:7px 10px;border:0;border-radius:9px;background:transparent;color:var(--ink);text-align:left;font-size:13px}.cw-sidebar-links button svg{color:var(--muted)}.cw-sidebar-links button:hover,.cw-sidebar-links button[aria-current=page]{background:var(--subtle)}.cw-sidebar-links button[aria-current=page]{font-weight:650}.cw-sidebar-empty{padding:12px;color:var(--muted);font-size:13px}.cw-sidebar-footer{position:relative;border-top:1px solid var(--line);padding:10px}.cw-sidebar-account{display:flex;align-items:center;gap:9px;width:100%;padding:4px;border:0;border-radius:9px;background:transparent;text-align:left}.cw-sidebar-account>span:nth-child(2){display:grid;min-width:0;flex:1}.cw-sidebar-avatar{width:34px;height:34px;border-radius:8px;font-size:11px}.cw-sidebar-account-menu{position:absolute;bottom:100%;left:10px;right:10px;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);box-shadow:var(--shadow);font-size:13px}
</style>
