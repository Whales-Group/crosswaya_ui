<script lang="ts">
export interface BadgeProps {
  status: 'Completed' | 'Pending' | 'Failed' | 'Scheduled' | 'New' | 'Demo'
}
</script>
<script setup lang="ts">
defineProps<BadgeProps>()
</script>
<template>
  <span
    class="inline-flex items-center rounded-pill px-3 py-1 text-xs font-semibold"
    :class="{
      'bg-mint text-mint-ink': status === 'Completed',
      'bg-blue text-blue-ink': status === 'Pending' || status === 'Scheduled' || status === 'New',
      'bg-danger-soft text-danger': status === 'Failed',
      'bg-accent-soft text-accent': status === 'Demo',
    }"
  >{{ status }}</span>
</template>
