<template>
  <NuxtPage />
</template>

<script setup lang="ts">
import '~/assets/main.css';
</script>

<style>
html {
  font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: var(--paper-10, #fff);
  color: var(--ink-100, #0a0a0a);
}
body { margin: 0; padding: 0; min-height: 100vh; }
*, *::before, *::after { box-sizing: border-box; }
</style>
