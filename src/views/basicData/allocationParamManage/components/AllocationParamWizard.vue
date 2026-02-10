<template>
  <el-dialog
    v-model="dialogVisible"
    title="新增分配参数组合"
    width="900px"
    class="pcf-dialog"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div class="wizard-container">
      <!-- 左侧步骤条 -->
      <div class="steps-sidebar">
        <el-steps direction="vertical" :active="activeStepIndex" finish-status="success">
          <el-step title="基础信息" />
          <el-step title="组织层配置" v-if="formData.startLayer <= 1" />
          <el-step title="直接生产层配置" v-if="formData.startLayer <= 2" />
          <el-step title="产线层配置" v-if="formData.startLayer <= 3" />
          <el-step title="设备层配置" v-if="formData.startLayer <= 4" />
        </el-steps>
      </div>

      <!-- 右侧内容区 -->
      <div class="content-area">
        <div class="step-content">
          <!-- Step 0: 基础信息 -->
          <div v-show="currentStep === 0">
            <div class="section-title">基础信息设置</div>
            <el-form :model="formData" label-position="top">
              <el-form-item label="分配参数组合名称" required>
                <el-input v-model="formData.solutionName" placeholder="请输入方案名称" :disabled="isView" />
              </el-form-item>
              <el-form-item label="起始分配层级" required>
                <div class="layer-options">
                  <div
                    v-for="option in layerOptions"
                    :key="option.value"
                    class="layer-option"
                    :class="{ selected: formData.startLayer === option.value, disabled: isView }"
                    @click="!isView && (formData.startLayer = option.value)"
                  >
                    <div class="layer-icon">
                      <el-icon :size="24" :color="formData.startLayer === option.value ? '#409eff' : '#909399'">
                        <component :is="option.icon" />
                      </el-icon>
                    </div>
                    <div class="layer-info">
                      <h4>{{ option.label }}</h4>
                      <p>{{ option.description }}</p>
                    </div>
                    <div class="check-mark" v-if="formData.startLayer === option.value">
                      <el-icon><Check /></el-icon>
                    </div>
                  </div>
                </div>
              </el-form-item>
            </el-form>
          </div>

          <!-- Step 1: 组织层配置 -->
          <div v-show="currentStep === 1">
            <div class="section-title">组织层分配配置</div>
            <el-form :model="formData" label-position="top">
              <el-form-item label="分配依据" required>
                <el-radio-group v-model="formData.organizationLayerMethod" class="vertical-radio-group" :disabled="isView">
                  <el-radio :value="1" border>
                    <div class="radio-content">
                      <span class="radio-title">具体消耗</span>
                      <span class="radio-desc">输入直接生产消耗的具体值</span>
                    </div>
                  </el-radio>
                  <el-radio :value="2" border>
                    <div class="radio-content">
                      <span class="radio-title">专家意见</span>
                      <span class="radio-desc">规定直接生产消耗占比</span>
                    </div>
                  </el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="直接生产能耗占比" v-if="formData.organizationLayerMethod === 2" required>
                <div class="slider-container">
                  <el-slider
                    v-model="formData.organizationLayerProportion"
                    :min="0"
                    :max="1"
                    :step="0.01"
                    show-input
                    :format-tooltip="formatPercent"
                    :disabled="isView"
                  />
                  <span class="slider-unit">({{ (formData.organizationLayerProportion * 100).toFixed(0) }}%)</span>
                </div>
              </el-form-item>
            </el-form>
          </div>

          <!-- Step 2: 直接生产层配置 -->
          <div v-show="currentStep === 2">
            <div class="section-title">直接生产层分配配置</div>
            <el-form :model="formData" label-position="top">
              <el-form-item label="分配依据" required>
                <el-radio-group v-model="formData.directLayerMethod" class="vertical-radio-group" :disabled="isView">
                  <el-radio :value="1" border>产品产量占比</el-radio>
                  <!-- <el-radio :value="2" border>产线复杂度占比</el-radio> -->
                  <el-radio :value="3" border>专家意见</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="分配比例" required>
                <div class="slider-container">
                  <el-slider
                    v-model="formData.directLayerProportion"
                    :min="0"
                    :max="1"
                    :step="0.01"
                    show-input
                    :format-tooltip="formatPercent"
                    :disabled="isView"
                  />
                  <span class="slider-unit">({{ (formData.directLayerProportion * 100).toFixed(0) }}%)</span>
                </div>
              </el-form-item>
            </el-form>
          </div>

          <!-- Step 3: 产线层配置 -->
          <div v-show="currentStep === 3">
            <div class="section-title">产线层分配配置</div>
            <el-form :model="formData" label-position="top">
              <el-form-item label="分配依据" required>
                <el-radio-group v-model="formData.productionLineLayerMethod" class="vertical-radio-group" :disabled="isView">
                  <el-radio :value="1" border>
                    <div style="display: flex; align-items: center">
                      <span>根据每个设备预估能耗占比求比例</span>
                    </div>
                  </el-radio>
                  <el-radio :value="2" border>专家意见</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="分配比例" v-if="formData.productionLineLayerMethod === 2" required>
                <div class="slider-container">
                  <el-slider
                    v-model="formData.productionLineLayerProportion"
                    :min="0"
                    :max="1"
                    :step="0.01"
                    show-input
                    :format-tooltip="formatPercent"
                    :disabled="isView"
                  />
                  <span class="slider-unit">({{ (formData.productionLineLayerProportion * 100).toFixed(0) }}%)</span>
                </div>
              </el-form-item>
            </el-form>
          </div>

          <!-- Step 4: 设备层配置 -->
          <div v-show="currentStep === 4">
            <div class="section-title">设备层分配配置</div>
            <el-form :model="formData" label-position="top">
              <el-form-item label="分配依据" required>
                <el-radio-group v-model="formData.equipmentLayerMethod" class="vertical-radio-group" :disabled="isView">
                  <el-radio :value="1" border>根据特征工艺/运行时长占比</el-radio>
                  <el-radio :value="2" border>专家意见</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="分配比例" v-if="formData.equipmentLayerMethod === 2" required>
                <div class="slider-container">
                  <el-slider
                    v-model="formData.equipmentLayerProportion"
                    :min="0"
                    :max="1"
                    :step="0.01"
                    show-input
                    :format-tooltip="formatPercent"
                    :disabled="isView"
                  />
                  <span class="slider-unit">({{ (formData.equipmentLayerProportion * 100).toFixed(0) }}%)</span>
                </div>
              </el-form-item>
            </el-form>
          </div>
        </div>

        <div class="dialog-footer">
          <div style="flex: 1; text-align: left">
            <el-button type="info" text bg @click="helpDialogVisible = true">
              <el-icon class="el-icon--left"><QuestionFilled /></el-icon>帮助
            </el-button>
          </div>
          <el-button @click="prevStep" :disabled="currentStep === 0">上一步</el-button>
          <el-button type="primary" @click="nextStep">{{ isLastStep ? (isView ? "关闭" : "完成") : "下一步" }}</el-button>
        </div>
      </div>
    </div>
    <AllocationHelpDialog v-model="helpDialogVisible" :step="currentStep" />
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import { Allocation } from "@/api/interface";
import { createAllocationParamApi, updateAllocationParamApi } from "@/api/modules/allocationParam";
import { Document, Connection, Platform, Check, Box, InfoFilled, QuestionFilled } from "@element-plus/icons-vue";
import AllocationHelpDialog from "./AllocationHelpDialog.vue";

