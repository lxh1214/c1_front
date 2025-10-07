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
      <el-form
        ref="formRef"
        :model="params"
        :rules="rules()"
        label-width="140px"
        label-position="top"
        :validate-on-rule-change="false"
      >
        <!-- 表头 -->
        <div class="table-header">
          <div class="header-info">
            <span class="table-title">分配参数配置</span>
            <div class="acquisition-info">
              <el-tag type="success" size="small">起始层次：{{ selectedLevel }}</el-tag>
            </div>
          </div>
          <div class="button-group">
            <el-button @click="goToPreviousStep">返回分配方法选择</el-button>
            <el-button type="primary" @click="handleSave">开始动态性分析</el-button>
          </div>
        </div>

        <!-- 总能耗块（容器 + 卡） -->
        <div class="section">
          <div class="param-card total-energy">
            <div class="card-header">
              <h3 class="card-title">{{ selectedLevel }}总能耗</h3>
              <div class="card-meta">
                <el-radio-group v-model="dyn.totalEnergy.mode" size="small" @change="clearAllValidate">
                  <el-radio-button label="dynamic">动态</el-radio-button>
                  <el-radio-button label="fixed">固定</el-radio-button>
                </el-radio-group>

                <el-select
                  v-model="dyn.totalEnergy.calcMethod"
                  placeholder="选择计算方法"
                  size="small"
                  style="width: 220px; margin-left: 8px"
                  :disabled="dyn.totalEnergy.mode === 'fixed'"
                  clearable
                >
                  <el-option label="单位面积能耗" value="area" />
                  <el-option label="订单数 + 加工时长" value="ordersAndDuration" />
                  <el-option label="无需计算" value="none" />
                </el-select>
              </div>
            </div>
            <div class="card-content">
              <div class="energy-vertical">
                <template v-for="f in visibleEnergyFields" :key="f.key">
                  <el-form-item :label="f.label" :prop="f.prop">
                    <el-input v-model="f.model.value" type="number" :disabled="dyn.totalEnergy.mode === 'dynamic'">
                      <template #append>{{ f.unit }}</template>
                    </el-input>
                  </el-form-item>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- 层次卡块（容器 + 多张卡） -->
        <div class="section">
          <div class="params-grid">
            <!-- 组织层参数 - 上下两部分 -->
            <div class="param-card organization-card" v-if="shouldShowParam('organization')">
              <div class="card-header">
                <h3 class="card-title">组织层参数</h3>
                <div class="card-meta"></div>
              </div>

              <!-- 上半部分：分配到直接生产碳数据 -->
              <div class="card-section" v-if="selectedMethods.organizationDirect">
                <div class="section-title">
                  <span>分配到直接生产碳数据</span>
                  <el-tag size="small">{{ selectedMethods.organizationDirect }}</el-tag>
                </div>
                <!-- 方法级 动/固 开关（作用于本块的所有输入） -->
                <el-radio-group
                  v-model="dyn.organization.organizationParametersMode"
                  size="small"
                  style="margin-bottom: 8px"
                  @change="clearAllValidate"
                >
                  <el-radio-button label="dynamic">动态</el-radio-button>
                  <el-radio-button label="fixed">固定</el-radio-button>
                </el-radio-group>
                <div class="section-content">
                  <template v-if="selectedMethods.organizationDirect === '预估能耗'">
                    <el-form-item label="生产能耗" prop="organizationLayer.organizationParameters.productionEnergy">
                      <el-input
                        v-model="params.organizationLayer.organizationParameters.productionEnergy"
                        type="number"
                        :disabled="dyn.organization.organizationParametersMode === 'dynamic'"
                      >
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                    <el-form-item label="办公能耗" prop="organizationLayer.organizationParameters.officeEnergy">
                      <el-input
                        v-model="params.organizationLayer.organizationParameters.officeEnergy"
                        type="number"
                        :disabled="dyn.organization.organizationParametersMode === 'dynamic'"
                      >
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationDirect === '专家意见'">
                    <div class="slider-box">
                      <span>分配比例：{{ params.organizationLayer.organizationParameters.expertPercentage }}%</span>
                      <el-slider
                        v-model="params.organizationLayer.organizationParameters.expertPercentage"
                        :disabled="dyn.organization.organizationParametersMode === 'dynamic'"
                        :format-tooltip="value => `${value}%`"
                      />
                    </div>
                  </template>
                </div>
              </div>

              <el-divider style="margin: 12px 0" />

              <!-- 下半部分：分配到产线层 -->
              <div class="card-section" v-if="selectedMethods.organizationToLine">
                <div class="section-title">
                  <span>分配到产线层</span>
                  <el-tag size="small" type="success">{{ selectedMethods.organizationToLine }}</el-tag>
                </div>
                <el-radio-group
                  v-model="dyn.organization.directCarbonDataParametersMode"
                  size="small"
                  style="margin-bottom: 8px"
                  @change="clearAllValidate"
                >
                  <el-radio-button label="dynamic">动态</el-radio-button>
                  <el-radio-button label="fixed">固定</el-radio-button>
                </el-radio-group>
                <div class="section-content">
                  <template v-if="selectedMethods.organizationToLine === '产线复杂度'">
                    <el-form-item label="该产线产品复杂度" prop="organizationLayer.directCarbonDataParameters.lineComplexity">
                      <el-input
                        v-model="params.organizationLayer.directCarbonDataParameters.lineComplexity"
                        type="number"
                        :disabled="dyn.organization.directCarbonDataParametersMode === 'dynamic'"
                      />
                    </el-form-item>
                    <el-form-item
                      label="所有产线产品复杂度"
                      prop="organizationLayer.directCarbonDataParameters.totalLineComplexity"
                    >
                      <el-input
                        v-model="params.organizationLayer.directCarbonDataParameters.totalLineComplexity"
                        type="number"
                        :disabled="dyn.organization.directCarbonDataParametersMode === 'dynamic'"
                      />
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationToLine === '产品产量'">
                    <el-form-item label="该产线产品产量" prop="organizationLayer.directCarbonDataParameters.productQuantity">
                      <el-input
                        v-model="params.organizationLayer.directCarbonDataParameters.productQuantity"
                        type="number"
                        :disabled="dyn.organization.directCarbonDataParametersMode === 'dynamic'"
                      />
                    </el-form-item>
                    <el-form-item
                      label="所有产线产品产量"
                      prop="organizationLayer.directCarbonDataParameters.totalProductQuantity"
                    >
                      <el-input
                        v-model="params.organizationLayer.directCarbonDataParameters.totalProductQuantity"
                        type="number"
                        :disabled="dyn.organization.directCarbonDataParametersMode === 'dynamic'"
                      />
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationToLine === '专家意见'">
                    <div class="slider-box">
                      <span>分配比例：{{ params.organizationLayer.directCarbonDataParameters.expertPercentage }}%</span>
                      <el-slider
                        v-model="params.organizationLayer.directCarbonDataParameters.expertPercentage"
                        :disabled="dyn.organization.directCarbonDataParametersMode === 'dynamic'"
                        :format-tooltip="value => `${value}%`"
                      />
                    </div>
                  </template>
                </div>
              </div>
            </div>

            <!-- 产线层参数 -->
            <div
              class="param-card production-line-card"
              v-if="shouldShowParam('productionLine') && selectedMethods.productionLine"
            >
              <div class="card-header">
                <h3 class="card-title">产线层参数</h3>
                <div class="card-meta">
                  <el-tag type="success" v-if="selectedMethods.productionLine">{{ selectedMethods.productionLine }}</el-tag>
                </div>
              </div>
              <el-radio-group
                v-model="dyn.productionLine.parametersMode"
                size="small"
                style="margin-bottom: 8px"
                @change="clearAllValidate"
              >
                <el-radio-button label="dynamic">动态</el-radio-button>
                <el-radio-button label="fixed">固定</el-radio-button>
              </el-radio-group>
              <div class="card-content">
                <template v-if="selectedMethods.productionLine === '预估能耗'">
                  <el-form-item label="该设备预估能耗" prop="productionLineLayer.parameters.equipmentEnergy">
                    <el-input
                      v-model="params.productionLineLayer.parameters.equipmentEnergy"
                      type="number"
                      :disabled="dyn.productionLine.parametersMode === 'dynamic'"
                    >
                      <template #append>kWh</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="产线所有设备总预估能耗" prop="productionLineLayer.parameters.totalEquipmentEnergy">
                    <el-input
                      v-model="params.productionLineLayer.parameters.totalEquipmentEnergy"
                      type="number"
                      :disabled="dyn.productionLine.parametersMode === 'dynamic'"
                    >
                      <template #append>kWh</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.productionLine === '专家意见'">
                  <div class="slider-box">
                    <span>分配比例：{{ params.productionLineLayer.parameters.expertPercentage }}%</span>
                    <el-slider
                      v-model="params.productionLineLayer.parameters.expertPercentage"
                      :disabled="dyn.productionLine.parametersMode === 'dynamic'"
                      :format-tooltip="value => `${value}%`"
                    />
                  </div>
                </template>
              </div>
            </div>

            <!-- 设备层参数 -->
            <div class="param-card equipment-card" v-if="shouldShowParam('equipment') && selectedMethods.equipment">
              <div class="card-header">
                <h3 class="card-title">设备层参数</h3>
                <div class="card-meta">
                  <el-tag type="info" v-if="selectedMethods.equipment">{{ selectedMethods.equipment }}</el-tag>
                </div>
              </div>
              <el-radio-group
                v-model="dyn.equipment.parametersMode"
                size="small"
                style="margin-bottom: 8px"
                @change="clearAllValidate"
              >
                <el-radio-button label="dynamic">动态</el-radio-button>
                <el-radio-button label="fixed">固定</el-radio-button>
              </el-radio-group>
              <div class="card-content">
                <template v-if="selectedMethods.equipment === '加工时间'">
                  <el-form-item label="该产品加工时间" prop="equipmentLayer.parameters.processingTime">
                    <el-input
                      v-model="params.equipmentLayer.parameters.processingTime"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品加工时间" prop="equipmentLayer.parameters.totalProcessingTime">
                    <el-input
                      v-model="params.equipmentLayer.parameters.totalProcessingTime"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '特征过程数'">
                  <el-form-item label="该产品特征过程数" prop="equipmentLayer.parameters.processCount">
                    <el-input
                      v-model="params.equipmentLayer.parameters.processCount"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    />
                  </el-form-item>
                  <el-form-item label="总产品特征过程数" prop="equipmentLayer.parameters.totalProcessCount">
                    <el-input
                      v-model="params.equipmentLayer.parameters.totalProcessCount"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    />
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '产品面积'">
                  <el-form-item label="该产品面积" prop="equipmentLayer.parameters.productArea">
                    <el-input
                      v-model="params.equipmentLayer.parameters.productArea"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>m²</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品面积" prop="equipmentLayer.parameters.totalProductArea">
                    <el-input
                      v-model="params.equipmentLayer.parameters.totalProductArea"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>m²</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '生产状态'">
                  <el-form-item label="该产品加工时间" prop="equipmentLayer.parameters.processingTime">
                    <el-input
                      v-model="params.equipmentLayer.parameters.processingTime"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="所有产品加工时间" prop="equipmentLayer.parameters.totalProcessingTime">
                    <el-input
                      v-model="params.equipmentLayer.parameters.totalProcessingTime"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '产品重量'">
                  <el-form-item label="该产品重量" prop="equipmentLayer.parameters.productWeight">
                    <el-input
                      v-model="params.equipmentLayer.parameters.productWeight"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>kg</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品重量" prop="equipmentLayer.parameters.totalProductWeight">
                    <el-input
                      v-model="params.equipmentLayer.parameters.totalProductWeight"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>kg</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="该产品运输任务量" prop="equipmentLayer.parameters.transportTask">
                    <el-input
                      v-model="params.equipmentLayer.parameters.transportTask"
                      type="number"
                      :disabled="dyn.equipment.parametersMode === 'dynamic'"
                    >
                      <template #append>t·km</template>
                    </el-input>
                  </el-form-item>
                </template>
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
import { ref, computed, onMounted, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import type { Allocation } from "@/api/interface";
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
const selectedMethods = ref(JSON.parse(localStorage.getItem(`directAllocationMethods_${projectId}`) || "{}"));

// 步骤定义
const steps = ["分配参数配置", "选择碳排放因子", "碳足迹计算结果"];

// 层次结构映射
const LEVEL_HIERARCHY: Record<string, string[]> = {
  组织层: ["organization", "productionLine", "equipment"],
  产线层: ["productionLine", "equipment"],
  设备层: ["equipment"]
};

// ==================== 默认参数结构 ====================
const defaultParams = {
  projectId,
  processId: null,
  totalEnergy: {
    waterUsage: null,
    electricityUsage: null,
    gasUsage: null,
    transportDistance: null,
    workStageEnergy: null,
    standbyStageEnergy: null,
    idleStageEnergy: null
  },
  organizationLayer: {
    organizationMethod: null,
    organizationParameters: {
      productionEnergy: null,
      officeEnergy: null,
      expertPercentage: 50
    },
    directCarbonDataMethod: null,
    directCarbonDataParameters: {
      lineComplexity: null,
      totalLineComplexity: null,
      productQuantity: null,
      totalProductQuantity: null,
      expertPercentage: 50
    }
  },
  productionLineLayer: {
    method: null,
    parameters: {
      equipmentEnergy: null,
      totalEquipmentEnergy: null,
      expertPercentage: 50
    }
  },
  equipmentLayer: {
    method: null,
    parameters: {
      processCount: null,
      totalProcessCount: null,
      processingTime: null,
      totalProcessingTime: null,
      idleTime: null,
      totalIdleTime: null,
      productArea: null,
      totalProductArea: null,
      productWeight: null,
      totalProductWeight: null,
      transportTask: null
    }
  }
};

// ==================== 工具函数 ====================
// 判断是否应该显示某个参数卡片
const shouldShowParam = (paramType: string): boolean => {
  return LEVEL_HIERARCHY[selectedLevel.value]?.includes(paramType) || false;
};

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
      directCarbonDataParameters: {
        ...defaultParams.organizationLayer.directCarbonDataParameters,
        ...savedParams.organizationLayer?.directCarbonDataParameters
      }
    },
    productionLineLayer: {
      ...defaultParams.productionLineLayer,
      ...savedParams.productionLineLayer,
      parameters: { ...defaultParams.productionLineLayer.parameters, ...savedParams.productionLineLayer?.parameters }
    },
    equipmentLayer: {
      ...defaultParams.equipmentLayer,
      ...savedParams.equipmentLayer,
      parameters: {
        ...defaultParams.equipmentLayer.parameters,
        ...savedParams.equipmentLayer?.parameters,
        transportTask: savedParams.equipmentLayer?.parameters?.transportTask ?? null
      }
    }
  };
};

