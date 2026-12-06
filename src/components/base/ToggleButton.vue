<script lang="ts">import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'; export interface ToggleButtonProps { label: string; modelValue?: boolean; icon?: CrosswayaIconName; disabled?: boolean }</script>
<script setup lang="ts">
import Button from './Button.vue'
withDefaults(defineProps<ToggleButtonProps>(), { modelValue: false })
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
<template><Button :icon="icon" :appearance="modelValue ? 'soft' : 'outline'" :variant="modelValue ? 'primary' : 'neutral'" :disabled="disabled" :aria-pressed="modelValue" @click="$emit('update:modelValue', !modelValue)">{{ label }}</Button></template>
