<script lang="ts">
import type { ToastController } from '../../composables/toast'
export interface ToastProviderProps { controller?: ToastController; position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center' }
</script>
<script setup lang="ts">
import { createToastController, provideToast } from '../../composables/toast'
import Toast from '../base/Toast.vue'
const props = withDefaults(defineProps<ToastProviderProps>(), { position: 'bottom-right' })
const controller = provideToast(props.controller ?? createToastController())
</script>
<template>
  <slot />
  <Teleport to="body">
    <div class="cw-toast-viewport" :class="`cw-toast-viewport--${position}`" aria-label="Notifications">
      <Toast v-for="entry in controller.items.value" :key="entry.id" :open="entry.open" :message="entry.message" :title="entry.title" :tone="entry.tone" :duration="entry.duration" :action-label="entry.actionLabel" :portaled="false" @dismiss="controller.dismiss(entry.id)" @action="controller.action(entry.id)" />
    </div>
  </Teleport>
</template>
<style scoped>
.cw-toast-viewport{position:fixed;z-index:1300;display:flex;flex-direction:column;gap:8px;width:min(380px,calc(100vw - 32px));max-height:calc(100dvh - 32px);pointer-events:none}.cw-toast-viewport--top-right{top:calc(16px + env(safe-area-inset-top));right:16px}.cw-toast-viewport--top-center{top:calc(16px + env(safe-area-inset-top));left:50%;transform:translateX(-50%)}.cw-toast-viewport--bottom-right{bottom:calc(16px + env(safe-area-inset-bottom));right:16px}.cw-toast-viewport--bottom-center{bottom:calc(16px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%)}@media(max-width:600px){.cw-toast-viewport{left:16px;right:16px;top:auto;bottom:calc(16px + env(safe-area-inset-bottom));width:auto;transform:none}}
</style>