// ==================== 响应式数据 ====================
// 从 localStorage 读取已保存的参数，并合并默认结构
const processId = route.query.processId as string;
const savedParams = JSON.parse(localStorage.getItem(`directAllocationParams_${projectId}_${processId}`) || "null");
const params = ref<Allocation.AllocationList>(mergeParams(savedParams));

// ============ 动态/固定 控制开关（方法级控制）============
const dyn = ref({
  // 总能耗控制
  totalEnergy: {
    mode: "dynamic" as "dynamic" | "fixed",
    calcMethod: null as null | "area" | "ordersAndDuration" | "none"
  },

  // —— 方法级 mode（一个方法块一个开关）——
  organization: {
    // 上半块：分配到"直接生产碳数据"（方法：预估能耗 / 专家意见）
    organizationParametersMode: "fixed" as "dynamic" | "fixed",
    // 下半块：分配到"产线层"（方法：产线复杂度 / 产品产量 / 专家意见）
    directCarbonDataParametersMode: "fixed" as "dynamic" | "fixed"
  },
  productionLine: {
    // 产线层参数块（方法：预估能耗 / 专家意见）
    parametersMode: "fixed" as "dynamic" | "fixed"
  },
  equipment: {
    // 设备层参数块（方法：加工时间 / 特征过程数 / 产品面积 / 产品重量）
    parametersMode: "fixed" as "dynamic" | "fixed"
  }
});

