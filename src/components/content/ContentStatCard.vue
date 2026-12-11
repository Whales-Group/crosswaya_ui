<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'

export interface ContentStatCardProps {
  icon: CrosswayaIconName
  label: string
  value: string | number
  detail?: string
  tone?: 'accent' | 'blue' | 'mint' | 'pink'
  iconClass?: string
  valueClass?: string
}
</script>

<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

withDefaults(defineProps<ContentStatCardProps>(), { tone: 'accent' })
</script>

<template>
  <article class="cw-content-stat" :class="`cw-content-stat--${tone}`">
    <span class="cw-content-stat__icon" :class="iconClass" aria-hidden="true">
      <component :is="CrosswayaIcon[icon]" :size="19" />
    </span>
    <div class="cw-content-stat__copy">
      <span class="cw-content-stat__label">{{ label }}</span>
      <div class="cw-content-stat__value-row">
        <strong class="cw-content-stat__value" :class="valueClass">{{ value }}</strong>
        <span v-if="detail" class="cw-content-stat__detail">{{ detail }}</span>
      </div>
      <slot />
    </div>
  </article>
</template>

<style scoped>
.cw-content-stat{display:flex;min-width:0;min-height:88px;align-items:flex-start;gap:13px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
.cw-content-stat__icon{display:grid;width:38px;height:38px;flex:none;place-items:center;border-radius:11px;background:var(--accent-soft);color:var(--accent)}
.cw-content-stat--blue .cw-content-stat__icon{background:color-mix(in srgb,var(--blue) 13%,var(--surface));color:var(--blue-ink)}
.cw-content-stat--mint .cw-content-stat__icon{background:color-mix(in srgb,var(--mint) 24%,var(--surface));color:var(--mint-ink)}
.cw-content-stat--pink .cw-content-stat__icon{background:color-mix(in srgb,var(--pink) 15%,var(--surface));color:var(--pink)}
.cw-content-stat__copy{display:grid;min-width:0;gap:4px}
.cw-content-stat__label{color:var(--muted);font-size:12px;line-height:1.35}
.cw-content-stat__value-row{display:flex;min-width:0;flex-wrap:wrap;align-items:baseline;gap:7px}
.cw-content-stat__value{overflow-wrap:anywhere;color:var(--ink);font-size:21px;font-weight:650;letter-spacing:-.035em;line-height:1.2;font-variant-numeric:tabular-nums}
.cw-content-stat__detail{color:var(--muted);font-size:12px}
</style>
