<script lang="ts">
export interface NumberFieldProps {
    id: string;
    label: string;
    modelValue?: number | null;
    min?: number;
    max?: number;
    step?: number;
    helper?: string;
    error?: string;
    disabled?: boolean;
}
</script>
<script setup lang="ts">
import Label from './Label.vue'
const props = withDefaults(defineProps<NumberFieldProps>(), {
    modelValue: null,
    step: 1,
});
const emit = defineEmits<{ "update:modelValue": [value: number | null] }>();
function update(raw: string) {
    const value = raw === "" ? null : Number(raw);
    if (value === null || Number.isFinite(value))
        emit("update:modelValue", value);
}
function adjust(direction: number) {
    const next = (props.modelValue ?? 0) + direction * props.step;
    emit(
        "update:modelValue",
        Math.min(props.max ?? Infinity, Math.max(props.min ?? -Infinity, next)),
    );
}
</script>
<template>
    <div class="cw-number">
        <Label :html-for="id">{{ label }}</Label>
        <div class="cw-number-wrap">
            <button
                type="button"
                :disabled="
                    disabled ||
                    (min != null && modelValue != null && modelValue <= min)
                "
                :aria-label="`Decrease ${label}`"
                @click="adjust(-1)"
            >
                −</button
            ><input
                :id="id"
                type="number"
                inputmode="decimal"
                :value="modelValue ?? ''"
                :min="min"
                :max="max"
                :step="step"
                :disabled="disabled"
                :aria-invalid="error ? 'true' : undefined"
                :aria-describedby="
                    error ? `${id}-error` : helper ? `${id}-helper` : undefined
                "
                @input="update(($event.target as HTMLInputElement).value)"
            /><button
                type="button"
                :disabled="
                    disabled ||
                    (max != null && modelValue != null && modelValue >= max)
                "
                :aria-label="`Increase ${label}`"
                @click="adjust(1)"
            >
                +
            </button>
        </div>
        <p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p>
        <p v-else-if="helper" :id="`${id}-helper`" class="cw-helper">
            {{ helper }}
        </p>
    </div>
</template>
<style scoped>
.cw-number {
    display: grid;
    align-content: start;
    gap: 8px;
}
.cw-number label {
    font-size: 14px;
    font-weight: 600;
}
.cw-number-wrap {
    display: flex;
    align-items: center;
    box-sizing: border-box;
    height: 44px;
    border: 1px solid var(--color-input-border);
    border-radius: 12px;
    background: var(--surface);
}
.cw-number-wrap:hover,
.cw-number-wrap:focus-within {
    border-color: var(--accent);
}
.cw-number-wrap:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.cw-number-wrap input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    text-align: center;
    color: var(--ink);
    font: inherit;
}
.cw-number-wrap button {
    width: 44px;
    height: 100%;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: 20px;
    cursor: pointer;
}
.cw-number-wrap button:disabled {
    opacity: 0.35;
    cursor: not-allowed;
}
.cw-error,
.cw-helper {
    margin: 0;
    font-size: 12px;
}
.cw-error {
    color: var(--danger);
}
.cw-helper {
    color: var(--muted);
}
</style>