// ==================== 计算属性 ====================

// 能耗字段常量 & 工具
const ENERGY_KEYS = [
  "electricityUsage",
  "waterUsage",
  "gasUsage",
  "transportDistance",
  "workStageEnergy",
  "standbyStageEnergy",
  "idleStageEnergy"
] as const;

const energyKeyVisible = {
  electricityUsage: () => shouldShowEnergyField.value.electricity,
  waterUsage: () => shouldShowEnergyField.value.water,
  gasUsage: () => shouldShowEnergyField.value.gas,
  transportDistance: () => shouldShowEnergyField.value.transport,
  workStageEnergy: () => shouldShowEnergyField.value.workStage,
  standbyStageEnergy: () => shouldShowEnergyField.value.standbyStage,
  idleStageEnergy: () => shouldShowEnergyField.value.idleStage
} as const;

const forEachVisibleEnergy = (cb: (k: (typeof ENERGY_KEYS)[number]) => void) => {
  ENERGY_KEYS.forEach(k => {
    if (energyKeyVisible[k]()) cb(k);
  });
};

// 能耗字段定义表
const ENERGY_FIELD_DEF = {
  electricity: { label: "电能", unit: "kWh", prop: "totalEnergy.electricityUsage", path: ["totalEnergy", "electricityUsage"] },
  water: { label: "水能", unit: "m³", prop: "totalEnergy.waterUsage", path: ["totalEnergy", "waterUsage"] },
  gas: { label: "天然气", unit: "m³", prop: "totalEnergy.gasUsage", path: ["totalEnergy", "gasUsage"] },
  transport: { label: "运输距离", unit: "km", prop: "totalEnergy.transportDistance", path: ["totalEnergy", "transportDistance"] },
  workStage: {
    label: "作业阶段能耗",
    unit: "kWh",
    prop: "totalEnergy.workStageEnergy",
    path: ["totalEnergy", "workStageEnergy"]
  },
  standbyStage: {
    label: "待机阶段能耗",
    unit: "kWh",
    prop: "totalEnergy.standbyStageEnergy",
    path: ["totalEnergy", "standbyStageEnergy"]
  },
  idleStage: { label: "空闲阶段能耗", unit: "kWh", prop: "totalEnergy.idleStageEnergy", path: ["totalEnergy", "idleStageEnergy"] }
} as const;

