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
      <el-form ref="formRef" :model="params" :rules="rules" label-width="140px" label-position="top">
        <div class="table-header">
          <span class="table-title">分配参数配置</span>
          <div class="button-group">
            <el-button @click="goToPreviousStep">返回分配方法选择</el-button>
            <el-button type="primary" @click="handleSave">保存配置</el-button>
          </div>
        </div>

        <!-- 总能耗部分 -->
        <div class="param-card total-energy">
          <div class="card-header">
            <h3>总能耗</h3>
          </div>
          <div class="card-content">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="水能" prop="totalEnergy.waterUsage">
                  <el-input v-model="params.totalEnergy.waterUsage" type="number">
                    <template #append>m³</template>
                  </el-input>
                </el-form-item>
                <el-form-item label="天然气" prop="totalEnergy.gasUsage">
                  <el-input v-model="params.totalEnergy.gasUsage" type="number">
                    <template #append>m³</template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="电能" prop="totalEnergy.electricityUsage">
                  <el-input v-model="params.totalEnergy.electricityUsage" type="number">
                    <template #append>kWh</template>
                  </el-input>
                </el-form-item>
                <el-form-item label="柴油" prop="totalEnergy.oilUsage">
                  <el-input v-model="params.totalEnergy.oilUsage" type="number">
                    <template #append>L</template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </div>

        <div class="params-grid">
          <!-- 组织层参数 -->
          <div class="param-card" v-if="selectedMethods.organization">
            <div class="card-header">
              <h3>组织层参数</h3>
              <el-tag>{{ selectedMethods.organization }}</el-tag>
            </div>
            <div class="card-content">
              <template v-if="selectedMethods.organization === '预估能耗'">
                <el-form-item label="生产能耗" prop="organizationLayer.parameters.productionEnergy">
                  <el-input v-model="params.organizationLayer.parameters.productionEnergy" type="number">
                    <template #append>kWh</template>
                  </el-input>
                </el-form-item>
                <el-form-item label="办公能耗" prop="organizationLayer.parameters.officeEnergy">
                  <el-input v-model="params.organizationLayer.parameters.officeEnergy" type="number">
                    <template #append>kWh</template>
                  </el-input>
                </el-form-item>
              </template>
              <template v-else-if="selectedMethods.organization === '专家意见'">
                <div class="slider-box">
                  <span>分配比例：{{ params.organizationLayer.parameters.expertPercentage }}%</span>
                  <el-slider
                    v-model="params.organizationLayer.parameters.expertPercentage"
                    :format-tooltip="value => `${value}%`"
                  />
                </div>
              </template>
            </div>
          </div>

          <!-- 产线层参数 -->
          <div class="param-card" v-if="selectedMethods.productionLine">
            <div class="card-header">
              <h3>产线层参数</h3>
              <el-tag type="success">{{ selectedMethods.productionLine }}</el-tag>
            </div>
            <div class="card-content">
              <template v-if="selectedMethods.productionLine === '产品产量'">
                <el-form-item label="产品产量" prop="productionLineLayer.parameters.productQuantity">
                  <el-input v-model="params.productionLineLayer.parameters.productQuantity" type="number"> </el-input>
                </el-form-item>
                <el-form-item label="所有产品产量" prop="productionLineLayer.parameters.totalProductQuantity">
                  <el-input v-model="params.productionLineLayer.parameters.totalProductQuantity" type="number"> </el-input>
                </el-form-item>
              </template>
              <template v-else-if="selectedMethods.productionLine === '专家意见'">
                <div class="slider-box">
                  <span>分配比例：{{ params.productionLineLayer.parameters.expertPercentage }}%</span>
                  <el-slider
                    v-model="params.productionLineLayer.parameters.expertPercentage"
                    :format-tooltip="value => `${value}%`"
                  />
                </div>
              </template>
            </div>
          </div>

          <!-- 产品层参数 -->
          <div class="param-card" v-if="selectedMethods.product">
            <div class="card-header">
              <h3>产品层参数</h3>
              <el-tag type="warning">{{ selectedMethods.product }}</el-tag>
            </div>
            <div class="card-content">
              <template v-if="selectedMethods.product === '产品产量'">
                <el-form-item label="产品产量" prop="productLayer.parameters.productQuantity">
                  <el-input v-model="params.productLayer.parameters.productQuantity" type="number"> </el-input>
                </el-form-item>
                <el-form-item label="所有产品产量" prop="productLayer.parameters.totalProductQuantity">
                  <el-input v-model="params.productLayer.parameters.totalProductQuantity" type="number"> </el-input>
                </el-form-item>
              </template>
              <template v-else-if="selectedMethods.product === '产品生产时长'">
                <el-form-item label="产品加工时长" prop="productLayer.parameters.productProcessingTime">
                  <el-input v-model="params.productLayer.parameters.productProcessingTime" type="number">
                    <template #append>小时</template>
                  </el-input>
                </el-form-item>
                <el-form-item label="产品总加工时长" prop="productLayer.parameters.totalProcessingTime">
                  <el-input v-model="params.productLayer.parameters.totalProcessingTime" type="number">
                    <template #append>小时</template>
                  </el-input>
                </el-form-item>
              </template>
            </div>
          </div>

          <!-- 设备层参数 -->
          <div class="param-card" v-if="selectedMethods.equipment">
            <div class="card-header">
              <h3>设备层参数</h3>
              <el-tag type="info">预估能耗</el-tag>
            </div>
            <div class="card-content">
              <el-table
                :data="params.equipmentLayer.equipmentList"
                style="width: 100%; height: 200px; overflow-y: auto"
                :scrollbar-always-on="true"
              >
                <el-table-column prop="equipmentName" label="设备名称" />
                <el-table-column label="设备预估能耗">
                  <template #default="{ row, $index }">
                    <el-form-item
                      :prop="`equipmentLayer.equipmentList.${$index}.estimatedEnergy`"
                      :rules="{
                        required: true,
                        message: '请输入设备预估能耗',
                        trigger: 'blur'
                      }"
                    >
                      <el-input v-model="row.estimatedEnergy" type="number">
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
                <el-table-column label="所有设备预估能耗">
                  <template #default="{ row, $index }">
                    <el-form-item
                      :prop="`equipmentLayer.equipmentList.${$index}.totalEstimatedEnergy`"
                      :rules="{
                        required: true,
                        message: '请输入所有设备预估能耗',
                        trigger: 'blur'
                      }"
                    >
                      <el-input v-model="row.totalEstimatedEnergy" type="number">
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ElMessage } from "element-plus";
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { allocationList } from "@/assets/mock/mockData";
import type { Allocation } from "@/api/interface";

