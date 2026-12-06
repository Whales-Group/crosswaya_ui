<script lang="ts">export interface BannerProps { title: string; description?: string; tone?: 'info' | 'success' | 'warning' | 'danger'; actionLabel?: string; dismissible?: boolean }</script>
<script setup lang="ts">
import Alert from './Alert.vue'
withDefaults(defineProps<BannerProps>(), { tone: 'info' })
defineEmits<{ action: []; dismiss: [] }>()
</script>
<template><Alert :title="title" :tone="tone" :dismissible="dismissible" class="cw-banner" @dismiss="$emit('dismiss')"><p v-if="description">{{ description }}</p><slot /><button v-if="actionLabel" type="button" class="cw-banner-action" @click="$emit('action')">{{ actionLabel }}</button></Alert></template>
<style scoped>.cw-banner{border-radius:0}.cw-banner p{margin:0}.cw-banner-action{min-height:36px;margin-top:8px;padding:0 12px;border:1px solid currentColor;border-radius:999px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}.cw-banner-action:hover{border-color:var(--accent)}</style>