// 判断应该显示哪些能耗字段
const shouldShowEnergyField = computed(() => {
  const level = selectedLevel.value;
  const method = selectedMethods.value.equipment;

  // 组织层/产线层：只显示电能（因为设备层不会有产品面积/产品重量）
  if (level === "组织层" || level === "产线层") {
    return {
      electricity: true,
      water: false,
      gas: false,
      transport: false,
      workStage: false,
      standbyStage: false,
      idleStage: false
    };
  }

  // 设备层：根据方法决定
  if (level === "设备层" && method) {
    if (method === "加工时间" || method === "特征过程数") {
      return {
        electricity: true,
        water: false,
        gas: false,
        transport: false,
        workStage: false,
        standbyStage: false,
        idleStage: false
      };
    }
    if (method === "产品重量") {
      return {
        electricity: false,
        water: false,
        gas: false,
        transport: true,
        workStage: false,
        standbyStage: false,
        idleStage: false
      };
    }
    if (method === "产品面积") {
      return {
        electricity: true,
        water: true,
        gas: true,
        transport: false,
        workStage: false,
        standbyStage: false,
        idleStage: false
      };
    }
    if (method === "生产状态") {
      return {
        electricity: false,
        water: false,
        gas: false,
        transport: false,
        workStage: true,
        standbyStage: true,
        idleStage: true
      };
    }
  }

  // 默认：只显示电能
  return {
    electricity: true,
    water: false,
    gas: false,
    transport: false,
    workStage: false,
    standbyStage: false,
    idleStage: false
  };
});

