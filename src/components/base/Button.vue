<script lang="ts">
export interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'destructive'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
}
</script>
<script setup lang="ts">
withDefaults(defineProps<ButtonProps>(), { variant: 'primary', type: 'button' })
</script>
<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-pill px-5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    :class="{
      'bg-accent text-white hover:bg-accent-hover': variant === 'primary',
      'bg-subtle text-ink hover:bg-neutral-hover': variant === 'secondary',
      'bg-transparent text-accent hover:bg-accent-soft': variant === 'tertiary',
      'bg-danger text-white hover:opacity-90': variant === 'destructive',
    }"
  >
    <span v-if="loading">Loading…</span>
    <slot v-else />
  </button>
</template>
