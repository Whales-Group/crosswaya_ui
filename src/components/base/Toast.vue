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
import Alert from '../feedback/Alert.vue'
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
        <Alert v-if="open" class="cw-toast-card" :title="title" :tone="tone" :dismissible="dismissible" @dismiss="dismiss" @mouseenter="clearTimer" @mouseleave="startTimer" @focusin="clearTimer" @focusout="startTimer">
          <template v-if="$slots.icon" #icon><slot name="icon" /></template>
          <slot>{{ message }}</slot>
          <button v-if="actionLabel" type="button" class="cw-toast-action" @click="$emit('action')">{{ actionLabel }}</button>
          <slot name="actions" />
        </Alert>
      </Transition>
    </div>
  </Teleport>
</template>
<style scoped>
.cw-toast-position{position:fixed;z-index:1300;display:flex;max-width:calc(100vw - 32px);width:min(380px,calc(100vw - 32px));pointer-events:none}.cw-toast-position--top-right{top:calc(16px + env(safe-area-inset-top));right:16px}.cw-toast-position--top-center{top:calc(16px + env(safe-area-inset-top));left:50%;transform:translateX(-50%)}.cw-toast-position--bottom-right{bottom:calc(16px + env(safe-area-inset-bottom));right:16px}.cw-toast-position--bottom-center{bottom:calc(16px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%)}
.cw-toast-position--inline{position:static;width:100%;max-width:none}
.cw-toast-card{box-sizing:border-box;width:100%;box-shadow:0 14px 42px #24242626;pointer-events:auto}.cw-toast-action{display:block;min-height:32px;margin:8px 0 0;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.cw-toast-enter-active,.cw-toast-leave-active{transition:opacity .2s,transform .2s}.cw-toast-enter-from,.cw-toast-leave-to{opacity:0;transform:translateY(12px)}
@media(max-width:600px){.cw-toast-position:not(.cw-toast-position--inline){left:16px!important;right:16px!important;top:auto!important;bottom:calc(16px + env(safe-area-inset-bottom))!important;transform:none!important;width:auto;max-width:none}.cw-toast-card{border-radius:16px}}
@media(prefers-reduced-motion:reduce){.cw-toast-enter-active,.cw-toast-leave-active{transition-duration:0s}}
</style>