// 可见能耗字段数组
const visibleEnergyFields = computed(() => {
  const flags = shouldShowEnergyField.value;
  return (Object.keys(ENERGY_FIELD_DEF) as Array<keyof typeof ENERGY_FIELD_DEF>)
    .filter(k => flags[k])
    .map(k => {
      const def = ENERGY_FIELD_DEF[k];
      return {
        key: k,
        label: def.label,
        unit: def.unit,
        prop: def.prop,
        model: {
          get value() {
            return (params.value as any)[def.path[0]][def.path[1]];
          },
          set value(v: any) {
            (params.value as any)[def.path[0]][def.path[1]] = v;
          }
        }
      };
    });
});

// ==================== 表单验证规则 ====================
const rules = () => {
  const f = shouldShowEnergyField.value;
  const sm = selectedMethods.value;
  const r: Record<string, any[]> = {};
  const push = (key: string, cond: boolean, msg: string, trigger: "blur" | "change" = "blur") => {
    if (cond) r[key] = [{ required: true, message: msg, trigger }];
  };

  // 总能耗
  const needTotal = dyn.value.totalEnergy.mode === "fixed";
  push("totalEnergy.electricityUsage", f.electricity && needTotal, "请输入用电量");
  push("totalEnergy.waterUsage", f.water && needTotal, "请输入用水量");
  push("totalEnergy.gasUsage", f.gas && needTotal, "请输入天然气用量");
  push("totalEnergy.transportDistance", f.transport && needTotal, "请输入运输距离");
  push("totalEnergy.workStageEnergy", f.workStage && needTotal, "请输入作业阶段能耗");
  push("totalEnergy.standbyStageEnergy", f.standbyStage && needTotal, "请输入待机阶段能耗");
  push("totalEnergy.idleStageEnergy", f.idleStage && needTotal, "请输入空闲阶段能耗");

  // 组织层 - 上半
  const orgTopFixed = dyn.value.organization.organizationParametersMode === "fixed";
  push(
    "organizationLayer.organizationParameters.productionEnergy",
    sm.organizationDirect === "预估能耗" && orgTopFixed,
    "请输入生产能耗"
  );
  push(
    "organizationLayer.organizationParameters.officeEnergy",
    sm.organizationDirect === "预估能耗" && orgTopFixed,
    "请输入办公能耗"
  );
  push(
    "organizationLayer.organizationParameters.expertPercentage",
    sm.organizationDirect === "专家意见" && orgTopFixed,
    "请设置分配比例",
    "change"
  );

  // 组织层 - 下半
  const orgBottomFixed = dyn.value.organization.directCarbonDataParametersMode === "fixed";
  push(
    "organizationLayer.directCarbonDataParameters.productQuantity",
    sm.organizationToLine === "产品产量" && orgBottomFixed,
    "请输入产品产量"
  );
  push(
    "organizationLayer.directCarbonDataParameters.totalProductQuantity",
    sm.organizationToLine === "产品产量" && orgBottomFixed,
    "请输入所有产品产量"
  );
  push(
    "organizationLayer.directCarbonDataParameters.lineComplexity",
    sm.organizationToLine === "产线复杂度" && orgBottomFixed,
    "请输入产线复杂度"
  );
  push(
    "organizationLayer.directCarbonDataParameters.totalLineComplexity",
    sm.organizationToLine === "产线复杂度" && orgBottomFixed,
    "请输入所有产线复杂度"
  );
  push(
    "organizationLayer.directCarbonDataParameters.expertPercentage",
    sm.organizationToLine === "专家意见" && orgBottomFixed,
    "请设置分配比例",
    "change"
  );

  // 产线层
  const lineFixed = dyn.value.productionLine.parametersMode === "fixed";
  push("productionLineLayer.parameters.equipmentEnergy", sm.productionLine === "预估能耗" && lineFixed, "请输入该设备预估能耗");
  push(
    "productionLineLayer.parameters.totalEquipmentEnergy",
    sm.productionLine === "预估能耗" && lineFixed,
    "请输入产线所有设备总预估能耗"
  );
  push(
    "productionLineLayer.parameters.expertPercentage",
    sm.productionLine === "专家意见" && lineFixed,
    "请设置分配比例",
    "change"
  );

  // 设备层
  const equipFixed = dyn.value.equipment.parametersMode === "fixed";
  push("equipmentLayer.parameters.processingTime", sm.equipment === "加工时间" && equipFixed, "请输入该产品加工时间");
  push("equipmentLayer.parameters.totalProcessingTime", sm.equipment === "加工时间" && equipFixed, "请输入总产品加工时间");
  push("equipmentLayer.parameters.processCount", sm.equipment === "特征过程数" && equipFixed, "请输入该产品特征过程数");
  push("equipmentLayer.parameters.totalProcessCount", sm.equipment === "特征过程数" && equipFixed, "请输入总产品特征过程数");
  push("equipmentLayer.parameters.idleTime", sm.equipment === "生产状态" && equipFixed, "请输入该产品空闲时间");
  push("equipmentLayer.parameters.totalIdleTime", sm.equipment === "生产状态" && equipFixed, "请输入所有产品空闲时间");
  push("equipmentLayer.parameters.processingTime", sm.equipment === "生产状态" && equipFixed, "请输入该产品加工时间");
  push("equipmentLayer.parameters.totalProcessingTime", sm.equipment === "生产状态" && equipFixed, "请输入所有产品加工时间");
  push("equipmentLayer.parameters.productArea", sm.equipment === "产品面积" && equipFixed, "请输入该产品面积");
  push("equipmentLayer.parameters.totalProductArea", sm.equipment === "产品面积" && equipFixed, "请输入总产品面积");
  push("equipmentLayer.parameters.productWeight", sm.equipment === "产品重量" && equipFixed, "请输入该产品重量");
  push("equipmentLayer.parameters.totalProductWeight", sm.equipment === "产品重量" && equipFixed, "请输入总产品重量");
  push("equipmentLayer.parameters.transportTask", sm.equipment === "产品重量" && equipFixed, "请输入该产品运输任务量");

  return r;
};

