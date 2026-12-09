<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'
export interface DropdownMenuItem { id: string; label: string; icon?: CrosswayaIconName; disabled?: boolean; destructive?: boolean; separatorBefore?: boolean }
export interface DropdownMenuProps { id?: string; label: string; items: DropdownMenuItem[]; disabled?: boolean; showLabel?: boolean; placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' }
</script>

<script setup lang="ts">
import { nextTick, ref, useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Popover from './Popover.vue'
import Button from '../base/Button.vue'
import Label from '../forms/Label.vue'

const props = withDefaults(defineProps<DropdownMenuProps>(), { placement: 'bottom-start', showLabel: true })
const emit = defineEmits<{ select: [id: string] }>()
const open = ref(false)
const active = ref(0)
const buttons = ref<HTMLButtonElement[]>([])
const generatedId = useId()
function move(index: number) {
  const count = props.items.length
  if (!count) return
  let next = (index + count) % count
  for (let attempts = 0; attempts < count && props.items[next]?.disabled; attempts++) next = (next + 1) % count
  active.value = next
  nextTick(() => buttons.value[next]?.focus({ preventScroll: true }))
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    move(active.value + (event.key === 'ArrowDown' ? 1 : -1))
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    move(event.key === 'Home' ? 0 : props.items.length - 1)
  }
}
function choose(item: DropdownMenuItem) {
  if (item.disabled) return
  emit('select', item.id)
  open.value = false
}
</script>

<template>
  <div class="cw-dropdown-field">
    <Label v-if="showLabel" :html-for="id ?? generatedId">{{ label }}</Label>
    <Popover v-model:open="open" :label="label" :placement="placement" :disabled="disabled">
    <template #trigger="{ open: expanded }">
      <slot name="trigger" :open="expanded" :id="id ?? generatedId">
        <Button :id="id ?? generatedId" appearance="outline" :disabled="disabled" icon="ChevronDown" icon-position="end" :aria-expanded="expanded" aria-haspopup="menu">{{ label }}</Button>
      </slot>
    </template>
    <div class="cw-dropdown-menu" role="menu" :aria-label="label" @keydown="onKeydown">
      <template v-for="(item, index) in items" :key="item.id">
        <hr v-if="item.separatorBefore" class="cw-menu-divider" role="separator" />
        <button :ref="el => { if (el) buttons[index] = el as HTMLButtonElement }" type="button" role="menuitem" :disabled="item.disabled" class="cw-menu-item" :class="{ 'cw-menu-item--danger': item.destructive }" @click="choose(item)" @focus="active = index">
          <component :is="CrosswayaIcon[item.icon]" v-if="item.icon" :size="18" />
          {{ item.label }}
        </button>
      </template>
    </div>
    </Popover>
  </div>
</template>

<style scoped>
.cw-dropdown-field{display:inline-grid;align-content:start;gap:8px}.cw-dropdown-menu{min-width:176px}.cw-menu-item{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 12px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-size:14px;text-align:left;cursor:pointer}.cw-menu-item:hover,.cw-menu-item:focus-visible{background:var(--accent-soft);outline:none}.cw-menu-item--danger{color:var(--danger)}.cw-menu-item--danger:hover,.cw-menu-item--danger:focus-visible{background:color-mix(in srgb,var(--danger) 10%,transparent);color:var(--danger)}.cw-menu-item:disabled{opacity:.45;cursor:not-allowed}.cw-menu-divider{height:1px;margin:6px 8px;border:0;background:var(--line)}
</style>
