<script lang="ts">
export interface AvatarProps {
  variant?: 'person' | 'team' | 'ai'
  initials?: string
  label: string
  /** Public image URL for a person or team avatar. */
  src?: string
  size?: number
}
</script>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

const props = withDefaults(defineProps<AvatarProps>(), { variant: 'person', size: 44 })
const imageFailed = ref(false)
const imageAvailable = computed(() => Boolean(props.src && !imageFailed.value && props.variant !== 'ai'))
const fallbackInitials = computed(() => {
  const provided = props.initials?.trim()
  if (provided) return provided
  return props.label.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part.charAt(0)).join('').toUpperCase()
})
const markStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  fontSize: `${Math.max(12, Math.round(props.size * 0.34))}px`,
}))

watch(() => props.src, () => { imageFailed.value = false })
</script>
<template>
  <span class="cw-avatar">
    <span
      class="cw-avatar__mark"
      :class="[`cw-avatar__mark--${variant}`, { 'cw-avatar__mark--image': imageAvailable }]"
      :style="markStyle"
      :aria-hidden="variant === 'ai' ? 'true' : undefined"
      :aria-label="variant === 'ai' ? undefined : label"
      :role="variant === 'ai' ? undefined : 'img'"
    >
      <img v-if="imageAvailable" :src="src" alt="" aria-hidden="true" @error="imageFailed = true" />
      <CrosswayaIcon.Sparkles v-if="variant === 'ai'" :size="22" aria-hidden="true" />
      <span v-else-if="!imageAvailable" class="cw-avatar__initials">{{ fallbackInitials }}</span>
    </span>
    <span v-if="variant === 'ai'" class="cw-avatar__label">{{ label }}</span>
  </span>
</template>

<style scoped>
.cw-avatar{display:inline-flex;align-items:center;gap:8px;vertical-align:middle}
.cw-avatar__mark{position:relative;display:inline-flex;flex:none;align-items:center;justify-content:center;overflow:hidden;border-radius:var(--radius-pill,999px);background:linear-gradient(120deg,var(--color-avatar-start),var(--color-avatar-middle) 62%,var(--color-avatar-end));color:var(--color-avatar-foreground);font:inherit;font-weight:650}
.cw-avatar__mark--team{background:var(--subtle);color:var(--ink)}
.cw-avatar__mark--ai{border-radius:var(--radius-sm,8px);background:linear-gradient(140deg,var(--color-ai-start),var(--color-ai-end));color:var(--accent)}
.cw-avatar__mark img{width:100%;height:100%;object-fit:cover}
.cw-avatar__initials{font-size:inherit;line-height:1;text-transform:uppercase}
.cw-avatar__label{color:var(--ink);font-size:14px;font-weight:600}
</style>
