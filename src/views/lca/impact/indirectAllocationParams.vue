<template>
  <div class="allocation-container">
    <!-- 步骤导航 -->
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="step in steps" :key="step" class="step-box">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>

    <!-- 主表单 -->
    <div class="table-container">
      <el-form ref="formRef" :model="params" :rules="rules" label-width="140px" label-position="top">
        <!-- 表头 -->
        <div class="table-header">
          <span class="table-title">分配参数配置</span>
          <div class="button-group">
            <el-button @click="goToPreviousStep">返回分配方法选择</el-button>
            <el-button type="primary" @click="handleSave">保存配置</el-button>
          </div>
        </div>

        <!-- 总能耗块（容器 + 卡） -->
        <div class="section">
          <div class="param-card total-energy">
            <div class="card-header">
              <h3 class="card-title">{{ selectedLevel }}总能耗</h3>
              <div class="card-meta"></div>
            </div>
            <div class="card-content">
              <div class="energy-vertical">
                <el-form-item :label="electricityField.label" :prop="electricityField.prop">
                  <el-input v-model="electricityField.model.value" type="number">
                    <template #append>{{ electricityField.unit }}</template>
                  </el-input>
                </el-form-item>
              </div>
            </div>
          </div>
        </div>

        <!-- 层次卡块（容器 + 多张卡） -->
        <div class="section">
          <div class="params-grid">
            <!-- 组织层参数 -->
            <div class="param-card organization-card">
              <div class="card-header">
                <h3 class="card-title">组织层参数</h3>
                <div class="card-meta"></div>
              </div>

              <!-- 分配到间接碳数据 -->
              <div class="card-section" v-if="selectedMethods.organizationIndirect">
                <div class="section-title">
                  <span>分配到间接碳数据</span>
                  <el-tag size="small">{{ selectedMethods.organizationIndirect }}</el-tag>
                </div>
                <div class="section-content">
                  <template v-if="selectedMethods.organizationIndirect === '预估能耗'">
                    <el-form-item label="生产能耗" prop="organizationLayer.organizationParameters.productionEnergy">
                      <el-input v-model="params.organizationLayer.organizationParameters.productionEnergy" type="number">
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                    <el-form-item label="办公能耗" prop="organizationLayer.organizationParameters.officeEnergy">
                      <el-input v-model="params.organizationLayer.organizationParameters.officeEnergy" type="number">
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationIndirect === '专家意见'">
                    <div class="slider-box">
                      <span>分配比例：{{ params.organizationLayer.organizationParameters.expertPercentage }}%</span>
                      <el-slider
                        v-model="params.organizationLayer.organizationParameters.expertPercentage"
                        :format-tooltip="value => `${value}%`"
                      />
                    </div>
                  </template>
                </div>
              </div>

              <el-divider style="margin: 12px 0" />

              <!-- 分配到产品层 -->
              <div class="card-section" v-if="selectedMethods.organizationToProduct">
                <div class="section-title">
                  <span>分配到产品层</span>
                  <el-tag size="small" type="success">{{ selectedMethods.organizationToProduct }}</el-tag>
                </div>
                <div class="section-content">
                  <el-form-item label="该产品加工时长" prop="organizationLayer.productLayerParameters.productProcessingTime">
                    <el-input v-model="params.organizationLayer.productLayerParameters.productProcessingTime" type="number">
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="所有产品加工时长" prop="organizationLayer.productLayerParameters.totalProcessingTime">
                    <el-input v-model="params.organizationLayer.productLayerParameters.totalProcessingTime" type="number">
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from "element-plus";
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { energyAllocationResponse } from "@/assets/mock/mockData";
import axios from "axios";
import { useTabsStore } from "@/stores/modules/tabs";

// ==================== 基础设置 ====================
const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const baseUrl = import.meta.env.VITE_BASE_URL;
const formRef = ref();

const projectId = route.params.projectId as string;
const selectedLevel = ref((route.query.level as string) || "组织层");
const selectedMethods = ref(JSON.parse(localStorage.getItem(`allocationMethods_${projectId}`) || "{}"));

// 步骤定义
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];

// ==================== 默认参数结构 ====================
const defaultParams = {
  projectId,
  totalEnergy: {
    electricityUsage: null
  },
  organizationLayer: {
    organizationMethod: null,
    organizationParameters: {
      productionEnergy: null,
      officeEnergy: null,
      expertPercentage: 50
    },
    productLayerMethod: null,
    productLayerParameters: {
      productProcessingTime: null,
      totalProcessingTime: null
    }
  }
};

// ==================== 工具函数 ====================
// 合并参数
const mergeParams = (savedParams: any) => {
  if (!savedParams) return defaultParams;

  return {
    ...defaultParams,
    ...savedParams,
    totalEnergy: { ...defaultParams.totalEnergy, ...savedParams.totalEnergy },
    organizationLayer: {
      ...defaultParams.organizationLayer,
      ...savedParams.organizationLayer,
      organizationParameters: {
        ...defaultParams.organizationLayer.organizationParameters,
        ...savedParams.organizationLayer?.organizationParameters
      },
      productLayerParameters: {
        ...defaultParams.organizationLayer.productLayerParameters,
        ...savedParams.organizationLayer?.productLayerParameters
      }
    }
  };
};

// ==================== 响应式数据 ====================
// 从 localStorage 读取已保存的参数，并合并默认结构
const savedParams = JSON.parse(localStorage.getItem(`indirectAllocationParams_${projectId}`) || "null");
const params = ref(mergeParams(savedParams));

// ==================== 计算属性 ====================

