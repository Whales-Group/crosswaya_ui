<script lang="ts">export interface TooltipProps { text: string; placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end' }</script>
<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { useFloatingPosition } from '../../composables/overlayEngine'
const props = withDefaults(defineProps<TooltipProps>(), { placement: 'top-start' })
const open = ref(false)
const trigger = ref<HTMLElement | null>(null)
const panel = ref<HTMLElement | null>(null)
const id = useId()
const { style } = useFloatingPosition(open, trigger, panel, computed(() => props.placement))
</script>
<template><span ref="trigger" class="cw-tooltip-trigger" :aria-describedby="open ? id : undefined" @mouseenter="open = true" @mouseleave="open = false" @focusin="open = true" @focusout="open = false"><slot /></span><Teleport to="body"><div v-if="open" :id="id" ref="panel" role="tooltip" class="cw-tooltip" :style="style">{{ text }}</div></Teleport></template>
<style scoped>.cw-tooltip-trigger{display:inline-flex}.cw-tooltip{max-width:280px;padding:8px 10px;border-radius:8px;background:var(--ink);color:var(--surface);font-size:12px;line-height:1.35;box-shadow:0 8px 24px #24242633;pointer-events:none}</style>
