<script lang="ts">
export interface OtpFieldProps {
    id: string;
    label: string;
    modelValue?: string;
    length?: number;
    disabled?: boolean;
    error?: string;
}
</script>
<script setup lang="ts">
import { computed, ref } from "vue";
import Label from "./Label.vue";
const props = withDefaults(defineProps<OtpFieldProps>(), {
    modelValue: "",
    length: 6,
});
const emit = defineEmits<{
    "update:modelValue": [value: string];
    complete: [value: string];
}>();
const boxes = ref<HTMLInputElement[]>([]);
const digits = computed(() =>
    props.modelValue.padEnd(props.length, " ").slice(0, props.length).split(""),
);
function setDigits(next: string[]) {
    const value = next.join("").replace(/\s/g, "").slice(0, props.length);
    emit("update:modelValue", value);
    if (value.length === props.length) emit("complete", value);
}
function onInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const digit = input.value.replace(/\D/g, "").slice(-1);
    const next = [...digits.value];
    next[index] = digit || " ";
    setDigits(next);
    if (digit) boxes.value[index + 1]?.focus();
}
function onPaste(event: ClipboardEvent) {
    const pasted = event.clipboardData
        ?.getData("text")
        .replace(/\D/g, "")
        .slice(0, props.length);
    if (!pasted) return;
    event.preventDefault();
    setDigits(pasted.padEnd(props.length, " ").split(""));
    boxes.value[Math.min(pasted.length, props.length - 1)]?.focus();
}
function onKeydown(event: KeyboardEvent, index: number) {
    if (event.key === "Backspace" && !digits.value[index]!.trim() && index > 0)
        boxes.value[index - 1]?.focus();
    if (event.key === "ArrowLeft") boxes.value[index - 1]?.focus();
    if (event.key === "ArrowRight") boxes.value[index + 1]?.focus();
}
</script>
<template>
    <div class="cw-otp">
        <Label :html-for="`${id}-0`">{{ label }}</Label>
        <div role="group" :aria-label="label" class="cw-otp-boxes">
            <input
                v-for="(_, index) in length"
                :id="`${id}-${index}`"
                :key="index"
                :ref="
                    (el) => {
                        if (el) boxes[index] = el as HTMLInputElement;
                    }
                "
                :value="digits[index]?.trim()"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                maxlength="1"
                autocomplete="one-time-code"
                :disabled="disabled"
                :aria-label="`Digit ${index + 1} of ${length}`"
                :aria-invalid="error ? 'true' : undefined"
                @input="onInput($event, index)"
                @paste="onPaste"
                @keydown="onKeydown($event, index)"
            />
        </div>
        <p v-if="error" role="alert">{{ error }}</p>
    </div>
</template>
<style scoped>
.cw-otp {
    display: grid;
    align-content: start;
    gap: 8px;
}
.cw-otp-boxes {
    display: flex;
    gap: 8px;
}
.cw-otp input {
    width: 44px;
    height: 52px;
    min-width: 0;
    border: 1px solid var(--color-input-border);
    border-radius: 12px;
    background: var(--surface);
    color: var(--ink);
    font: inherit;
    font-size: 22px;
    text-align: center;
}
.cw-otp input:hover,
.cw-otp input:focus {
    border-color: var(--accent);
}
.cw-otp input[aria-invalid="true"] {
    border-color: var(--danger);
}
.cw-otp p {
    margin: 0;
    color: var(--danger);
    font-size: 12px;
}
@media (max-width: 360px) {
    .cw-otp-boxes {
        gap: 4px;
    }
    .cw-otp input {
        width: calc((100vw - 56px) / 6);
    }
}
</style>
