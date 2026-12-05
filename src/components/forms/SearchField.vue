<script lang="ts">
export interface SearchFieldProps { id: string; label?: string; modelValue?: string; placeholder?: string; disabled?: boolean; resultCount?: number | null }
</script>
<script setup lang="ts">
import TextField from './TextField.vue'
withDefaults(defineProps<SearchFieldProps>(), { label: 'Search', modelValue: '', placeholder: 'Search…' })
defineEmits<{ 'update:modelValue': [value: string]; submit: [query: string] }>()
</script>
<template>
  <div>
    <form role="search" @submit.prevent="$emit('submit', modelValue)">
      <TextField :id="id" :label="label" :model-value="modelValue" :placeholder="placeholder" :disabled="disabled" leading-icon="Search" clearable @update:model-value="$emit('update:modelValue', $event)" />
    </form>
    <p v-if="resultCount != null" class="cw-search-count" role="status" aria-live="polite">{{ resultCount }} {{ resultCount === 1 ? 'result' : 'results' }}</p>
  </div>
</template>
<style scoped>.cw-search-count{margin:8px 0 0;color:var(--muted);font-size:12px}</style>
