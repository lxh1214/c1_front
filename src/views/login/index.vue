<template>
  <div :class="['login-container', themeClass]">
    <AxureLogin :theme="theme" />
  </div>
</template>

<script setup lang="ts" name="login">
import { computed } from "vue";
import { useRoute } from "vue-router";
import AxureLogin from "./components/login/AxureLogin.vue";

const route = useRoute();
const theme = computed<"light" | "dark">(() =>
  route.path === "/login/light" || route.query.theme === "light" ? "light" : "dark"
);
const themeClass = computed(() => `theme-${theme.value}`);
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
