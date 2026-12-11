<script lang="ts">
export interface TextareaProps {
    id: string;
    label: string;
    modelValue?: string;
    rows?: number;
    placeholder?: string;
    helper?: string;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    maxLength?: number;
    showCharacterCount?: boolean;
}
</script>
<script setup lang="ts">
import Label from './Label.vue'
withDefaults(defineProps<TextareaProps>(), {
    modelValue: "",
    rows: 4,
    showCharacterCount: false,
});
defineEmits<{ "update:modelValue": [value: string] }>();
</script>
<template>
    <div class="cw-textarea">
        <Label :html-for="id" :required="required">{{ label }}</Label><textarea
            :id="id"
            :value="modelValue"
            :rows="rows"
            :placeholder="placeholder"
            :disabled="disabled"
            :required="required"
            :maxlength="maxLength"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="
                error ? `${id}-error` : helper ? `${id}-helper` : undefined
            "
            @input="
                $emit(
                    'update:modelValue',
                    ($event.target as HTMLTextAreaElement).value,
                )
            "
        />
        <div
            v-if="error || helper || (showCharacterCount && maxLength !== undefined)"
            class="cw-textarea-bottom"
        >
            <p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p>
            <p v-else-if="helper" :id="`${id}-helper`">{{ helper }}</p>
            <span v-if="showCharacterCount && maxLength !== undefined"
                >{{ modelValue.length }}/{{ maxLength }}</span
            >
        </div>
    </div>
</template>
<style scoped>
.cw-textarea {
    display: grid;
    align-content: start;
    gap: 8px;
}
.cw-textarea label {
    font-size: 14px;
    font-weight: 600;
}
.cw-textarea textarea {
    width: 100%;
    min-height: 100px;
    padding: 12px 14px;
    resize: none;
    border: 1px solid var(--color-input-border);
    border-radius: 12px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
    line-height: 1.5;
    transition: border-color .16s ease, box-shadow .16s ease;
}
.cw-textarea textarea:hover,
.cw-textarea textarea:focus-visible {
    border-color: var(--accent);
}
.cw-textarea textarea:focus-visible {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
    outline: none;
}
.cw-textarea textarea[aria-invalid="true"] {
    border-color: var(--danger);
}
.cw-textarea textarea[aria-invalid="true"]:focus-visible {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger) 14%, transparent);
}
.cw-textarea textarea::placeholder {
    color: var(--muted);
}
.cw-textarea textarea:disabled {
    background: var(--subtle);
    opacity: 0.65;
    cursor: not-allowed;
}
.cw-textarea-bottom {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    color: var(--muted);
    font-size: 12px;
}
.cw-textarea-bottom p {
    margin: 0;
}
.cw-textarea-bottom span {
    margin-left: auto;
}
.cw-error {
    color: var(--danger);
}
</style>
