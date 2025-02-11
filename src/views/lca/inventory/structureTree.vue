<template>
  <div class="header">
    <button class="nav-button" @click="goToPreviousStep">上一步</button>
    <div class="steps-container">
      <div v-for="step in steps" :key="step" :class="['step-box', { active: step === steps[0] }]">
        {{ step }}
      </div>
    </div>
    <button class="nav-button" @click="goToNextStep">下一步</button>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

// 从路由参数中获取 projectId
const projectId = route.params.projectId;

const steps = ref(["产品层次结构建模", "工艺流程建模"]);

// 上一步跳转
const goToPreviousStep = () => {
  router.push(`/lca/purposeScope/${projectId}`);
};

// 下一步跳转
const goToNextStep = () => {
  router.push(`/lca/inventory/materialIndex/${projectId}`);
};
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.nav-button {
  padding: 10px 20px;
  font-size: 16px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 5px;
  transition: background-color 0.3s;
}
.nav-button:hover {
  background-color: #007d6a;
}
.nav-button:disabled {
  cursor: not-allowed;
  background-color: #dcdcdc;
}
.steps-container {
  display: flex;
  justify-content: space-between;
  width: 80%;
  padding: 0 20px;
}
.step-box {
  position: relative;
  flex: 1;
  padding: 15px 10px;
  margin: 0 10px;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

/* 默认样式 */
.step-box:nth-child(1) {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}
.step-box:nth-child(2) {
  color: #777777;
  background-color: #f9f9f9;
}

/* 每个步骤框的箭头 */
.step-box::after {
  position: absolute;
  top: 50%;
  right: -20px;
  font-size: 20px;
  color: #009688;
  content: "→";
  transform: translateY(-50%);
}
.step-box:last-child::after {
  visibility: hidden;
}
</style>
