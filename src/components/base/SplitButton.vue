<script lang="ts">import type { DropdownMenuItem } from '../overlay/DropdownMenu.vue'; export interface SplitButtonProps { label: string; items: DropdownMenuItem[]; disabled?: boolean; loading?: boolean }</script>
<script setup lang="ts">
import Button from './Button.vue'
import DropdownMenu from '../overlay/DropdownMenu.vue'
defineProps<SplitButtonProps>()
defineEmits<{ click: []; select: [id: string] }>()
</script>
<template><div class="cw-split-button"><Button shape="rounded" :disabled="disabled" :loading="loading" @click="$emit('click')">{{ label }}</Button><DropdownMenu :label="`${label} options`" :items="items" :disabled="disabled || loading" :show-label="false" @select="$emit('select', $event)"><template #trigger="{ id, open }"><Button :id="id" shape="rounded" icon="ChevronDown" icon-only :aria-label="`${label} options`" :aria-expanded="open" :disabled="disabled || loading" /></template></DropdownMenu></div></template>
<style scoped>.cw-split-button{display:inline-flex;align-items:flex-end;gap:2px}.cw-split-button :deep(.cw-dropdown-field){display:inline-flex}</style>
