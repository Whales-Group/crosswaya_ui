<script lang="ts">
export interface PasswordFieldProps {
    id: string;
    label: string;
    modelValue?: string;
    placeholder?: string;
    showLockIcon?: boolean;
    helper?: string;
    error?: string;
    disabled?: boolean;
    autocomplete?: string;
}
</script>
<script setup lang="ts">
import { ref } from "vue";
import { CrosswayaIcon } from "../../icons/CrosswayaIcon";
import Label from "./Label.vue";
withDefaults(defineProps<PasswordFieldProps>(), {
    modelValue: "",
    autocomplete: "current-password",
    showLockIcon: false,
});
defineEmits<{ "update:modelValue": [value: string] }>();
const visible = ref(false);
</script>
<template>
    <div class="cw-password-field">
        <Label :html-for="id">{{ label }}</Label>
        <div
            class="cw-password-wrap"
            :class="{ 'cw-password-wrap--error': error }"
        >
            <CrosswayaIcon.LockKeyhole
                v-if="showLockIcon"
                class="cw-password-lock"
                :size="18"
                aria-hidden="true"
            />
            <input
                :id="id"
                :value="modelValue"
                :type="visible ? 'text' : 'password'"
                :placeholder="placeholder"
                :autocomplete="autocomplete"
                :disabled="disabled"
                :aria-invalid="error ? 'true' : undefined"
                :aria-describedby="
                    error ? `${id}-error` : helper ? `${id}-helper` : undefined
                "
                @input="
                    $emit(
                        'update:modelValue',
                        ($event.target as HTMLInputElement).value,
                    )
                "
            />
            <button
                type="button"
                :disabled="disabled"
                :aria-label="visible ? 'Hide password' : 'Show password'"
                :aria-pressed="visible"
                @click="visible = !visible"
            >
                <CrosswayaIcon.EyeOff
                    v-if="visible"
                    :size="18"
                /><CrosswayaIcon.Eye v-else :size="18" />
            </button>
        </div>
        <p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p>
        <p v-else-if="helper" :id="`${id}-helper`" class="cw-helper">
            {{ helper }}
        </p>
    </div>
</template>
<style scoped>
.cw-password-field {
    display: grid;
    align-content: start;
    gap: 8px;
}
.cw-password-field label {
    font-size: 14px;
    font-weight: 600;
}
.cw-password-wrap {
    display: flex;
    align-items: center;
    border: 1px solid var(--color-input-border);
    border-radius: 12px;
    background: var(--surface);
}
.cw-password-wrap:focus-within,
.cw-password-wrap:hover {
    border-color: var(--accent);
}
.cw-password-wrap:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
}
.cw-password-wrap--error {
    border-color: var(--danger);
}
.cw-password-wrap--error:focus-within {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--danger) 14%, transparent);
}
.cw-password-lock {
    flex: none;
    margin-left: 14px;
    color: var(--muted);
}
.cw-password-wrap input {
    min-width: 0;
    flex: 1;
    min-height: 44px;
    padding: 0 14px 0 10px;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
}
.cw-password-wrap input::placeholder {
    color: var(--muted);
    opacity: 1;
}
.cw-password-wrap button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    color: var(--muted);
    cursor: pointer;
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
