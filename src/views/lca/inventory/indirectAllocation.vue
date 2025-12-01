<template>
  <div class="allocation-container">
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <div class="table-container">
      <div class="table-header">
        <span class="table-title">分配方法选择</span>
        <div class="button-group">
          <el-button @click="goToAllocationIndex">返回列表</el-button>
          <el-button type="primary" :disabled="!isAllMethodsSelected" @click="handleConfirm"> 确认选择并继续 </el-button>
        </div>
      </div>

      <div class="allocation-methods" :class="methodsLayoutClass">
        <!-- 组织层 - 分为上下两部分 -->
        <div class="method-card organization-card">
          <div class="card-header">
            <el-icon><component :is="OfficeBuilding" /></el-icon>
            <h3>组织层分配方法</h3>
          </div>
          <el-divider />

          <!-- 分配到间接碳数据 -->
          <div class="method-section">
            <div class="section-title">分配到间接碳数据</div>
            <div class="method-options">
              <el-radio-group v-model="allocationMethods.organizationIndirect">
                <el-radio :value="'预估能耗'">预估能耗</el-radio>
                <el-radio :value="'专家意见'">专家意见</el-radio>
              </el-radio-group>
            </div>
          </div>

          <el-divider style="margin: 12px 0" />

          <!-- 分配到产品层 -->
          <div class="method-section">
            <div class="section-title">分配到产品层</div>
            <div class="method-options">
              <el-radio-group v-model="allocationMethods.organizationToProduct">
                <el-radio :value="'生产时长'">生产时长</el-radio>
              </el-radio-group>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="Allocation">
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { OfficeBuilding } from "@element-plus/icons-vue";
import { useTabsStore } from "@/stores/modules/tabs";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, getStepIndex, ALL_STEPS } from "@/utils/stepNavigation";

const tabStore = useTabsStore();
const router = useRouter();
const route = useRoute();
const projectId = route.params.projectId;

// 获取选择的分配层次
// const selectedLevel = ref((route.query.level as string) || "组织层");

// 导航配置
const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: true // 这个页面本身就在分配页面，所以为 true
});

// 动态计算显示的步骤
const steps = computed(() => {
  return calculateSteps({
    projectRange: navigationConfig.value.projectRange,
    hasMultiProcess: navigationConfig.value.hasMultiProcess,
    hasAllocation: navigationConfig.value.hasAllocation
  });
});

// 计算导航信息
const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.ALLOCATION_CONFIG, navigationConfig.value, projectId);
});

// 计算当前步骤索引
const currentStepIndex = computed(() => {
  return getStepIndex(steps.value, ALL_STEPS.ALLOCATION_CONFIG);
});

// 分配方法选择状态
const allocationMethods = ref({
  organizationIndirect: "" as string, // 组织层-分配到间接碳数据
  organizationToProduct: "" as string // 组织层-分配到产品层
});

// 加载导航配置
const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(projectId);
  navigationConfig.value = {
    ...config,
    hasAllocation: true // 这个页面本身就在分配页面，所以为 true
  };
};

// 初始化选择的分配方法
onMounted(async () => {
  await loadNavigationConfig(); // 加载导航配置
  const savedMethods = localStorage.getItem(`allocationMethods_${projectId}`);
  if (savedMethods) {
    const methods = JSON.parse(savedMethods);
    allocationMethods.value = {
      ...allocationMethods.value,
      ...methods
    };
  }
});

// 动态布局类
const methodsLayoutClass = computed(() => {
  return "layout-1";
});

// 判断是否所有需要的方法都已选择
const isAllMethodsSelected = computed(() => {
  return allocationMethods.value.organizationIndirect !== "" && allocationMethods.value.organizationToProduct !== "";
});

// 确认选择
const handleConfirm = () => {
  localStorage.setItem(`allocationMethods_${projectId}`, JSON.stringify(allocationMethods.value));
  console.log("保存到缓存。", allocationMethods.value);
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  // 跳转到参数配置页面
  router.push(`/lca/inventory/indirectAllocationParams/${projectId}`);
};

// 上一步
const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.previousPath) {
    router.push(navigation.value.previousPath);
  }
};

// 返回分配方法选择
const goToAllocationIndex = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/allocationIndex/${projectId}`);
};

// 下一步
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.nextPath) {
    router.push(navigation.value.nextPath);
  }
};
</script>

<style scoped>
.allocation-container {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 160px);
}
.table-container {
  display: flex;
  flex: 1;
  flex-direction: column;
  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--el-border-color-light);
}
.table-title {
  padding-left: 12px;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
  color: #303133;
  border-left: 4px solid #009688;
}
.button-group {
  display: flex;
  gap: 12px;
}
.allocation-methods {
  display: grid;
  flex: 1;
  gap: 24px;
  align-content: start;
  padding: 20px;
  border: 1px solid #dcdcdc;
  border-radius: 8px;
}

/* 1个卡片 - 单列居中 */
.allocation-methods.layout-1 {
  grid-template-columns: 1fr;
  max-width: 600px;
  margin: 0 auto;
}

/* 2个卡片 - 两列 */
.allocation-methods.layout-2 {
  grid-template-columns: repeat(2, 1fr);
}

/* 3个卡片 - 三列 */
.allocation-methods.layout-3 {
  grid-template-columns: repeat(3, 1fr);
}
.method-card {
  display: flex;
  flex-direction: column;
  min-width: 400px;
  height: 400px;
  min-height: 490px;
  padding: 24px;
  background-color: #ffffff;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  transition: all 0.3s;
}

/* 组织层卡片特殊样式 - 需要更高以容纳两个部分 */
.organization-card {
  height: 500px;
}
.method-card:hover {
  box-shadow: 0 4px 12px rgb(0 0 0 / 10%);
  transform: translateY(-2px);
}
.card-header {
  display: flex;
  gap: 12px;
  align-items: center;
}
.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.card-header .el-icon {
  font-size: 20px;
  color: var(--el-color-primary);
}

/* 方法部分样式 */
.method-section {
  display: flex;
  flex: 1;
  flex-direction: column;
}
.section-title {
  padding-left: 12px;
  margin: 0;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.5;
  color: #303133;
  border-left: 4px solid #009688;
}
.method-options {
  display: flex;
  flex: 1;
  align-items: center;
  padding-top: 8px;
}
.el-radio-group {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  width: 100%;
}
:deep(.el-radio) {
  display: flex;
  align-items: center;
  height: 36px;
  padding: 0 16px;
  margin: 0;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  transition: all 0.3s;
}
:deep(.el-radio.is-checked) {
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}
:deep(.el-radio:not(.is-disabled):hover) {
  border-color: var(--el-color-primary);
}
:deep(.el-radio__label) {
  font-size: 14px;
}

/* 组织层分隔线样式 */
:deep(.el-divider--horizontal) {
  margin: 16px 0;
}
</style>
