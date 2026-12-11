<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'

export interface ContentOverviewTile {
  id: string
  eyebrow?: string
  status?: string
  title: string
  description?: string
  disabled?: boolean
  onClick?: () => void
}

export interface ContentOverviewFooterItem {
  id?: string
  icon: CrosswayaIconName
  title: string
  description: string
}

export interface ContentOverviewProps {
  primaryTitle: string
  primaryItems: ContentOverviewTile[]
  footerItems?: ContentOverviewFooterItem[]
  emptyMessage?: string
}
</script>

<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

withDefaults(defineProps<ContentOverviewProps>(), {
  footerItems: () => [],
  emptyMessage: 'Nothing to show yet.',
})

function activateItem(item: ContentOverviewTile) {
  if (!item.disabled) item.onClick?.()
}
</script>

<template>
  <section class="cw-content-overview">
    <div class="cw-content-overview__main" :class="{ 'cw-content-overview__main--solo': !$slots.secondary && !$slots.tertiary }">
      <section class="cw-content-overview__primary" :aria-label="primaryTitle">
        <div class="cw-content-overview__primary-heading">
          <h3>{{ primaryTitle }}</h3>
          <div v-if="$slots['primary-action']" class="cw-content-overview__primary-action">
            <slot name="primary-action" />
          </div>
        </div>

        <div v-if="primaryItems.length" class="cw-content-overview__items">
          <component
            :is="item.onClick && !item.disabled ? 'button' : 'div'"
            v-for="item in primaryItems"
            :key="item.id"
            :type="item.onClick && !item.disabled ? 'button' : undefined"
            :aria-disabled="item.disabled || undefined"
            class="cw-content-overview__item"
            :class="{
              'cw-content-overview__item--interactive': item.onClick && !item.disabled,
              'cw-content-overview__item--disabled': item.disabled,
            }"
            @click="activateItem(item)"
          >
            <div class="cw-content-overview__item-meta">
              <p v-if="item.eyebrow" class="cw-content-overview__eyebrow" :title="item.eyebrow">{{ item.eyebrow }}</p>
              <p v-if="item.status" class="cw-content-overview__status" :title="item.status">{{ item.status }}</p>
            </div>
            <div v-if="$slots.leading" class="cw-content-overview__leading">
              <slot name="leading" :item="item" />
            </div>
            <div class="cw-content-overview__copy">
              <p class="cw-content-overview__title" :title="item.title">{{ item.title }}</p>
              <p v-if="item.description" class="cw-content-overview__description" :title="item.description">{{ item.description }}</p>
            </div>
            <div v-if="$slots.trailing" class="cw-content-overview__trailing">
              <slot name="trailing" :item="item" />
            </div>
          </component>
        </div>
        <p v-else class="cw-content-overview__empty">{{ emptyMessage }}</p>
      </section>

      <div v-if="$slots.secondary || $slots.tertiary" class="cw-content-overview__side">
        <section v-if="$slots.secondary" class="cw-content-overview__side-section">
          <slot name="secondary" />
        </section>
        <section v-if="$slots.tertiary" class="cw-content-overview__side-section">
          <slot name="tertiary" />
        </section>
      </div>
    </div>

    <div v-if="footerItems.length || $slots.footer" class="cw-content-overview__footer">
      <slot name="footer">
        <div v-for="(item, index) in footerItems" :key="item.id ?? `${item.title}-${index}`" class="cw-content-overview__footer-item">
          <span class="cw-content-overview__footer-icon" aria-hidden="true">
            <component :is="CrosswayaIcon[item.icon]" :size="17" />
          </span>
          <div class="cw-content-overview__footer-copy">
            <p>{{ item.title }}</p>
            <span>{{ item.description }}</span>
          </div>
        </div>
      </slot>
    </div>
  </section>
</template>

<style scoped>
.cw-content-overview{overflow:hidden;min-width:0;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink)}
.cw-content-overview__main{display:grid;min-width:0;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;padding:16px}
.cw-content-overview__main--solo{grid-template-columns:minmax(0,1fr)}
.cw-content-overview__primary{min-width:0}
.cw-content-overview__primary-heading{display:flex;min-width:0;align-items:center;justify-content:space-between;gap:8px;margin-bottom:16px}
.cw-content-overview__primary-heading h3{overflow:hidden;margin:0;font-size:16px;font-weight:650;text-overflow:ellipsis;white-space:nowrap}
.cw-content-overview__primary-action{flex:none}
.cw-content-overview__items{display:grid;gap:10px}
.cw-content-overview__item{display:flex;width:100%;min-width:0;min-height:66px;align-items:center;gap:8px;overflow:hidden;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:inherit;font:inherit;text-align:left}
.cw-content-overview__item--interactive{cursor:pointer;transition:background-color .16s,border-color .16s}
.cw-content-overview__item--interactive:hover{border-color:color-mix(in srgb,var(--accent) 36%,var(--line));background:var(--subtle)}
.cw-content-overview__item--interactive:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.cw-content-overview__item--disabled{opacity:.55}
.cw-content-overview__item-meta{display:grid;width:80px;min-width:0;flex:none;gap:2px;overflow:hidden}
.cw-content-overview__eyebrow,.cw-content-overview__status,.cw-content-overview__title,.cw-content-overview__description{overflow:hidden;margin:0;text-overflow:ellipsis;white-space:nowrap}
.cw-content-overview__eyebrow{font-size:13px;font-weight:550}
.cw-content-overview__status,.cw-content-overview__description{color:var(--muted);font-size:12px}
.cw-content-overview__leading{flex:none}
.cw-content-overview__copy{min-width:0;flex:1;overflow:hidden}
.cw-content-overview__title{font-size:14px;font-weight:600}
.cw-content-overview__trailing{max-width:40%;flex:none;overflow:hidden}
.cw-content-overview__side{display:grid;min-width:0;align-content:start;gap:24px}
.cw-content-overview__side-section{min-width:0}
.cw-content-overview__empty{display:grid;min-height:108px;place-items:center;margin:0;padding:24px;border:1px dashed var(--line);border-radius:12px;color:var(--muted);font-size:13px;text-align:center}
.cw-content-overview__footer{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;padding:16px;border-top:1px solid var(--line)}
.cw-content-overview__footer-item{display:flex;min-width:0;align-items:flex-start;gap:12px}
.cw-content-overview__footer-icon{display:grid;width:36px;height:36px;flex:none;place-items:center;border-radius:50%;background:var(--accent-soft);color:var(--accent)}
.cw-content-overview__footer-copy{min-width:0}
.cw-content-overview__footer-copy p{margin:0;font-size:13px;font-weight:650}
.cw-content-overview__footer-copy span{display:block;margin-top:4px;color:var(--muted);font-size:12px;line-height:1.5}
@media(max-width:880px){.cw-content-overview__main{grid-template-columns:minmax(0,1fr)}.cw-content-overview__side{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}}
@media(max-width:620px){.cw-content-overview__main{gap:18px;padding:12px}.cw-content-overview__side,.cw-content-overview__footer{grid-template-columns:minmax(0,1fr)}.cw-content-overview__item{gap:7px;padding:10px}.cw-content-overview__item-meta{width:64px}.cw-content-overview__footer{gap:16px;padding:14px}}
</style>
