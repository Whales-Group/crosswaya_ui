<script lang="ts">
export interface ContentActionPopoverProps {
  title?: string
  label?: string
  disabled?: boolean
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
}
</script>

<script setup lang="ts">
import { ref } from 'vue'
import Divider from '../display/Divider.vue'
import Popover from '../overlay/Popover.vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

withDefaults(defineProps<ContentActionPopoverProps>(), {
  title: 'Actions',
  label: 'More actions',
  disabled: false,
  placement: 'bottom-end',
})
const open = ref(false)

function closeAfterAction(event: MouseEvent, close: () => void) {
  const target = event.target
  if (!(target instanceof Element)) return
  if (target.closest('[data-keep-open]')) return
  if (target.closest('button, [role="menuitem"], a')) close()
}
</script>

<template>
  <Popover v-model:open="open" :label="label" :placement="placement" :disabled="disabled" :fit-content="false" width="min(300px, calc(100vw - 24px))" panel-padding="0">
    <template #trigger>
      <button class="cw-content-actions__trigger" type="button" :disabled="disabled" :aria-label="label" :aria-expanded="open">
        <CrosswayaIcon.Ellipsis :size="18" aria-hidden="true" />
      </button>
    </template>
    <template #default="{ close }">
      <div class="cw-content-actions__panel">
        <strong class="cw-content-actions__title">{{ title }}</strong>
        <Divider class="cw-content-actions__divider" />
        <div class="cw-content-actions__items" @click="closeAfterAction($event, close)"><slot :close="close" /></div>
      </div>
    </template>
  </Popover>
</template>

<style scoped>
.cw-content-actions__trigger{display:grid;width:38px;height:38px;place-items:center;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);cursor:pointer}
.cw-content-actions__trigger:hover:not(:disabled),.cw-content-actions__trigger[aria-expanded="true"]{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));color:var(--accent)}
.cw-content-actions__trigger:disabled{cursor:not-allowed;opacity:.55}
.cw-content-actions__panel{overflow:hidden;background:var(--surface)}
.cw-content-actions__title{display:block;padding:12px 16px 10px;font-size:13px}
.cw-content-actions__divider{margin:0 16px}
.cw-content-actions__items{display:grid;gap:2px;padding:6px 8px 8px}
.cw-content-actions__items :deep(button),.cw-content-actions__items :deep(a),.cw-content-actions__items :deep([role="menuitem"]){max-width:100%}
</style>
