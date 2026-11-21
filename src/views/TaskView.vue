<script setup lang="ts">
import { useRoute } from "vue-router"

import TaskMonitor from "@/components/tasks/TaskMonitor.vue"

const route = useRoute()
</script>

<template>
  <div class="modal">
    <TaskMonitor :task="route.params.task"/>
  </div>
</template>
