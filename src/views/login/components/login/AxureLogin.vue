<template>
  <section :class="['axure-login', themeClass]">
    <div class="axure-login__content">
      <div class="axure-login__intro">
        <p class="intro__welcome">产品碳足迹评价系统</p>
        <p class="intro__subtitle">助力企业实现数智化产品碳足迹核算</p>
        <div class="intro__divider"></div>
        <ul class="intro__highlights">
          <!-- <li></li> -->
          <li>大模型赋能</li>
          <li>全链路可追溯</li>
        </ul>
      </div>

      <div class="axure-login__card">
        <header class="card__header">
          <p class="card__title">欢迎登录</p>
        </header>
        <LoginForm :theme="theme" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import LoginForm from "../LoginForm.vue";

const props = defineProps<{
  theme?: "light" | "dark";
}>();

const theme = computed(() => props.theme ?? "light");
const themeClass = computed(() => `theme-${theme.value}`);
</script>

<style scoped lang="scss">
@import "./axure-login.scss";
</style>