// ==================== API调用 ====================
// 调用动态分配接口
const fetchDynamicAllocation = async (requestData: any) => {
  try {
    const response = await axios.post(`${baseUrl}/api/carbon/processDynamicAllocation`, requestData);
    return response.data;
  } catch (err) {
    console.error("调用动态分配接口失败：", err);
    throw err;
  }
};

// 构建清洁的参数数据，只包含被选择方法对应的参数
const buildCleanParams = (processId: string) => {
  const cleanParams: any = { projectId, processId, totalEnergy: {} };
  const sm = selectedMethods.value;

  // ========= 统一采集能源字段（结合总能耗的动态控制）=========
  cleanParams.totalEnergy = {};

  if (dyn.value.totalEnergy.mode === "fixed") {
    // 固定：可见字段带值
    forEachVisibleEnergy(k => {
      (cleanParams.totalEnergy as any)[k] = (params.value.totalEnergy as any)[k];
    });
  } else {
    // 动态：可见字段一律 null
    forEachVisibleEnergy(k => {
      (cleanParams.totalEnergy as any)[k] = null;
    });

    // 区分三种情况：area / ordersAndDuration / none
    if (dyn.value.totalEnergy.calcMethod === "area" || dyn.value.totalEnergy.calcMethod === "ordersAndDuration") {
      cleanParams.totalEnergyDynamic = {
        enabled: true,
        method: dyn.value.totalEnergy.calcMethod
      };
    } else if (dyn.value.totalEnergy.calcMethod === "none") {
      // 明确表达"无需计算"
      cleanParams.totalEnergyDynamic = {
        enabled: false,
        method: "none"
      };
    }
  }

  // ============= 组织层 - 分配到直接生产碳数据 =============
  if (shouldShowParam("organization") && (sm.organizationDirect || sm.organizationToLine)) {
    cleanParams.organizationLayer = {};

    const od = sm.organizationDirect;
    if (od) {
      cleanParams.organizationLayer.organizationMethod = od;
      const dp = params.value.organizationLayer.organizationParameters;
      const m = dyn.value.organization.organizationParametersMode; // 方法级动态/固定
      cleanParams.organizationLayer.organizationParameters =
        od === "预估能耗"
          ? {
              productionEnergy: m === "dynamic" ? null : dp.productionEnergy,
              officeEnergy: m === "dynamic" ? null : dp.officeEnergy
            }
          : {
              // 专家意见
              expertPercentage: m === "dynamic" ? null : dp.expertPercentage
            };
    }

    // ============= 组织层 - 分配到产线层 =============
    const ol = sm.organizationToLine;
    if (ol) {
      cleanParams.organizationLayer.directCarbonDataMethod = ol;
      const p = params.value.organizationLayer.directCarbonDataParameters;
      const m = dyn.value.organization.directCarbonDataParametersMode;
      cleanParams.organizationLayer.directCarbonDataParameters =
        ol === "产品产量"
          ? {
              productQuantity: m === "dynamic" ? null : p.productQuantity,
              totalProductQuantity: m === "dynamic" ? null : p.totalProductQuantity
            }
          : ol === "产线复杂度"
          ? {
              lineComplexity: m === "dynamic" ? null : p.lineComplexity,
              totalLineComplexity: m === "dynamic" ? null : p.totalLineComplexity
            }
          : {
              // 专家意见
              expertPercentage: m === "dynamic" ? null : p.expertPercentage
            };
    }
  }

  // ============= 产线层 =============
  if (shouldShowParam("productionLine") && sm.productionLine) {
    const p = params.value.productionLineLayer.parameters;
    const m = dyn.value.productionLine.parametersMode;
    cleanParams.productionLineLayer = {
      method: sm.productionLine,
      parameters:
        sm.productionLine === "预估能耗"
          ? {
              equipmentEnergy: m === "dynamic" ? null : p.equipmentEnergy,
              totalEquipmentEnergy: m === "dynamic" ? null : p.totalEquipmentEnergy
            }
          : {
              // 专家意见
              expertPercentage: m === "dynamic" ? null : p.expertPercentage
            }
    };
  }

  // ============= 设备层 =============
  if (shouldShowParam("equipment") && sm.equipment) {
    const p = params.value.equipmentLayer.parameters;
    const m = dyn.value.equipment.parametersMode;

    cleanParams.equipmentLayer = {
      method: sm.equipment,
      parameters:
        sm.equipment === "加工时间"
          ? {
              processingTime: m === "dynamic" ? null : p.processingTime,
              totalProcessingTime: m === "dynamic" ? null : p.totalProcessingTime
            }
          : sm.equipment === "特征过程数"
          ? {
              processCount: m === "dynamic" ? null : p.processCount,
              totalProcessCount: m === "dynamic" ? null : p.totalProcessCount
            }
          : sm.equipment === "生产状态"
          ? {
              processingTime: m === "dynamic" ? null : p.processingTime,
              totalProcessingTime: m === "dynamic" ? null : p.totalProcessingTime
            }
          : sm.equipment === "产品面积"
          ? {
              productArea: m === "dynamic" ? null : p.productArea,
              totalProductArea: m === "dynamic" ? null : p.totalProductArea
            }
          : {
              // 产品重量
              productWeight: m === "dynamic" ? null : p.productWeight,
              totalProductWeight: m === "dynamic" ? null : p.totalProductWeight,
              transportTask: m === "dynamic" ? null : p.transportTask
            }
    };
  }

  return cleanParams;
};

