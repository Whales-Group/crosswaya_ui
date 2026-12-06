<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'
import type { ButtonAppearance, ButtonVariant } from './Button.vue'
export interface IconButtonProps { icon: CrosswayaIconName; label: string; appearance?: ButtonAppearance; variant?: ButtonVariant; size?: 'small' | 'medium' | 'large'; disabled?: boolean; loading?: boolean }
</script>
<script setup lang="ts">
import Button from './Button.vue'
withDefaults(defineProps<IconButtonProps>(), { appearance: 'outline', variant: 'neutral', size: 'medium' })
</script>
<template><Button :icon="icon" :aria-label="label" :appearance="appearance" :variant="variant" :size="size" :disabled="disabled" :loading="loading" icon-only /></template>