const router = useRouter();
const route = useRoute();
const projectId = route.params.projectId;

// 步骤
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];

// 获取选择的分配方法
const selectedMethods = ref(JSON.parse(localStorage.getItem(`allocationMethods_${projectId}`) || "{}"));

// 从 allocationList 中获取当前项目的数据，如果没有找到则使用空的 AllocationList 结构
const params = ref<Allocation.AllocationList>(
  // 先尝试从 localStorage 获取保存的参数
  JSON.parse(localStorage.getItem(`allocationParams_${projectId}`) || "null") ||
    // 如果没有保存的参数，则从 allocationList 获取
    allocationList.value.find(item => item.projectId === projectId) || {
      projectId: projectId as string,
      totalEnergy: {
        waterUsage: null,
        electricityUsage: null,
        gasUsage: null,
        oilUsage: null
      },
      organizationLayer: {
        method: null,
        parameters: {
          productionEnergy: null,
          officeEnergy: null,
          expertPercentage: 50
        }
      },
      productionLineLayer: {
        method: null,
        parameters: {
          productQuantity: null,
          totalProductQuantity: null,
          expertPercentage: 50
        }
      },
      productLayer: {
        method: null,
        parameters: {
          productQuantity: null,
          totalProductQuantity: null,
          productProcessingTime: null,
          totalProcessingTime: null
        }
      },
      equipmentLayer: {
        method: null,
        equipmentList: []
      }
    }
);

