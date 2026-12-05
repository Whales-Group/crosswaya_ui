<script lang="ts">
export interface ToastProps { message: string }
</script>
<script setup lang="ts">
defineProps<ToastProps>()
defineEmits<{ dismiss: [] }>()
</script>
<template>
  <div role="status" aria-live="polite" class="flex items-center gap-4 rounded-md bg-surface px-5 py-4 text-sm text-ink shadow-card">
    <span class="flex-1">{{ message }}</span>
    <button type="button" class="min-h-[44px] rounded-sm px-2 font-semibold text-accent" aria-label="Dismiss notification" @click="$emit('dismiss')">Dismiss</button>
  </div>
</template>
