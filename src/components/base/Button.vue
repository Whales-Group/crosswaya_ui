<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'neutral' | 'danger'
export type ButtonAppearance = 'filled' | 'outline' | 'soft' | 'ghost' | 'link'
export interface ButtonProps {
  variant?: ButtonVariant
  appearance?: ButtonAppearance
  size?: 'small' | 'medium' | 'large'
  shape?: 'pill' | 'rounded' | 'square'
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  icon?: CrosswayaIconName
  iconPosition?: 'start' | 'end'
  iconOnly?: boolean
  ariaLabel?: string
}
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'primary',
  size: 'medium',
  shape: 'pill',
  type: 'button',
  iconPosition: 'start',
})

const tone = computed(() => props.variant === 'destructive' || props.variant === 'danger'
  ? 'danger'
  : props.variant === 'secondary' || props.variant === 'neutral' ? 'neutral' : 'primary')
const treatment = computed(() => props.appearance ?? (
  props.variant === 'secondary' ? 'soft' : props.variant === 'tertiary' ? 'ghost' : 'filled'
))
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    :aria-label="ariaLabel"
    class="cw-button"
    :class="[
      `cw-button--${tone}`,
      `cw-button--${treatment}`,
      `cw-button--${size}`,
      `cw-button--${shape}`,
      { 'cw-button--icon-only': iconOnly, 'cw-button--full': fullWidth },
    ]"
  >
    <span v-if="loading" class="cw-button__spinner" aria-hidden="true" />
    <component :is="CrosswayaIcon[icon]" v-else-if="icon && iconPosition === 'start'" :size="size === 'small' ? 16 : 18" />
    <slot v-if="!iconOnly" />
    <component :is="CrosswayaIcon[icon]" v-if="!loading && icon && iconPosition === 'end'" :size="size === 'small' ? 16 : 18" />
  </button>
</template>

<style scoped>
.cw-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:44px;min-height:44px;padding:0 20px;border:1px solid transparent;color:var(--ink);font:inherit;font-size:14px;font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;transition:background-color .16s,border-color .16s,box-shadow .16s,color .16s}
.cw-button:hover:not(:disabled){border-color:var(--accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 14%,transparent)}
.cw-button--link{min-width:0;min-height:0;padding:0;border-color:transparent;box-shadow:none}
.cw-button--link:hover:not(:disabled){border-color:transparent;box-shadow:none;background:transparent;color:var(--color-accent-hover)}
.cw-button:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.cw-button:disabled{opacity:.5;cursor:not-allowed}
.cw-button--primary.cw-button--filled{background:var(--accent);color:white}.cw-button--primary.cw-button--filled:hover:not(:disabled){background:var(--color-accent-hover)}
.cw-button--neutral.cw-button--filled{background:var(--ink);color:white}.cw-button--danger.cw-button--filled{background:var(--danger);color:white}
.cw-button--outline{background:var(--surface);border-color:var(--color-input-border)}.cw-button--primary.cw-button--outline{color:var(--accent)}.cw-button--danger.cw-button--outline{color:var(--danger);border-color:var(--danger)}
.cw-button--soft{background:var(--subtle)}.cw-button--primary.cw-button--soft{background:var(--accent-soft);color:var(--accent)}.cw-button--danger.cw-button--soft{background:var(--danger-soft);color:var(--danger)}
.cw-button--ghost,.cw-button--link{background:transparent}.cw-button--primary.cw-button--ghost,.cw-button--primary.cw-button--link{color:var(--accent)}.cw-button--danger.cw-button--ghost,.cw-button--danger.cw-button--link{color:var(--danger)}.cw-button--link{text-decoration:underline;text-underline-offset:3px}
.cw-button--small{min-height:36px;padding-inline:14px;font-size:13px}.cw-button--large{min-height:52px;padding-inline:24px;font-size:16px}.cw-button--pill{border-radius:999px}.cw-button--rounded{border-radius:12px}.cw-button--square{border-radius:4px}.cw-button--icon-only{width:44px;padding:0}.cw-button--icon-only.cw-button--small{width:36px}.cw-button--icon-only.cw-button--large{width:52px}.cw-button--full{width:100%}
.cw-button.cw-button--link{min-width:0;min-height:0;padding:0;border-color:transparent}.cw-button.cw-button--link:hover:not(:disabled){border-color:transparent;box-shadow:none}
.cw-button__spinner{width:16px;height:16px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:cw-spin .7s linear infinite}@keyframes cw-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.cw-button__spinner{animation-duration:1.8s}}
</style>
