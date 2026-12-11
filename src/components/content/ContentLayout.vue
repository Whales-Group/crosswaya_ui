<script lang="ts">
export interface ContentLayoutProps {
  /** Controls the primary and optional aside regions when both are supplied. */
  layout?: 'wide-aside' | 'balanced' | 'stacked'
  /** Show an accessible loading state while the page owns its initial request. */
  loading?: boolean
  /** Let the main content surface consume the remaining height of its parent. */
  fillHeight?: boolean
  /** Control the optional surface around the page-owned body. */
  addContentBorder?: boolean
  addContentColor?: boolean
  addContentRadius?: boolean
  /** Keep the page header visible while the content scrolls. */
  stickyHeader?: boolean
  headerClass?: string
  statsClass?: string
  contentClass?: string
}
</script>

<script setup lang="ts">
import { computed, useSlots } from 'vue'

const props = withDefaults(defineProps<ContentLayoutProps>(), {
  layout: 'wide-aside',
  loading: false,
  fillHeight: false,
  addContentBorder: false,
  addContentColor: false,
  addContentRadius: false,
  stickyHeader: false,
})

const slots = useSlots()
const hasHeader = computed(() => Boolean(
  slots.header || slots.search || slots.trailing,
))
const hasStats = computed(() => Boolean(slots.stats))
const hasFilters = computed(() => Boolean(slots.filters))
const hasPrimary = computed(() => Boolean(slots.primary || slots.default))
const hasAside = computed(() => Boolean(slots.aside))
const gridClass = computed(() => `cw-content-layout__grid--${props.layout}`)
</script>

<template>
  <section
    class="cw-content-layout"
    :class="{ 'cw-content-layout--fill': fillHeight }"
    :aria-busy="loading || undefined"
  >
    <span v-if="loading" class="cw-content-layout__sr-only" role="status">Loading page content…</span>

    <template v-if="loading">
      <div v-if="hasHeader" class="cw-content-layout__header cw-content-layout__skeleton" aria-hidden="true">
        <span v-if="$slots.search" class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--search" />
        <span v-if="$slots.trailing" class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--action" />
      </div>
      <div v-if="hasStats" class="cw-content-layout__stats" aria-hidden="true">
        <span v-for="index in 4" :key="index" class="cw-content-layout__skeleton-stat" />
      </div>
      <div v-if="hasFilters" class="cw-content-layout__filter-skeleton" aria-hidden="true">
        <span v-for="index in 3" :key="index" class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--filter" />
      </div>
      <div v-if="hasPrimary || hasAside" class="cw-content-layout__surface cw-content-layout__loading-surface" aria-hidden="true">
        <span class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--body" />
        <span class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--body-short" />
        <span class="cw-content-layout__skeleton-line cw-content-layout__skeleton-line--body" />
      </div>
    </template>

    <template v-else>
      <header
        v-if="$slots.header"
        class="cw-content-layout__header"
        :class="[headerClass, { 'cw-content-layout__header--sticky': stickyHeader }]"
      >
        <slot name="header" />
      </header>
      <header
        v-else-if="hasHeader"
        class="cw-content-layout__header"
        :class="[headerClass, { 'cw-content-layout__header--sticky': stickyHeader, 'cw-content-layout__header--search': $slots.search }]"
      >
        <div v-if="$slots.search" class="cw-content-layout__search">
          <slot name="search" />
        </div>

        <div v-if="$slots.trailing" class="cw-content-layout__trailing">
          <slot name="trailing" />
        </div>
      </header>

      <section v-if="hasStats" class="cw-content-layout__stats" aria-label="Page statistics">
        <slot name="stats" />
      </section>

      <section v-if="hasFilters" class="cw-content-layout__filters" aria-label="Page filters">
        <slot name="filters" />
      </section>

      <section
        v-if="hasPrimary || hasAside"
        class="cw-content-layout__surface"
        :class="[
          contentClass,
          {
            'cw-content-layout__surface--border': addContentBorder,
            'cw-content-layout__surface--color': addContentColor,
            'cw-content-layout__surface--radius': addContentRadius,
            'cw-content-layout__surface--fill': fillHeight,
          },
        ]"
      >
        <div class="cw-content-layout__body" :class="{ 'cw-content-layout__body--fill': fillHeight }">
          <div v-if="hasAside" class="cw-content-layout__grid" :class="[gridClass, { 'cw-content-layout__grid--aside-only': !hasPrimary }]">
            <div v-if="hasPrimary" class="cw-content-layout__primary"><slot name="primary"><slot /></slot></div>
            <aside class="cw-content-layout__aside"><slot name="aside" /></aside>
          </div>
          <div v-else-if="$slots.primary" class="cw-content-layout__primary"><slot name="primary" /></div>
          <slot v-else />
        </div>

        <footer v-if="$slots.footer" class="cw-content-layout__footer">
          <slot name="footer" />
        </footer>
      </section>
    </template>
  </section>
