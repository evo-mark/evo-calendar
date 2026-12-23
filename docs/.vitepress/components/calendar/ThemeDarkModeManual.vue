<template>
  <Example centered>
    <div class="space-y-2">
      <div class="flex items-center space-x-2">
        <input id="darkmode" v-model="isDark" type="checkbox" />
        <label for="darkmode"> Dark Mode </label>
      </div>
      <VEvoCalendar :is-dark="isDark" />
    </div>
  </Example>
</template>
<script setup>
import { ref } from 'vue';
const isDark = ref(false);
</script>
