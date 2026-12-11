<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'
import type { ContentLayoutProps } from './ContentLayout.vue'

export interface ContentDetailNavItem {
  id: string
  label: string
  description?: string
  icon?: CrosswayaIconName
  badge?: string | number
  disabled?: boolean
}

export interface ContentDetailLayoutProps extends ContentLayoutProps {
  detailNavItems: ContentDetailNavItem[]
  activeDetailId: string
  detailNavClass?: string
  detailBodyClass?: string
}
</script>

<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import ContentLayout from './ContentLayout.vue'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<ContentDetailLayoutProps>(), {
  layout: 'stacked',
  loading: false,
  fillHeight: false,
  addContentBorder: false,
  addContentColor: false,
  addContentRadius: false,
  stickyHeader: false,
})
const emit = defineEmits<{ 'update:activeDetailId': [id: string] }>()
const slots = useSlots()
const forwardedSlotNames = computed(() => Object.keys(slots).filter(name => !['default', 'detail-search', 'detail-leading', 'detail-body'].includes(name)))
</script>

<template>
  <ContentLayout
    v-bind="$attrs"
    :layout="layout"
    :loading="loading"
    :fill-height="fillHeight"
    :add-content-border="addContentBorder"
    :add-content-color="addContentColor"
    :add-content-radius="addContentRadius"
    :sticky-header="stickyHeader"
    :header-class="headerClass"
    :stats-class="statsClass"
    :content-class="contentClass"
  >
    <template v-for="slotName in forwardedSlotNames" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps || {}" />
    </template>

    <template #default>
      <div class="cw-content-detail" :class="{ 'cw-content-detail--fill': fillHeight }">
        <aside class="cw-content-detail__rail" :class="detailNavClass">
          <div v-if="$slots['detail-search'] || $slots['detail-leading']" class="cw-content-detail__rail-top">
            <div v-if="$slots['detail-search']"><slot name="detail-search" /></div>
            <div v-if="$slots['detail-leading']" class="cw-content-detail__leading"><slot name="detail-leading" /></div>
          </div>
          <nav class="cw-content-detail__nav" aria-label="Record sections">
            <button
              v-for="item in detailNavItems"
              :key="item.id"
              type="button"
              class="cw-content-detail__item"
              :class="{ 'cw-content-detail__item--active': item.id === activeDetailId }"
              :disabled="item.disabled"
              :aria-current="item.id === activeDetailId ? 'page' : undefined"
              @click="emit('update:activeDetailId', item.id)"
            >
              <component v-if="item.icon" :is="CrosswayaIcon[item.icon]" class="cw-content-detail__item-icon" :size="17" aria-hidden="true" />
              <span class="cw-content-detail__item-copy">
                <span class="cw-content-detail__item-label">{{ item.label }}</span>
                <span v-if="item.description" class="cw-content-detail__item-description">{{ item.description }}</span>
              </span>
              <span v-if="item.badge !== undefined && item.badge !== ''" class="cw-content-detail__badge">{{ item.badge }}</span>
            </button>
          </nav>
        </aside>
        <section class="cw-content-detail__body" :class="detailBodyClass">
          <slot name="detail-body"><slot /></slot>
        </section>
      </div>
    </template>
  </ContentLayout>
</template>

<style scoped>
.cw-content-detail{display:grid;min-width:0;min-height:560px;grid-template-columns:250px minmax(0,1fr)}
.cw-content-detail--fill{height:100%;min-height:0;flex:1}
.cw-content-detail__rail{display:flex;min-width:0;flex-direction:column;border-right:1px solid var(--line);background:color-mix(in srgb,var(--subtle) 28%,var(--surface))}
.cw-content-detail__rail-top{display:grid;gap:12px;padding:14px;border-bottom:1px solid var(--line)}
.cw-content-detail__leading{min-width:0}
.cw-content-detail__nav{display:flex;max-height:calc(100vh - 18rem);min-width:0;flex-direction:column;gap:4px;overflow-y:auto;padding:8px}
.cw-content-detail__item{display:flex;width:100%;min-width:0;align-items:flex-start;gap:9px;padding:10px;border:0;border-radius:10px;background:transparent;color:var(--ink);text-align:left;font:inherit;cursor:pointer;transition:background .14s,color .14s}
.cw-content-detail__item:hover:not(:disabled){background:var(--subtle)}
.cw-content-detail__item--active{background:var(--accent-soft);color:var(--accent);font-weight:600}
.cw-content-detail__item:disabled{cursor:not-allowed;opacity:.5}
.cw-content-detail__item-icon{flex:none;margin-top:1px}
.cw-content-detail__item-copy{display:grid;min-width:0;flex:1;gap:2px}
.cw-content-detail__item-label,.cw-content-detail__item-description{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cw-content-detail__item-label{font-size:13px}
.cw-content-detail__item-description{color:var(--muted);font-size:11px;font-weight:400}
.cw-content-detail__badge{flex:none;color:var(--muted);font-size:12px}
.cw-content-detail__body{min-width:0;overflow:auto;padding:20px}
@media(max-width:760px){.cw-content-detail{grid-template-columns:minmax(0,1fr)}.cw-content-detail__rail{border-right:0;border-bottom:1px solid var(--line)}.cw-content-detail__nav{max-height:280px}.cw-content-detail__body{padding:16px}}
</style>
