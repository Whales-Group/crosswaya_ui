<script lang="ts">
export interface DashboardContentProps {
  eyebrow?: string
  title?: string
  description?: string
  layout?: 'wide-aside' | 'balanced' | 'stacked'
}
</script>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<DashboardContentProps>(), {
  layout: 'wide-aside',
})

const layoutClass = computed(() => `dashboard-content__layout--${props.layout}`)
</script>

<template>
  <div class="cw-dashboard-content">
    <slot name="header">
      <header v-if="eyebrow || title || description || $slots.actions" class="cw-dashboard-content__header">
        <div class="cw-dashboard-content__heading">
          <p v-if="eyebrow" class="cw-dashboard-content__eyebrow">{{ eyebrow }}</p>
          <h2 v-if="title">{{ title }}</h2>
          <p v-if="description" class="cw-dashboard-content__description">{{ description }}</p>
        </div>
        <div v-if="$slots.actions" class="cw-dashboard-content__actions">
          <slot name="actions" />
        </div>
      </header>
    </slot>

    <section v-if="$slots.toolbar" class="cw-dashboard-content__toolbar" aria-label="Page tools">
      <slot name="toolbar" />
    </section>

    <section v-if="$slots.metrics" class="cw-dashboard-content__metrics" aria-label="Overview">
      <slot name="metrics" />
    </section>

    <div
      v-if="$slots.primary || $slots.aside || $slots.default"
      class="cw-dashboard-content__layout"
      :class="[layoutClass, { 'cw-dashboard-content__layout--full': !$slots.aside }]"
    >
      <div v-if="$slots.primary || $slots.default" class="cw-dashboard-content__primary">
        <slot name="primary"><slot /></slot>
      </div>
      <aside v-if="$slots.aside" class="cw-dashboard-content__aside">
        <slot name="aside" />
      </aside>
    </div>

    <slot name="footer" />
  </div>
</template>

<style scoped>
.cw-dashboard-content{display:grid;min-width:0;gap:var(--space-4,16px)}
.cw-dashboard-content__header{display:flex;min-width:0;align-items:flex-end;justify-content:space-between;gap:20px}
.cw-dashboard-content__heading{display:grid;min-width:0;gap:5px}
.cw-dashboard-content__eyebrow{margin:0;color:var(--accent);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.cw-dashboard-content__heading h2{margin:0;color:var(--ink);font-size:clamp(20px,2vw,26px);font-weight:650;letter-spacing:-.04em;line-height:1.2}
.cw-dashboard-content__description{max-width:70ch;margin:0;color:var(--muted);font-size:13px;line-height:1.55}
.cw-dashboard-content__actions{display:flex;flex:none;align-items:center;gap:8px}
.cw-dashboard-content__toolbar{display:flex;min-width:0;align-items:center;justify-content:space-between;gap:12px}
.cw-dashboard-content__metrics{display:grid;min-width:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--space-3,12px)}
.cw-dashboard-content__layout{display:grid;min-width:0;grid-template-columns:minmax(0,1.65fr) minmax(260px,1fr);align-items:start;gap:var(--space-4,16px)}
.cw-dashboard-content__layout--balanced{grid-template-columns:repeat(2,minmax(0,1fr))}
.cw-dashboard-content__layout--stacked{grid-template-columns:minmax(0,1fr)}
.cw-dashboard-content__layout--full{grid-template-columns:minmax(0,1fr)}
.cw-dashboard-content__primary,.cw-dashboard-content__aside{display:grid;min-width:0;align-content:start;gap:var(--space-4,16px)}
@media(max-width:900px){.cw-dashboard-content__layout,.cw-dashboard-content__layout--balanced{grid-template-columns:minmax(0,1fr)}}
@media(max-width:620px){.cw-dashboard-content__header,.cw-dashboard-content__toolbar{align-items:stretch;flex-direction:column}.cw-dashboard-content__actions{justify-content:flex-start}}
</style>