// ==================== 事件处理 ====================
// 清空所有校验
const clearAllValidate = () => formRef.value?.clearValidate();

// 清空能耗输入
const resetTotalEnergyValues = () => {
  forEachVisibleEnergy(k => ((params.value.totalEnergy as any)[k] = null));
};

// 监听总能耗模式
watch(
  () => dyn.value.totalEnergy.mode,
  m => {
    if (m === "dynamic") {
      resetTotalEnergyValues();
    } else {
      dyn.value.totalEnergy.calcMethod = null; // fixed 时清掉计算方法
    }
    clearAllValidate();
  }
);

// 监听方法块：切 dynamic 时清空该块值
watch(
  () => dyn.value.organization.organizationParametersMode,
  m => {
    if (m === "dynamic") {
      const p = params.value.organizationLayer.organizationParameters;
      p.productionEnergy = null;
      p.officeEnergy = null;
      p.expertPercentage = null as any;
    }
    clearAllValidate();
  }
);

watch(
  () => dyn.value.organization.directCarbonDataParametersMode,
  m => {
    if (m === "dynamic") {
      const p = params.value.organizationLayer.directCarbonDataParameters;
      p.productQuantity = null;
      p.totalProductQuantity = null;
      p.lineComplexity = null;
      p.totalLineComplexity = null;
      p.expertPercentage = null as any;
    }
    clearAllValidate();
  }
);

