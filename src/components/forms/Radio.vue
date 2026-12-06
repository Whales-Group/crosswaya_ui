<script lang="ts">export interface RadioProps { id: string; name: string; label: string; value: string; modelValue?: string; description?: string; disabled?: boolean }</script>
<script setup lang="ts">
defineProps<RadioProps>()
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template>
  <label class="cw-radio" :for="id"><input :id="id" type="radio" :name="name" :value="value" :checked="modelValue === value" :disabled="disabled" :aria-describedby="description ? `${id}-description` : undefined" @change="$emit('update:modelValue', value)" /><span><strong>{{ label }}</strong><small v-if="description" :id="`${id}-description`">{{ description }}</small></span></label>
</template>
<style scoped>.cw-radio{display:flex;align-items:flex-start;gap:12px;cursor:pointer}.cw-radio input{width:20px;height:20px;flex:none;margin:2px 0 0;accent-color:var(--accent);cursor:pointer}.cw-radio input:disabled{opacity:.5}.cw-radio span{display:grid;gap:2px}.cw-radio strong{font-size:14px;font-weight:600}.cw-radio small{color:var(--muted);font-size:12px}</style>