// 定义 Props 和 Emits
interface DialogProps {
  title?: string;
  row?: Partial<Allocation.AllocationParamSolution>;
  api?: (params: any) => Promise<any>;
  getTableList?: () => void;
}

const emit = defineEmits(["refresh"]);

const dialogVisible = ref(false);
const helpDialogVisible = ref(false);
const isView = ref(false);
const currentStep = ref(0); // 0: 基础, 1: 组织, 2: 直接生产, 3: 产线, 4: 设备

// 表单数据
const formData = reactive<Allocation.AllocationParamSolution>({
  id: 0,
  solutionName: "",
  organizationId: 0,
  startLayer: 1,
  organizationLayerMethod: 1,
  organizationLayerProportion: 0.5,
  directLayerMethod: 1,
  directLayerProportion: 0.5,
  productionLineLayerMethod: 1,
  productionLineLayerProportion: 0.5,
  equipmentLayerMethod: 1,
  equipmentLayerProportion: 0.5
});

const layerOptions = [
  { label: "组织层", value: 1, icon: Document, description: "从组织层级开始分配" },
  { label: "直接生产层", value: 2, icon: Box, description: "从直接生产层级开始分配" },
  { label: "产线层", value: 3, icon: Connection, description: "从产线层级开始分配" },
  { label: "设备层", value: 4, icon: Platform, description: "从设备层级开始分配" }
];

