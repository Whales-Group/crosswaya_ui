<script lang="ts">
export interface TabItem {
    id: string;
    label: string;
    badge?: string | number;
}
export interface TabsProps {
    tabs: TabItem[];
    modelValue: string;
    label: string;
    indicator?: "pill" | "line" | "bold" | "surface";
}
</script>
<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
const props = defineProps<TabsProps>();
const emit = defineEmits<{ "update:modelValue": [id: string] }>();
const groupId = useId();
const buttons = ref<HTMLButtonElement[]>([]);
const root = ref<HTMLElement | null>(null);
const indicatorEl = ref<HTMLElement | null>(null);
const indicatorReady = ref(false);
let resizeObserver: ResizeObserver | undefined;
function positionIndicator() {
    const index = props.tabs.findIndex((tab) => tab.id === props.modelValue);
    const button = buttons.value[index];
    if (!button || !root.value || !indicatorEl.value) return;
    indicatorEl.value.style.left = `${button.offsetLeft}px`;
    indicatorEl.value.style.width = `${button.offsetWidth}px`;
}
watch(
    () => props.modelValue,
    async () => {
        await nextTick();
        positionIndicator();
    },
);
onMounted(async () => {
    await nextTick();
    positionIndicator();
    requestAnimationFrame(() => {
        indicatorReady.value = true;
    });
    if (typeof ResizeObserver !== "undefined" && root.value) {
        resizeObserver = new ResizeObserver(positionIndicator);
        resizeObserver.observe(root.value);
    }
});
onBeforeUnmount(() => resizeObserver?.disconnect());
function select(index: number) {
    const tab = props.tabs[index];
    if (!tab) return;
    emit("update:modelValue", tab.id);
    requestAnimationFrame(() => buttons.value[index]?.focus());
}
function onKeydown(event: KeyboardEvent, index: number) {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % props.tabs.length;
    else if (event.key === "ArrowLeft")
        next = (index - 1 + props.tabs.length) % props.tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = props.tabs.length - 1;
    else return;
    event.preventDefault();
    select(next);
}
</script>
<template>
    <div>
        <div
            ref="root"
            role="tablist"
            :aria-label="label"
            class="cw-tabs-list"
            :class="[
                `cw-tabs-list--${indicator ?? 'pill'}`,
                { 'cw-tabs-list--ready': indicatorReady },
            ]"
        >
            <span
                ref="indicatorEl"
                class="cw-tabs-indicator"
                aria-hidden="true"
            />
            <button
                v-for="(tab, index) in tabs"
                :id="groupId + '-tab-' + tab.id"
                :key="tab.id"
                :ref="
                    (el) => {
                        if (el) buttons[index] = el as HTMLButtonElement;
                    }
                "
                type="button"
                role="tab"
                :aria-selected="modelValue === tab.id"
                :aria-controls="groupId + '-panel-' + tab.id"
                :tabindex="modelValue === tab.id ? 0 : -1"
                class="cw-tab-trigger min-h-[44px] rounded-pill px-4 text-sm font-semibold text-muted"
                :class="{ 'cw-tab-trigger--active': modelValue === tab.id }"
                @click="select(index)"
                @keydown="onKeydown($event, index)"
            >
                <span>{{ tab.label }}</span
                ><span v-if="tab.badge != null" class="cw-tab-badge">{{
                    tab.badge
                }}</span
                ><slot :name="`badge-${tab.id}`" :tab="tab" />
            </button>
        </div>
        <div
            v-for="tab in tabs"
            :id="groupId + '-panel-' + tab.id"
            :key="tab.id"
            role="tabpanel"
            :aria-labelledby="groupId + '-tab-' + tab.id"
            :hidden="modelValue !== tab.id"
            tabindex="0"
        >
            <slot :name="tab.id" />
        </div>
    </div>
</template>
<style scoped>
.cw-tabs-list {
    position: relative;
    isolation: isolate;
    display: flex;
    width: 100%;
    min-height: 56px;
    align-items: center;
    gap: 4px;
    padding: 4px;
}
.cw-tabs-list--pill {
    border-radius: 999px;
    background: var(--subtle);
}
.cw-tabs-list--surface {
    border: 1px solid var(--line);
    border-radius: 16px;
    background: var(--surface);
}
.cw-tabs-list--surface .cw-tabs-indicator {
    border-radius: 12px;
    background: var(--accent-soft);
    box-shadow: none;
}
.cw-tabs-list--surface .cw-tab-trigger {
    border-radius: 12px;
}
.cw-tabs-list--line {
    border-bottom: 1px solid var(--line);
    padding-bottom: 0;
}
.cw-tabs-list--bold .cw-tabs-indicator {
    display: none;
}
.cw-tabs-indicator {
    opacity: 0;
    position: absolute;
    z-index: 0;
    left: 4px;
    top: 4px;
    bottom: 4px;
    width: 0;
    border-radius: 999px;
    background: var(--surface);
    box-shadow: var(--shadow-card);
    transition:
        left 0.24s cubic-bezier(0.2, 0.8, 0.2, 1),
        width 0.18s ease;
}
.cw-tabs-list--line .cw-tabs-indicator {
    top: auto;
    bottom: 0;
    height: 2px;
    border-radius: 2px;
    background: var(--accent);
    box-shadow: none;
}
.cw-tabs-list--ready .cw-tabs-indicator {
    opacity: 1;
}
.cw-tab-trigger {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    min-width: 0;
    min-height: 48px;
    padding: 0 16px;
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.2;
    cursor: pointer;
    gap: 8px;
    transition:
        color 0.18s ease,
        font-weight 0.18s ease;
}
.cw-tabs-list--line .cw-tab-trigger,
.cw-tabs-list--bold .cw-tab-trigger {
    border-radius: 8px 8px 0 0;
}
.cw-tab-trigger--active {
    color: var(--ink);
}
.cw-tabs-list--line .cw-tab-trigger--active,
.cw-tabs-list--surface .cw-tab-trigger--active {
    color: var(--accent);
}
.cw-tabs-list--bold .cw-tab-trigger--active {
    font-weight: 700;
}
.cw-tab-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent);
    font-size: 11px;
    line-height: 1;
    font-weight: 700;
}
@media (max-width: 700px) {
    .cw-tabs-list {
        min-height: 48px;
        padding: 4px;
    }
    .cw-tabs-indicator {
        left: 4px;
        top: 4px;
        bottom: 4px;
    }
    .cw-tab-trigger {
        min-height: 40px;
        padding-inline: 10px;
        font-size: 13px;
        gap: 8px;
    }
    .cw-tab-badge {
        min-width: 20px;
        height: 20px;
        padding-inline: 6px;
        font-size: 11px;
    }
}
.cw-tabs-list--line .cw-tab-badge {
    background: var(--subtle);
    color: var(--muted);
}
@media (prefers-reduced-motion: reduce) {
    .cw-tabs-indicator,
    .cw-tab-trigger {
        transition: none;
    }
}
</style>