watch(
  () => dyn.value.productionLine.parametersMode,
  m => {
    if (m === "dynamic") {
      const p = params.value.productionLineLayer.parameters;
      p.equipmentEnergy = null;
      p.totalEquipmentEnergy = null;
      p.expertPercentage = null as any;
    }
    clearAllValidate();
  }
);

watch(
  () => dyn.value.equipment.parametersMode,
  m => {
    if (m === "dynamic") {
      const p = params.value.equipmentLayer.parameters;
      p.processingTime = null;
      p.totalProcessingTime = null;
      p.processCount = null;
      p.totalProcessCount = null;
      p.productArea = null;
      p.totalProductArea = null;
      p.productWeight = null;
      p.totalProductWeight = null;
      p.transportTask = null;
    }
    clearAllValidate();
  }
);

// 开始动态性分析
const handleSave = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    if (!processId) {
      ElMessage.error("未找到工序ID");
      return;
    }

    const requestData = buildCleanParams(processId);
    localStorage.setItem(`dynamicAllocation_${projectId}_${processId}`, JSON.stringify(requestData));
    console.log("保存到缓存。", requestData);

    // 调用动态分配接口
    const result = await fetchDynamicAllocation(requestData);

    // 保存结果到缓存
    const cacheKey = `dynamicAnalysisResult_${projectId}_${processId}`;
    localStorage.setItem(cacheKey, JSON.stringify(result));

    ElMessage.success("动态性分析完成！");
    console.log("动态分配分析结果：", result);

    // 跳转到结果页面
    router.push(`/dynamicAnalysis/${projectId}?processId=${processId}`);
  } catch (e) {
    console.error("动态性分析失败:", e);
    ElMessage.error("动态性分析失败，请检查参数配置");
  }
};

const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/dynamicAnalysis/directAllocation/${projectId}?level=${selectedLevel.value}&processId=${processId}`);
};

const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/dynamicAnalysis/${projectId}?processId=${processId}`);
};

onMounted(() => {
  const savedParams = localStorage.getItem(`directAllocationParams_${projectId}_${processId}`);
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
.header-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.table-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.acquisition-info {
  display: flex;
  gap: 8px;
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
.card-meta :deep(.el-radio-group) {
  margin-right: 4px;
}
:deep(.el-input-group__append) {
  padding: 0 12px;
}
</style>