// 格式化百分比显示
const formatPercent = (val: number) => {
  return (val * 100).toFixed(0) + "%";
};

// 计算当前步骤在步骤条中的索引
const activeStepIndex = computed(() => {
  if (currentStep.value === 0) return 0;
  // 计算前面有多少个可见步骤
  let count = 1; // 基础信息算一步
  for (let i = 1; i < currentStep.value; i++) {
    if (formData.startLayer <= i) {
      count++;
    }
  }
  return count;
});

// 判断是否是最后一步
const isLastStep = computed(() => {
  // 逻辑上的最后一步总是 Step 4 (设备层)
  return currentStep.value === 4;
});

// 打开弹窗
const acceptParams = (params: DialogProps) => {
  dialogVisible.value = true;
  currentStep.value = 0;
  isView.value = params.title === "查看";
  // 重置表单
  Object.assign(formData, {
    id: 0,
    solutionName: "",
    organizationId: 0,
    startLayer: 1,
    organizationLayerMethod: 1,
    organizationLayerProportion: 0.5,
    directLayerMethod: 1,
    directLayerProportion: 0.5,
    productionLineLayerMethod: 1,
    productionLineLayerProportion: 0.5,
    equipmentLayerMethod: 1,
    equipmentLayerProportion: 0.5,
    ...params.row
  });
};

// 下一步
const nextStep = () => {
  // 校验当前步骤
  if (currentStep.value === 0) {
    if (!formData.solutionName) {
      ElMessage.warning("请输入方案名称");
      return;
    }
  }

  if (isLastStep.value) {
    if (isView.value) {
      dialogVisible.value = false;
      return;
    }
    handleSubmit();
    return;
  }

  // 寻找下一个需要配置的步骤
  let next = currentStep.value + 1;
  // 如果下一个步骤小于 startLayer，说明该层级不需要配置，跳过
  while (next < formData.startLayer && next <= 4) {
    next++;
  }

  // 如果跳过了所有步骤（理论上 startLayer 最大为 4，next 最大为 4，不会越界），
  // 但如果 startLayer=4，currentStep=0 -> next=4，直接跳到设备层
  currentStep.value = next;
};

// 上一步
const prevStep = () => {
  if (currentStep.value === 0) return;

  let prev = currentStep.value - 1;
  // 如果上一个步骤小于 startLayer 且不是 Step 0 (基础信息)，继续往前找
  while (prev < formData.startLayer && prev > 0) {
    prev--;
  }
  currentStep.value = prev;
};

