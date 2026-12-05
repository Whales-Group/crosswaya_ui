<script lang="ts">export interface BreadcrumbItem { label: string; href?: string }; export interface BreadcrumbsProps { items: BreadcrumbItem[]; label?: string }</script>
<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
withDefaults(defineProps<BreadcrumbsProps>(), { label: 'Breadcrumb' })
</script>
<template><nav :aria-label="label"><ol class="cw-breadcrumbs"><li v-for="(item, index) in items" :key="`${index}-${item.label}`"><CrosswayaIcon.ChevronRight v-if="index" :size="16" aria-hidden="true" /><a v-if="item.href && index < items.length - 1" :href="item.href">{{ item.label }}</a><span v-else :aria-current="index === items.length - 1 ? 'page' : undefined">{{ item.label }}</span></li></ol></nav></template>
<style scoped>.cw-breadcrumbs{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0;padding:0;list-style:none;font-size:13px}.cw-breadcrumbs li{display:flex;align-items:center;gap:8px}.cw-breadcrumbs svg{color:var(--muted)}.cw-breadcrumbs a{color:var(--accent);text-decoration:none}.cw-breadcrumbs a:hover{text-decoration:underline}.cw-breadcrumbs [aria-current="page"]{color:var(--ink);font-weight:600}</style>
