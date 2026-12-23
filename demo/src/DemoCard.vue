<template>
  <section class="demo-card">
    <header>
      <h3>{{ title }}</h3>
      <p v-if="description" class="description">{{ description }}</p>
    </header>
    <div class="demo-body">
      <slot />
    </div>
    <footer v-if="$slots.value" class="demo-value">
      <slot name="value" />
    </footer>
  </section>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>
