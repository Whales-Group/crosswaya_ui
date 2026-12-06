<script lang="ts">export interface AlertProps { title?: string; tone?: 'neutral' | 'info' | 'success' | 'warning' | 'danger'; dismissible?: boolean }</script>
<script setup lang="ts">
import { computed } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
const props = withDefaults(defineProps<AlertProps>(), { tone: 'info' })
defineEmits<{ dismiss: [] }>()
const icon = computed(() => ({ neutral: CrosswayaIcon.Info, info: CrosswayaIcon.Info, success: CrosswayaIcon.CircleCheck, warning: CrosswayaIcon.TriangleExclamationPoint, danger: CrosswayaIcon.CircleExclamationPoint })[props.tone])
</script>
<template><div class="cw-alert" :class="`cw-alert--${tone}`" :role="tone === 'danger' ? 'alert' : 'status'"><slot name="icon"><component :is="icon" :size="20" /></slot><div class="cw-alert-content"><strong v-if="title">{{ title }}</strong><div><slot /></div></div><button v-if="dismissible" type="button" aria-label="Dismiss alert" @click="$emit('dismiss')"><CrosswayaIcon.X :size="18" /></button></div></template>
<style scoped>.cw-alert{display:flex;align-items:flex-start;gap:12px;padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font-size:14px}.cw-alert--info{border-color:var(--blue);background:var(--blue);color:var(--blue-ink)}.cw-alert--success{border-color:var(--mint);background:var(--mint);color:var(--mint-ink)}.cw-alert--warning{border-color:var(--accent-soft);background:var(--accent-soft);color:var(--accent)}.cw-alert--danger{border-color:var(--danger-soft);background:var(--danger-soft);color:var(--danger)}.cw-alert-content{flex:1}.cw-alert-content strong{display:block;margin-bottom:2px}.cw-alert button{border:0;background:transparent;color:inherit;cursor:pointer}</style>
