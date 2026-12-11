<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'

export interface ContentEmptyStateProps {
  icon?: CrosswayaIconName
  title: string
  description?: string
}
</script>

<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

withDefaults(defineProps<ContentEmptyStateProps>(), { icon: 'Inbox' })
</script>

<template>
  <div class="cw-content-empty">
    <span class="cw-content-empty__icon" aria-hidden="true"><component :is="CrosswayaIcon[icon]" :size="22" /></span>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
    <div v-if="$slots.action" class="cw-content-empty__action"><slot name="action" /></div>
  </div>
</template>

<style scoped>
.cw-content-empty{display:grid;min-height:200px;justify-items:center;align-content:center;gap:10px;padding:32px 24px;text-align:center}
.cw-content-empty__icon{display:grid;width:44px;height:44px;place-items:center;border-radius:13px;background:var(--accent-soft);color:var(--accent)}
.cw-content-empty h3{margin:0;color:var(--ink);font-size:16px;font-weight:650;letter-spacing:-.02em}
.cw-content-empty p{max-width:46ch;margin:0;color:var(--muted);font-size:13px;line-height:1.55}
.cw-content-empty__action{margin-top:5px}
</style>