// 提交
const handleSubmit = async () => {
  try {
    if (formData.id) {
      // 更新
      const params: Allocation.ReqUpdateAllocationParam = {
        id: formData.id,
        solutionName: formData.solutionName,
        startLayer: formData.startLayer,
        organizationLayerMethod: formData.organizationLayerMethod,
        organizationLayerProportion: formData.organizationLayerProportion,
        directLayerMethod: formData.directLayerMethod,
        directLayerProportion: formData.directLayerProportion,
        productionLineLayerMethod: formData.productionLineLayerMethod,
        productionLineLayerProportion: formData.productionLineLayerProportion,
        equipmentLayerMethod: formData.equipmentLayerMethod,
        equipmentLayerProportion: formData.equipmentLayerProportion
      };
      await updateAllocationParamApi(params);
      ElMessage.success("更新成功");
    } else {
      // 新增
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      const userId = Number(userInfo.id) || 0;

      const params: Allocation.ReqCreateAllocationParam = {
        userId: userId,
        solutionName: formData.solutionName,
        startLayer: formData.startLayer,
        organizationLayerMethod: formData.organizationLayerMethod,
        organizationLayerProportion: formData.organizationLayerProportion,
        directLayerMethod: formData.directLayerMethod,
        directLayerProportion: formData.directLayerProportion,
        productionLineLayerMethod: formData.productionLineLayerMethod,
        productionLineLayerProportion: formData.productionLineLayerProportion,
        equipmentLayerMethod: formData.equipmentLayerMethod,
        equipmentLayerProportion: formData.equipmentLayerProportion
      };

      await createAllocationParamApi(params);
      ElMessage.success("保存成功");
    }
    dialogVisible.value = false;
    emit("refresh");
  } catch (error) {
    console.error(error);
  }
};

defineExpose({
  acceptParams
});
</script>

<style scoped lang="scss">
.pcf-dialog {
  :deep(.el-dialog__body) {
    padding: 0;
  }
}

.wizard-container {
  display: flex;
  height: 500px; // 固定高度
}

.steps-sidebar {
  width: 200px;
  padding: 20px;
  border-right: 1px solid #e4e7ed;
  background-color: #f5f7fa;

  :deep(.el-step__title) {
    font-size: 14px;
  }
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px 40px;
  overflow-y: auto;
}

.step-content {
  flex: 1;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 20px;
  color: #303133;
  border-left: 4px solid #409eff;
  padding-left: 10px;
}

.vertical-radio-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;

  .el-radio {
    margin-right: 0;
    margin-bottom: 15px;
    width: 100%;
    height: auto;
    padding: 10px 15px;

    :deep(.el-radio__label) {
      white-space: normal;
      display: flex;
      align-items: center;
    }
  }
}

.radio-content {
  display: flex;
  flex-direction: column;

  .radio-title {
    font-weight: bold;
    margin-bottom: 4px;
  }

  .radio-desc {
    font-size: 12px;
    color: #909399;
  }
}

.slider-container {
  display: flex;
  align-items: center;
  width: 100%;

  .el-slider {
    flex: 1;
    margin-right: 15px;
  }

  .slider-unit {
    width: 60px;
    text-align: right;
    color: #606266;
  }
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.dialog-footer {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

/* Layer Options Styles */
.layer-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-top: 10px;
}

.layer-option {
  display: flex;
  align-items: center;
  padding: 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  position: relative;
  background-color: #fff;

  &:hover {
    border-color: #409eff;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  }

  &.selected {
    border-color: #409eff;
    background-color: #ecf5ff;
  }

  &.disabled {
    cursor: not-allowed;
    opacity: 0.7;
    &:hover {
      border-color: #dcdfe6;
      box-shadow: none;
    }
  }
}

.layer-icon {
  margin-right: 12px;
  display: flex;
  align-items: center;
}

.layer-info {
  flex: 1;

  h4 {
    margin: 0 0 4px;
    font-size: 15px;
    color: #303133;
    font-weight: 600;
  }

  p {
    margin: 0;
    font-size: 12px;
    color: #909399;
    line-height: 1.4;
  }
}

.check-mark {
  position: absolute;
  top: 10px;
  right: 10px;
  color: #409eff;
}
</style>