</template>

<style scoped>
.cw-content-layout{display:flex;min-width:0;flex-direction:column;gap:12px;color:var(--ink)}
.cw-content-layout--fill{height:100%;min-height:0}
.cw-content-layout__header{position:relative;z-index:2;display:flex;min-width:0;align-items:center;justify-content:flex-end;gap:20px;padding:12px 16px;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
.cw-content-layout__header--sticky{position:sticky;top:0}
.cw-content-layout__header--search{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,min(36vw,440px)) minmax(0,1fr)}
.cw-content-layout__search{grid-column:2;width:100%;min-width:0;justify-self:center}
.cw-content-layout__trailing{display:flex;min-width:0;grid-column:3;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px}
.cw-content-layout__stats{display:grid;min-width:0;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));align-items:stretch;gap:12px}
.cw-content-layout__filters{display:flex;min-width:0;align-items:center;gap:10px;overflow-x:auto;padding:2px 0;scrollbar-width:thin}
.cw-content-layout__surface{display:flex;min-width:0;flex-direction:column;overflow:hidden}
.cw-content-layout__surface--border{border:1px solid var(--line)}
.cw-content-layout__surface--color{background:var(--surface)}
.cw-content-layout__surface--radius{border-radius:16px}
.cw-content-layout__surface--fill{flex:1}
.cw-content-layout__body{min-width:0;overflow-x:auto}
.cw-content-layout__body--fill{display:flex;min-height:0;flex:1;flex-direction:column;overflow:auto}
.cw-content-layout__primary,.cw-content-layout__aside{display:grid;min-width:0;align-content:start;gap:16px}
.cw-content-layout__grid{display:grid;min-width:0;grid-template-columns:minmax(0,1.65fr) minmax(240px,1fr);align-items:start;gap:16px}
.cw-content-layout__grid--balanced{grid-template-columns:repeat(2,minmax(0,1fr))}
.cw-content-layout__grid--stacked{grid-template-columns:minmax(0,1fr)}
.cw-content-layout__grid--aside-only{grid-template-columns:minmax(0,1fr)}
.cw-content-layout__footer{display:flex;min-width:0;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-top:1px solid var(--line);background:var(--surface)}
.cw-content-layout__sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;clip-path:inset(50%)}
.cw-content-layout__skeleton,.cw-content-layout__skeleton-stat,.cw-content-layout__skeleton-line{background:linear-gradient(100deg,color-mix(in srgb,var(--line) 42%,var(--surface)) 25%,color-mix(in srgb,var(--line) 16%,var(--surface)) 42%,color-mix(in srgb,var(--line) 42%,var(--surface)) 62%);background-size:220% 100%;animation:cw-content-shimmer 1.4s ease-in-out infinite}
.cw-content-layout__skeleton{display:flex;justify-content:space-between;gap:20px}
.cw-content-layout__skeleton-line{display:block;height:38px;border-radius:10px}
.cw-content-layout__skeleton-line--search{width:min(38%,440px);height:44px}
.cw-content-layout__skeleton-line--action{width:96px;height:40px}
.cw-content-layout__skeleton-line--filter{width:100px;flex:none;height:34px}
.cw-content-layout__stats .cw-content-layout__skeleton-stat{min-height:78px;border-radius:14px}
.cw-content-layout__filter-skeleton{display:flex;gap:10px;padding:12px 14px}
.cw-content-layout__loading-surface{min-height:220px;align-content:start;gap:14px;padding:24px}
.cw-content-layout__skeleton-line--body{width:68%;height:16px}
.cw-content-layout__skeleton-line--body-short{width:42%;height:16px}
@keyframes cw-content-shimmer{to{background-position-x:-220%}}
@media(max-width:1040px){.cw-content-layout__header--search{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.cw-content-layout__search{grid-column:1/-1;grid-row:2;max-width:560px;justify-self:center}.cw-content-layout__trailing{grid-column:2;grid-row:1}.cw-content-layout__grid,.cw-content-layout__grid--balanced{grid-template-columns:minmax(0,1fr)}}
@media(max-width:620px){.cw-content-layout{gap:10px}.cw-content-layout__header{gap:12px;padding:10px}.cw-content-layout__header--search{grid-template-columns:minmax(0,1fr)}.cw-content-layout__search,.cw-content-layout__trailing{grid-column:1;grid-row:auto}.cw-content-layout__trailing{justify-content:flex-start}.cw-content-layout__filters{margin-inline:-2px;padding-inline:10px}.cw-content-layout__footer{align-items:flex-start;flex-direction:column}}
@media(prefers-reduced-motion:reduce){.cw-content-layout__skeleton,.cw-content-layout__skeleton-stat,.cw-content-layout__skeleton-line{animation:none}}
</style>
