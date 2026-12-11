<script lang="ts">
export interface ContentFilterPopoverProps {
  title?: string
  activeCount?: number
  clearable?: boolean
  disabled?: boolean
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
}
</script>

<script setup lang="ts">
import { ref } from 'vue'
import Button from '../base/Button.vue'
import Divider from '../display/Divider.vue'
import IconButton from '../base/IconButton.vue'
import Popover from '../overlay/Popover.vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

withDefaults(defineProps<ContentFilterPopoverProps>(), {
  title: 'Filters',
  activeCount: 0,
  clearable: false,
  disabled: false,
  placement: 'bottom-end',
})
const emit = defineEmits<{ clear: [] }>()
const open = ref(false)
</script>

<template>
  <Popover v-model:open="open" :label="title" :placement="placement" :disabled="disabled" :fit-content="false" width="min(360px, calc(100vw - 24px))" panel-padding="0">
    <template #trigger>
      <button class="cw-content-filter__trigger" type="button" :disabled="disabled" :aria-expanded="open">
        <CrosswayaIcon.ListFilter :size="16" aria-hidden="true" />
        <span>{{ title }}</span>
        <span v-if="activeCount > 0" class="cw-content-filter__count">{{ activeCount }}</span>
      </button>
    </template>
    <template #default="{ close }">
      <div class="cw-content-filter__panel">
        <header class="cw-content-filter__header">
          <strong>{{ title }}</strong>
          <IconButton class="cw-content-filter__close" icon="X" label="Close filters" appearance="ghost" variant="neutral" size="small" @click="close()" />
        </header>
        <Divider class="cw-content-filter__divider" />
        <div class="cw-content-filter__fields"><slot :close="close" /></div>
        <Divider class="cw-content-filter__divider" />
        <footer class="cw-content-filter__footer">
          <Button v-if="clearable" variant="tertiary" appearance="ghost" size="small" @click="emit('clear')">Clear</Button>
          <Button size="small" @click="close()">Done</Button>
        </footer>
      </div>
    </template>
  </Popover>
</template>

<style scoped>
.cw-content-filter__trigger{display:inline-flex;min-height:38px;align-items:center;gap:8px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:13px;font-weight:550;white-space:nowrap;cursor:pointer}
.cw-content-filter__trigger:hover:not(:disabled),.cw-content-filter__trigger[aria-expanded="true"]{border-color:color-mix(in srgb,var(--accent) 55%,var(--line));color:var(--accent)}
.cw-content-filter__trigger:disabled{cursor:not-allowed;opacity:.55}
.cw-content-filter__count{display:grid;min-width:20px;height:20px;place-items:center;padding:0 5px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:11px;font-weight:700}
.cw-content-filter__panel{overflow:hidden;background:var(--surface)}
.cw-content-filter__header,.cw-content-filter__footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px}
.cw-content-filter__header strong{font-size:14px}
.cw-content-filter__close{flex:none}
.cw-content-filter__divider{margin:0 14px}
.cw-content-filter__fields{display:grid;gap:14px;max-height:min(55vh,460px);overflow:auto;padding:16px}
.cw-content-filter__footer{justify-content:flex-end}
</style>
