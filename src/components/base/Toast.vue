<script lang="ts">
export interface ToastProps {
  message: string
  title?: string
  open?: boolean
  tone?: 'neutral' | 'success' | 'info' | 'warning' | 'danger'
  position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center'
  duration?: number | null
  actionLabel?: string
  dismissible?: boolean
  portaled?: boolean
}
</script>
<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
const props = withDefaults(defineProps<ToastProps>(), {
  open: true,
  tone: 'neutral',
  position: 'bottom-right',
  duration: null,
  dismissible: true,
  portaled: true,
})
const emit = defineEmits<{ 'update:open': [value: boolean]; dismiss: []; action: [] }>()
let timer: ReturnType<typeof setTimeout> | undefined
function clearTimer() { if (timer) clearTimeout(timer); timer = undefined }
function startTimer() { clearTimer(); if (props.open && props.duration != null && props.duration > 0) timer = setTimeout(dismiss, props.duration) }
function dismiss() { clearTimer(); emit('update:open', false); emit('dismiss') }
watch(() => [props.open, props.duration], startTimer, { immediate: true })
onBeforeUnmount(clearTimer)
</script>
<template>
  <Teleport to="body" :disabled="!portaled">
    <div class="cw-toast-position" :class="portaled ? `cw-toast-position--${position}` : 'cw-toast-position--inline'" aria-live="polite">
      <Transition name="cw-toast">
        <div v-if="open" class="cw-toast-card" :class="`cw-toast-card--${tone}`" :role="tone === 'danger' ? 'alert' : 'status'" @mouseenter="clearTimer" @mouseleave="startTimer" @focusin="clearTimer" @focusout="startTimer">
          <span class="cw-toast-icon" aria-hidden="true"><slot name="icon"><CrosswayaIcon.CircleCheck v-if="tone === 'success'" :size="20" /><CrosswayaIcon.CircleExclamationPoint v-else-if="tone === 'danger' || tone === 'warning'" :size="20" /><CrosswayaIcon.Info v-else :size="20" /></slot></span>
          <div class="cw-toast-copy"><strong v-if="title">{{ title }}</strong><div><slot>{{ message }}</slot></div><button v-if="actionLabel" type="button" class="cw-toast-action" @click="$emit('action')">{{ actionLabel }}</button><slot name="actions" /></div>
          <button v-if="dismissible" type="button" class="cw-toast-close" aria-label="Dismiss notification" @click="dismiss"><CrosswayaIcon.X :size="18" /></button>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
<style scoped>
.cw-toast-position{position:fixed;z-index:1300;display:flex;max-width:calc(100vw - 32px);width:min(380px,calc(100vw - 32px));pointer-events:none}.cw-toast-position--top-right{top:calc(16px + env(safe-area-inset-top));right:16px}.cw-toast-position--top-center{top:calc(16px + env(safe-area-inset-top));left:50%;transform:translateX(-50%)}.cw-toast-position--bottom-right{bottom:calc(16px + env(safe-area-inset-bottom));right:16px}.cw-toast-position--bottom-center{bottom:calc(16px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%)}
.cw-toast-position--inline{position:static;width:100%;max-width:none}
.cw-toast-card{display:flex;align-items:flex-start;gap:12px;width:100%;padding:14px;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:14px;background:var(--surface);color:var(--ink);box-shadow:0 14px 42px #24242626;pointer-events:auto;font-size:14px}.cw-toast-card--success{border-left-color:var(--mint-ink)}.cw-toast-card--warning{border-left-color:var(--blue-ink)}.cw-toast-card--danger{border-left-color:var(--danger)}.cw-toast-icon{display:grid;place-items:center;flex:none;color:var(--accent)}.cw-toast-card--success .cw-toast-icon{color:var(--mint-ink)}.cw-toast-card--danger .cw-toast-icon{color:var(--danger)}.cw-toast-copy{flex:1;min-width:0}.cw-toast-copy strong{display:block;margin-bottom:2px;font-weight:700}.cw-toast-action{min-height:32px;margin:8px 0 0;padding:0;border:0;background:transparent;color:var(--accent);font:inherit;font-weight:600;cursor:pointer}.cw-toast-close{display:grid;place-items:center;flex:none;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:var(--muted);cursor:pointer}.cw-toast-close:hover{background:var(--subtle)}
.cw-toast-enter-active,.cw-toast-leave-active{transition:opacity .2s,transform .2s}.cw-toast-enter-from,.cw-toast-leave-to{opacity:0;transform:translateY(12px)}
@media(max-width:600px){.cw-toast-position:not(.cw-toast-position--inline){left:16px!important;right:16px!important;top:auto!important;bottom:calc(16px + env(safe-area-inset-bottom))!important;transform:none!important;width:auto;max-width:none}.cw-toast-card{border-radius:16px}}
@media(prefers-reduced-motion:reduce){.cw-toast-enter-active,.cw-toast-leave-active{transition-duration:0s}}
</style>
