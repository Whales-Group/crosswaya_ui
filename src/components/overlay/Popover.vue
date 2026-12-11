<script lang="ts">
export interface PopoverProps {
  open?: boolean
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
  label?: string
  width?: string
  /** Inner spacing for the floating panel. Set to 0 for flush, edge-to-edge content. */
  panelPadding?: string
  /** Size to the rendered content while keeping the panel inside maxWidth. */
  fitContent?: boolean
  /** Maximum width before content wraps onto additional lines. */
  maxWidth?: string
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import { useFloatingPosition, useOverlayEngine } from '../../composables/overlayEngine'

const props = withDefaults(defineProps<PopoverProps>(), {
  open: false,
  placement: 'bottom-start',
  label: 'Open menu',
  fitContent: true,
  maxWidth: 'min(420px, calc(100vw - 16px))',
  panelPadding: '8px',
})
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const isOpen = computed(() => props.open)
const placement = computed(() => props.placement)
const id = useId()
const panelSizeStyle = computed(() => {
  return {
    width: props.fitContent ? 'max-content' : props.width ?? 'min(320px, calc(100vw - 16px))',
    maxWidth: props.maxWidth,
    padding: props.panelPadding,
  }
})
const { trigger, panel } = useOverlayEngine(isOpen, {
  closeOnOutside: true,
  onClose: () => emit('update:open', false),
})
const { style, position } = useFloatingPosition(isOpen, trigger, panel, placement)
function toggle() { if (!props.disabled) emit('update:open', !props.open) }
defineExpose({ position })
</script>

<template>
  <span ref="trigger" class="cw-popover-trigger" @click="toggle">
    <slot name="trigger" :open="open" :toggle="toggle">
      <button type="button" class="cw-popover-default-trigger" :disabled="disabled" :aria-label="label" :aria-expanded="open" :aria-controls="id" aria-haspopup="dialog">
        {{ label }} <CrosswayaIcon.ChevronDown :size="16" />
      </button>
    </slot>
  </span>
  <Teleport to="body">
    <div v-if="open" :id="id" ref="panel" class="cw-popover-panel" :style="[style, panelSizeStyle]" role="dialog" :aria-label="label" tabindex="-1" @click.stop>
      <slot :close="() => emit('update:open', false)" />
    </div>
  </Teleport>
</template>

<style scoped>
.cw-popover-trigger{display:inline-flex;vertical-align:middle}.cw-popover-default-trigger{display:inline-flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:0 14px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;cursor:pointer}.cw-popover-default-trigger:hover{border-color:var(--accent)}.cw-popover-default-trigger:disabled{opacity:.5;cursor:not-allowed}
.cw-popover-panel{box-sizing:border-box;max-height:min(420px,calc(100dvh - 24px));overflow:auto;overflow-wrap:anywhere;padding:8px;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink);box-shadow:0 16px 48px #24242626}
</style>