// 电能字段配置 - 间接碳数据分配仅需要电能
const electricityField = {
  key: "electricity",
  label: "电能",
  unit: "kWh",
  prop: "totalEnergy.electricityUsage",
  model: {
    get value() {
      return params.value.totalEnergy.electricityUsage;
    },
    set value(v: any) {
      params.value.totalEnergy.electricityUsage = v;
    }
  }
};

// ==================== 表单验证规则 ====================
// 生成验证规则
const req = (cond: boolean, message: string, trigger: "blur" | "change" = "blur") =>
  cond ? [{ required: true, message, trigger }] : [{ required: false, trigger }];

const rules = computed(() => {
  const sm = selectedMethods.value;
  return {
    "totalEnergy.electricityUsage": req(true, "请输入用电量"),
    "organizationLayer.organizationParameters.productionEnergy": req(sm.organizationIndirect === "预估能耗", "请输入生产能耗"),
    "organizationLayer.organizationParameters.officeEnergy": req(sm.organizationIndirect === "预估能耗", "请输入办公能耗"),
    "organizationLayer.organizationParameters.expertPercentage": req(
      sm.organizationIndirect === "专家意见",
      "请设置分配比例",
      "change"
    ),
    "organizationLayer.productLayerParameters.productProcessingTime": req(
      sm.organizationToProduct === "生产时长",
      "请输入该产品加工时长"
    ),
    "organizationLayer.productLayerParameters.totalProcessingTime": req(
      sm.organizationToProduct === "生产时长",
      "请输入所有产品加工时长"
    )
  };
});

// ==================== API调用 ====================
// 获取分配数据
const fetchEnergyAllocation = async (requestData: any) => {
  try {
    const response = await axios.post(`${baseUrl}/api/carbon/inDirectAllocationFunction`, requestData);
    energyAllocationResponse.value = response.data.data.processes || [];
    console.log("获取间接分配数据成功", response.data.data);
  } catch (err) {
    console.error("调用接口失败：", err);
  }
};

// 构建
const buildCleanParams = () => {
  const cleanParams: any = { projectId, totalEnergy: {} };
  const sm = selectedMethods.value;

  // 统一采集能源字段
  cleanParams.totalEnergy.electricityUsage = params.value.totalEnergy.electricityUsage;

  // 组织层
  cleanParams.organizationLayer = {};

  // 分配到间接碳数据
  if (sm.organizationIndirect) {
    cleanParams.organizationLayer.organizationMethod = sm.organizationIndirect;
    cleanParams.organizationLayer.organizationParameters =
      sm.organizationIndirect === "预估能耗"
        ? {
            productionEnergy: params.value.organizationLayer.organizationParameters.productionEnergy,
            officeEnergy: params.value.organizationLayer.organizationParameters.officeEnergy
          }
        : { expertPercentage: params.value.organizationLayer.organizationParameters.expertPercentage };
  }

  // 分配到产品层
  if (sm.organizationToProduct) {
    cleanParams.organizationLayer.productLayerMethod = sm.organizationToProduct;
    cleanParams.organizationLayer.productLayerParameters = {
      productProcessingTime: params.value.organizationLayer.productLayerParameters.productProcessingTime,
      totalProcessingTime: params.value.organizationLayer.productLayerParameters.totalProcessingTime
    };
  }

  return cleanParams;
};

// ==================== 事件处理 ====================
// 保存配置
const handleSave = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    const cleanParams = buildCleanParams();
    // 构建发送给后端的数据
    const requestData = { ...cleanParams };

    // 保存到localStorage
    localStorage.setItem(`indirectAllocationParams_${projectId}`, JSON.stringify(cleanParams));
    console.log("保存到缓存。", cleanParams);
    // 调用接口获取分配数据
    await fetchEnergyAllocation(requestData);

    ElMessage.success("保存配置成功");
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("请完善必填项");
  }
};

// 导航函数
const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/indirectAllocation/${projectId}`);
};

const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/impact/index/${projectId}`);
};

// ==================== 生命周期 ====================
onMounted(() => {
  const savedParams = localStorage.getItem(`indirectAllocationParams_${projectId}`);
  if (savedParams) {
    params.value = mergeParams(JSON.parse(savedParams));
  }
});
</script>

<style scoped>
.allocation-container {
  min-height: 100vh;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  margin-bottom: 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.table-container {
  --content-max-width: 1100px;

  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.steps-container {
  display: flex;
  justify-content: space-between;
  width: 80%;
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
.step-box:first-child {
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
.button-group {
  display: flex;
  gap: 12px;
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
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.param-card {
  box-sizing: border-box;
  width: 100%;
  padding: 20px;
  background: #ffffff;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
}
.organization-card,
.production-line-card,
.equipment-card {
  display: flex;
  flex-direction: column;
}
.section {
  box-sizing: border-box;
  max-width: var(--content-max-width);
  padding: 0 20px;
  margin: 0 auto 20px;
}
.card-header {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  align-items: center;
  min-height: 44px;
  margin-bottom: 16px;
}
.card-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--el-text-color-primary);
}
.card-meta {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  min-height: 24px;
}
.card-content {
  flex: 1;
  padding: 16px 0;
}
.energy-vertical {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.card-section {
  display: flex;
  flex: 1;
  flex-direction: column;
}
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}
.section-content {
  flex: 1;
  padding: 8px 0;
}
.params-grid {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 0;
  margin: 0;
}
.slider-box {
  padding: 20px;
}
.slider-box span {
  display: block;
  margin-bottom: 12px;
}
:deep(.el-form-item) {
  width: 100%;
  margin-bottom: 12px;
}
:deep(.el-form-item__label) {
  font-weight: 500;
}
:deep(.el-input) {
  width: 100%;
}
:deep(.el-input-group__append) {
  padding: 0 12px;
}
</style>
