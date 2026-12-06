<script lang="ts">
export interface FieldGroupProps {
    legend: string;
    description?: string;
    error?: string;
    disabled?: boolean;
}
</script>
<script setup lang="ts">
import { useId } from "vue";
defineProps<FieldGroupProps>();
const id = useId();
</script>
<template>
    <fieldset
        class="cw-field-group"
        :disabled="disabled"
        :aria-describedby="description || error ? id : undefined"
    >
        <legend>{{ legend }}</legend>
        <p
            v-if="description || error"
            :id="id"
            :class="error ? 'cw-error' : 'cw-description'"
        >
            {{ error || description }}
        </p>
        <div class="cw-field-group-content"><slot /></div>
    </fieldset>
</template>
<style scoped>
.cw-field-group {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
}
.cw-field-group legend {
    padding: 0;
    font-size: 14px;
    font-weight: 700;
}
.cw-description,
.cw-error {
    margin: 4px 0 0;
    font-size: 12px;
}
.cw-description {
    color: var(--muted);
}
.cw-error {
    color: var(--danger);
}
.cw-field-group-content {
    display: grid;
    gap: 12px;
    margin-top: 12px;
}
</style>
