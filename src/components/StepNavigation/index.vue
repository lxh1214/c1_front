<template>
  <div class="step-navigation-header">
    <button class="nav-button" @click="handlePrevious">上一步</button>
    <div class="steps-container">
      <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === currentStepIndex }]">
        {{ step }}
      </div>
    </div>
    <button class="nav-button" @click="handleNext">下一步</button>
  </div>
</template>

<script setup lang="ts">
interface Props {
  steps: string[];
  currentStepIndex?: number;
}

withDefaults(defineProps<Props>(), {
  currentStepIndex: 0
});

const emit = defineEmits<{
  (e: "previous"): void;
  (e: "next"): void;
}>();

const handlePrevious = () => {
  emit("previous");
};

const handleNext = () => {
  emit("next");
};
</script>

<style scoped lang="scss">
@import "./index.scss";
</style>
