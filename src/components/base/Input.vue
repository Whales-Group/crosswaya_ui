<script lang="ts">
export interface InputProps {
  id: string
  label: string
  modelValue?: string
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'search'
  helper?: string
  error?: string
  disabled?: boolean
  placeholder?: string
  autocomplete?: string
}
</script>
<script setup lang="ts">
import Label from '../forms/Label.vue'
withDefaults(defineProps<InputProps>(), { modelValue: '', type: 'text' })
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template>
  <div class="flex flex-col gap-2">
    <Label :html-for="id">{{ label }}</Label>
    <input
      :id="id"
      :value="modelValue"
      :type="type"
      :disabled="disabled"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? id + '-error' : helper ? id + '-helper' : undefined"
      class="min-h-[44px] w-full rounded-sm border border-input-border bg-surface px-4 text-md text-ink placeholder:text-muted disabled:cursor-not-allowed disabled:bg-subtle disabled:text-muted"
      :class="{ 'border-danger': !!error }"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <p v-if="error" :id="id + '-error'" class="text-xs text-danger">{{ error }}</p>
    <p v-else-if="helper" :id="id + '-helper'" class="text-xs text-muted">{{ helper }}</p>
  </div>
</template>
