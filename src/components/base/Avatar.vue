<script lang="ts">
export interface AvatarProps { variant?: 'person' | 'team' | 'ai'; initials?: string; label: string }
</script>
<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
withDefaults(defineProps<AvatarProps>(), { variant: 'person' })
</script>
<template>
  <span class="inline-flex items-center gap-2">
    <span
      class="inline-flex size-11 shrink-0 items-center justify-center font-semibold"
      :class="variant === 'ai' ? 'rounded-sm bg-[linear-gradient(140deg,var(--color-ai-start),var(--color-ai-end))] text-accent' : variant === 'team' ? 'rounded-pill bg-subtle text-ink' : 'rounded-pill bg-[linear-gradient(120deg,var(--color-avatar-start),var(--color-avatar-middle)_62%,var(--color-avatar-end))] text-avatar-foreground'"
      :aria-hidden="variant === 'ai' ? 'true' : undefined"
      :aria-label="variant === 'ai' ? undefined : label"
      :role="variant === 'ai' ? undefined : 'img'"
    >
      <CrosswayaIcon.Sparkles v-if="variant === 'ai'" :size="22" aria-hidden="true" />
      <template v-else>{{ initials }}</template>
    </span>
    <span v-if="variant === 'ai'" class="text-sm font-semibold text-ink">{{ label }}</span>
  </span>
</template>
