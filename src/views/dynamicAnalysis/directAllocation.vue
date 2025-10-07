<template>
  <div class="allocation-container">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="step" :class="['step-box', { active: index === 0 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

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
        <div v-if="shouldShowMethod('organization')" class="method-card organization-card">
          <div class="card-header">
            <el-icon><component :is="OfficeBuilding" /></el-icon>
            <h3>组织层分配方法</h3>
          </div>
          <el-divider />

          <!-- 分配到直接生产碳数据 -->
          <div class="method-section">
            <div class="section-title">分配到直接生产碳数据</div>
            <div class="method-options">
              <el-radio-group v-model="allocationMethods.organizationDirect">
                <el-radio :value="'预估能耗'">预估能耗</el-radio>
                <el-radio :value="'专家意见'">专家意见</el-radio>
              </el-radio-group>
            </div>
          </div>

          <el-divider style="margin: 12px 0" />

          <!-- 分配到产线层 -->
          <div class="method-section">
            <div class="section-title">分配到产线层</div>
            <div class="method-options">
              <el-radio-group v-model="allocationMethods.organizationToLine">
                <el-radio :value="'产线复杂度'">产线复杂度</el-radio>
                <el-radio :value="'产品产量'">产品产量</el-radio>
                <el-radio :value="'专家意见'">专家意见</el-radio>
              </el-radio-group>
            </div>
          </div>
        </div>

        <!-- 产线层 -->
        <div v-if="shouldShowMethod('productionLine')" class="method-card">
          <div class="card-header">
            <el-icon><component :is="SetUp" /></el-icon>
            <h3>产线层分配方法</h3>
          </div>
          <el-divider />
          <div class="method-options">
            <el-radio-group v-model="allocationMethods.productionLine">
              <el-radio :value="'预估能耗'">预估能耗</el-radio>
              <el-radio :value="'专家意见'">专家意见</el-radio>
            </el-radio-group>
          </div>
        </div>

        <!-- 设备层 -->
        <div v-if="shouldShowMethod('equipment')" class="method-card">
          <div class="card-header">
            <el-icon><component :is="Monitor" /></el-icon>
            <h3>设备层分配方法</h3>
          </div>
          <el-divider />
          <div class="method-options">
            <el-radio-group v-model="allocationMethods.equipment">
              <el-radio :value="'特征过程数'">特征过程数</el-radio>
              <el-radio :value="'加工时间'">加工时间</el-radio>
              <!-- 只有在设备层作为起始层次时才显示生产状态 -->
              <el-radio v-if="selectedLevel === '设备层'" :value="'生产状态'">生产状态</el-radio>
              <!-- 只有在设备层作为起始层次时才显示产品面积和产品重量 -->
              <el-radio v-if="selectedLevel === '设备层'" :value="'产品面积'">产品面积</el-radio>
              <el-radio v-if="selectedLevel === '设备层'" :value="'产品重量'">产品重量</el-radio>
            </el-radio-group>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" name="Allocation">
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { OfficeBuilding, SetUp, Monitor } from "@element-plus/icons-vue";
import { useTabsStore } from "@/stores/modules/tabs";

const tabStore = useTabsStore();
const router = useRouter();
const route = useRoute();
const projectId = route.params.projectId;

// 获取选择的分配层次
const selectedLevel = ref((route.query.level as string) || "组织层");

// 定义步骤
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];

// 分配方法选择状态
const allocationMethods = ref({
  organizationDirect: "" as string, // 组织层-分配到直接生产碳数据
  organizationToLine: "" as string, // 组织层-分配到产线层
  productionLine: "" as string,
  equipment: "" as string
});

// 初始化选择的分配方法
onMounted(() => {
  const savedMethods = localStorage.getItem(`directAllocationMethods_${projectId}`);
  if (savedMethods) {
    const methods = JSON.parse(savedMethods);
    allocationMethods.value = {
      ...allocationMethods.value,
      ...methods
    };
  }
});

// 根据选择的层次判断应该显示哪些方法
const shouldShowMethod = (methodType: string) => {
  const levelHierarchy: Record<string, string[]> = {
    组织层: ["organization", "productionLine", "equipment"],
    产线层: ["productionLine", "equipment"],
    设备层: ["equipment"]
  };

  return levelHierarchy[selectedLevel.value]?.includes(methodType) || false;
};

// 计算显示的方法数量，用于动态布局
const visibleMethodsCount = computed(() => {
  let count = 0;
  if (shouldShowMethod("organization")) count++;
  if (shouldShowMethod("productionLine")) count++;
  if (shouldShowMethod("equipment")) count++;
  return count;
});

// 动态布局类
const methodsLayoutClass = computed(() => {
  return `layout-${visibleMethodsCount.value}`;
});

// 判断是否所有需要的方法都已选择
const isAllMethodsSelected = computed(() => {
  const requiredMethods: string[] = [];

  if (shouldShowMethod("organization")) {
    requiredMethods.push(allocationMethods.value.organizationDirect);
    requiredMethods.push(allocationMethods.value.organizationToLine);
  }
  if (shouldShowMethod("productionLine")) {
    requiredMethods.push(allocationMethods.value.productionLine);
  }
  if (shouldShowMethod("equipment")) {
    requiredMethods.push(allocationMethods.value.equipment);
  }

  return requiredMethods.every(method => method !== "");
});

// 确认选择
const handleConfirm = () => {
  localStorage.setItem(`directAllocationMethods_${projectId}`, JSON.stringify(allocationMethods.value));
  console.log("保存到缓存。", allocationMethods.value);
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  // 传递选择的层次和工序ID到参数配置页面
  const processId = route.query.processId;
  router.push(`/dynamicAnalysis/directAllocationParams/${projectId}?level=${selectedLevel.value}&processId=${processId}`);
};

// 上一步
const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/project/index`);
};

// 返回分配方法选择
const goToAllocationIndex = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/project/index`);
};

// 下一步
const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/dynamicAnalysis/${projectId}`);
};
</script>

<style scoped>
.allocation-container {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 160px);
}
.header {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin-bottom: 16px;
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
  color: #777777;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}
.step-box.active {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}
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
