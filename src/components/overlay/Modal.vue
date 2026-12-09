<script lang="ts">
export interface ModalProps {
  open?: boolean
  title: string
  description?: string
  placement?: 'center' | 'right' | 'bottom'
  size?: 'small' | 'medium' | 'large'
  dismissible?: boolean
  closeLabel?: string
  panelClass?: string
  headerClass?: string
  bodyClass?: string
  footerClass?: string
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import { useOverlayEngine } from '../../composables/overlayEngine'

const props = withDefaults(defineProps<ModalProps>(), {
  open: false,
  placement: 'center',
  size: 'medium',
  dismissible: true,
  closeLabel: 'Close dialog',
})
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
const isOpen = computed(() => props.open)
const titleId = useId()
const descriptionId = useId()
const { panel } = useOverlayEngine(isOpen, {
  modal: true,
  closeOnOutside: props.dismissible,
  onClose: () => { if (props.dismissible) emit('update:open', false) },
})
function close() { if (props.dismissible) emit('update:open', false) }
defineExpose({ close, panel })
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="cw-modal-backdrop" :class="`cw-modal-backdrop--${placement}`">
      <section
        ref="panel"
        class="cw-modal-panel"
        :class="[`cw-modal-panel--${placement}`, `cw-modal-panel--${size}`, panelClass]"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="description ? descriptionId : undefined"
        tabindex="-1"
      >
        <header class="cw-modal-header" :class="headerClass">
          <slot name="header" :close="close" :title-id="titleId" :description-id="descriptionId">
            <div class="cw-modal-heading">
              <h2 :id="titleId">{{ title }}</h2>
              <p v-if="description" :id="descriptionId">{{ description }}</p>
            </div>
          </slot>
          <button v-if="dismissible" type="button" class="cw-modal-close" :aria-label="closeLabel" @click="close">
            <CrosswayaIcon.X :size="20" />
          </button>
        </header>
        <div class="cw-modal-body" :class="bodyClass"><slot :close="close" /></div>
        <footer v-if="$slots.footer" class="cw-modal-footer" :class="footerClass"><slot name="footer" :close="close" /></footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.cw-modal-backdrop{position:fixed;inset:0;z-index:1000;display:flex;padding:16px;background:#24242680}.cw-modal-backdrop--center{align-items:center;justify-content:center}.cw-modal-backdrop--right{align-items:stretch;justify-content:flex-end;padding:0}.cw-modal-backdrop--bottom{align-items:flex-end;justify-content:center;padding:0}
.cw-modal-panel{box-sizing:border-box;display:flex;flex-direction:column;min-height:0;max-height:min(90dvh,760px);width:min(100%,560px);overflow:hidden;border:1px solid var(--line);border-radius:20px;background:var(--surface);color:var(--ink);box-shadow:0 24px 70px #24242640;outline:none}.cw-modal-panel--small{width:min(100%,420px)}.cw-modal-panel--large{width:min(100%,840px)}.cw-modal-panel--right{height:100dvh;max-height:100dvh;width:min(100%,480px);border-radius:20px 0 0 20px}.cw-modal-panel--bottom{width:min(100%,760px);max-height:90dvh;border-radius:24px 24px 0 0}
.cw-modal-header{flex:none;display:flex;align-items:flex-start;gap:16px;justify-content:space-between;padding:24px;border-bottom:1px solid var(--line)}.cw-modal-heading{min-width:0}.cw-modal-heading h2{margin:0;font-size:20px;line-height:1.25;font-weight:650}.cw-modal-heading p{margin:6px 0 0;color:var(--muted);font-size:14px}.cw-modal-close{display:grid;place-items:center;flex:none;width:36px;height:36px;margin:-6px -6px 0 0;border:1px solid transparent;border-radius:50%;background:var(--subtle);color:var(--ink);cursor:pointer}.cw-modal-close:hover{border-color:var(--accent)}
.cw-modal-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:24px}.cw-modal-footer{flex:none;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:16px 24px;border-top:1px solid var(--line);background:var(--surface)}
@media(max-width:560px){.cw-modal-backdrop--center{align-items:flex-end;padding:0}.cw-modal-panel--center{width:100%;max-height:90dvh;border-radius:24px 24px 0 0}.cw-modal-header,.cw-modal-body{padding:20px}.cw-modal-footer{padding:14px 20px calc(14px + env(safe-area-inset-bottom))}}
</style>
