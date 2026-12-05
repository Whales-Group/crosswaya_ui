<script lang="ts" setup>
import { provideDashboard, type DashboardController } from '../../composables/dashboard'

const props = defineProps<{ controller: DashboardController }>()
provideDashboard(props.controller)
</script>

<template><slot /></template>
