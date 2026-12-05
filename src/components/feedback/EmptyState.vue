<script lang="ts">import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'; export interface EmptyStateProps { title: string; description?: string; icon?: CrosswayaIconName }</script>
<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
withDefaults(defineProps<EmptyStateProps>(), { icon: 'Inbox' })
</script>
<template><div class="cw-empty"><component :is="CrosswayaIcon[icon]" :size="40" /><h3>{{ title }}</h3><p v-if="description">{{ description }}</p><div v-if="$slots.action" class="cw-empty-action"><slot name="action" /></div></div></template>
<style scoped>.cw-empty{display:grid;justify-items:center;gap:8px;padding:40px 24px;text-align:center;color:var(--muted)}.cw-empty h3{margin:8px 0 0;color:var(--ink);font-size:18px}.cw-empty p{max-width:360px;margin:0;font-size:14px}.cw-empty-action{margin-top:12px}</style>
