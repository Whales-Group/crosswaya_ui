<script lang="ts">
export interface CardProps {
    variant?: "standard" | "compact" | "ai";
    title?: string;
}
</script>
<script setup lang="ts">
withDefaults(defineProps<CardProps>(), { variant: "standard" });
</script>
<template>
    <section
        class="bg-surface text-ink"
        :class="
            variant === 'compact'
                ? 'rounded-md p-5'
                : 'rounded-lg p-6 shadow-card'
        "
    >
        <header
            v-if="title || $slots.badge || $slots.action"
            class="mb-4 flex items-center gap-3"
        >
            <h3 v-if="title" class="m-0 flex-1 text-[18px] font-semibold">
                {{ title }}
            </h3>
            <slot name="badge" />
            <slot name="action" />
        </header>
        <slot />
    </section>
</template>
