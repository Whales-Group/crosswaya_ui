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
<style scoped>.cw-tooltip-trigger{display:inline-flex}.cw-tooltip{box-sizing:border-box;max-width:280px;padding:10px 12px;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:12px;background:var(--surface);color:var(--ink);font-size:12px;font-weight:500;line-height:1.45;box-shadow:0 12px 32px #2424261c;pointer-events:none}</style>