const formRef = ref();

// 表单验证规则
const rules = {
  "totalEnergy.waterUsage": [{ required: true, message: "请输入用水量", trigger: "blur" }],
  "totalEnergy.electricityUsage": [{ required: true, message: "请输入用电量", trigger: "blur" }],
  "totalEnergy.gasUsage": [{ required: true, message: "请输入天然气用量", trigger: "blur" }],
  "totalEnergy.oilUsage": [{ required: true, message: "请输入柴油用量", trigger: "blur" }],
  // 组织层参数验证
  "organizationLayer.parameters.productionEnergy": [
    { required: selectedMethods.value.organization === "预估能耗", message: "请输入生产能耗", trigger: "blur" }
  ],
  "organizationLayer.parameters.officeEnergy": [
    { required: selectedMethods.value.organization === "预估能耗", message: "请输入办公能耗", trigger: "blur" }
  ],
  "organizationLayer.parameters.expertPercentage": [
    { required: selectedMethods.value.organization === "专家意见", message: "请设置分配比例", trigger: "change" }
  ],
  // 产线层参数验证
  "productionLineLayer.parameters.productQuantity": [
    { required: selectedMethods.value.productionLine === "产品产量", message: "请输入产品产量", trigger: "blur" }
  ],
  "productionLineLayer.parameters.totalProductQuantity": [
    { required: selectedMethods.value.productionLine === "产品产量", message: "请输入所有产品产量", trigger: "blur" }
  ],
  "productionLineLayer.parameters.expertPercentage": [
    { required: selectedMethods.value.productionLine === "专家意见", message: "请设置分配比例", trigger: "change" }
  ],
  // 产品层参数验证
  "productLayer.parameters.productQuantity": [
    { required: selectedMethods.value.product === "产品产量", message: "请输入产品产量", trigger: "blur" }
  ],
  "productLayer.parameters.totalProductQuantity": [
    { required: selectedMethods.value.product === "产品产量", message: "请输入所有产品产量", trigger: "blur" }
  ],
  "productLayer.parameters.productProcessingTime": [
    { required: selectedMethods.value.product === "产品生产时长", message: "请输入产品加工时长", trigger: "blur" }
  ],
  "productLayer.parameters.totalProcessingTime": [
    { required: selectedMethods.value.product === "产品生产时长", message: "请输入产品总加工时长", trigger: "blur" }
  ]
};

// 保存配置
const handleSave = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    localStorage.setItem(`allocationParams_${projectId}`, JSON.stringify(params.value));
    console.log("保存的参数:", params.value);
    ElMessage({
      type: "success",
      message: "保存配置成功"
    });
  } catch (error) {
    ElMessage({
      type: "error",
      message: "请完善必填项"
    });
  }
};

// 上一步
const goToPreviousStep = () => {
  router.push(`/lca/impact/allocation/${projectId}`);
};

// 下一步
const goToNextStep = () => {
  router.push(`/lca/impact/index/${projectId}`);
};
</script>

<style scoped>
.total-energy {
  margin: 0 20px 20px;
}
.params-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  padding: 20px;
}
.param-card {
  height: 250px;
  padding: 20px;
  background: #ffffff;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}
.card-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}
.card-content {
  padding: 16px 0;
}
.slider-box {
  padding: 20px;
}
.slider-box span {
  display: block;
  margin-bottom: 12px;
}
:deep(.el-form-item__label) {
  font-weight: 500;
}
:deep(.el-input-group__append) {
  padding: 0 12px;
}

/* 继承原有的 header 和基础样式 */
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
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.total-energy-section {
  width: calc(100% - 40px); /* 减去左右padding的20px */
  padding: 20px;
  margin-right: 20px; /* 与params-grid对齐 */
  margin-bottom: 24px;
  margin-left: 20px; /* 与params-grid对齐 */
  background: #ffffff;
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
}
.energy-inputs {
  margin-top: 16px;
}
.section-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--el-text-color-primary);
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
.button-group {
  display: flex;
  gap: 12px;
}
</style>
