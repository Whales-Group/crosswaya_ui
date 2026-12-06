<script lang="ts">export interface BottomSheetProps { open?: boolean; title: string; description?: string; dismissible?: boolean }</script>
<script setup lang="ts">
import Modal from './Modal.vue'
withDefaults(defineProps<BottomSheetProps>(), { open: false, dismissible: true })
defineEmits<{ 'update:open': [value: boolean] }>()
</script>
<template><Modal :open="open" :title="title" :description="description" :dismissible="dismissible" placement="bottom" @update:open="$emit('update:open', $event)"><slot /><template v-if="$slots.footer" #footer><slot name="footer" /></template></Modal></template>
