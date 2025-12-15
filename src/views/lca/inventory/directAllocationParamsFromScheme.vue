<template>
  <div class="allocation-container">
    <!-- 步骤导航 -->
    <StepNavigation :steps="steps" :current-step-index="currentStepIndex" @previous="goToPreviousStep" @next="goToNextStep" />

    <!-- 主表单 -->
    <div class="table-container">
      <el-form ref="formRef" :model="params" :rules="rules" label-width="140px" label-position="top">
        <!-- 表头 -->
        <div class="table-header">
          <span class="table-title">分配参数配置 (基于方案)</span>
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
                <template v-for="f in visibleEnergyFields" :key="f.key">
                  <el-form-item :label="f.label" :prop="f.prop">
                    <el-input v-model="f.model.value" type="number" @wheel.prevent>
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
                <h3 class="card-title">组织层能耗——直接生产能耗</h3>
                <div class="card-meta"></div>
              </div>

              <!-- 上半部分：分配到直接生产碳数据 -->
              <div class="card-section" v-if="selectedMethods.organizationDirect">
                <div class="section-title">
                  <span>分配到直接生产碳数据</span>
                  <el-tag size="small">{{ selectedMethods.organizationDirect }}</el-tag>
                </div>
                <div class="section-content">
                  <template v-if="selectedMethods.organizationDirect === '预估能耗'">
                    <el-form-item label="生产能耗" prop="organizationLayer.organizationParameters.productionEnergy">
                      <el-input
                        v-model="params.organizationLayer.organizationParameters.productionEnergy"
                        type="number"
                        @mousewheel.prevent
                      >
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                    <el-form-item label="办公能耗" prop="organizationLayer.organizationParameters.officeEnergy">
                      <el-input v-model="params.organizationLayer.organizationParameters.officeEnergy" type="number">
                        <template #append>kWh</template>
                      </el-input>
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationDirect === '专家意见'">
                    <div class="slider-box">
                      <span>分配比例：{{ params.organizationLayer.organizationParameters.expertPercentage }}%</span>
                      <el-slider
                        v-model="params.organizationLayer.organizationParameters.expertPercentage"
                        :format-tooltip="value => `${value}%`"
                        disabled
                      />
                    </div>
                  </template>
                </div>
              </div>

              <el-divider style="margin: 12px 0" />

              <!-- 下半部分：分配到产线层 -->
              <div class="card-section" v-if="selectedMethods.organizationToLine">
                <div class="section-title">
                  <span>直接生产能耗——产线层能耗</span>
                  <el-tag size="small" type="success">{{ selectedMethods.organizationToLine }}</el-tag>
                </div>
                <div class="section-content">
                  <template v-if="selectedMethods.organizationToLine === '产线复杂度'">
                    <el-form-item label="该产线产品复杂度" prop="organizationLayer.directCarbonDataParameters.lineComplexity">
                      <el-input v-model="params.organizationLayer.directCarbonDataParameters.lineComplexity" type="number" />
                    </el-form-item>
                    <el-form-item
                      label="所有产线产品复杂度"
                      prop="organizationLayer.directCarbonDataParameters.totalLineComplexity"
                    >
                      <el-input v-model="params.organizationLayer.directCarbonDataParameters.totalLineComplexity" type="number" />
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationToLine === '产品产量'">
                    <el-form-item label="该产线产品产量" prop="organizationLayer.directCarbonDataParameters.productQuantity">
                      <el-input v-model="params.organizationLayer.directCarbonDataParameters.productQuantity" type="number" />
                    </el-form-item>
                    <el-form-item
                      label="所有产线产品产量"
                      prop="organizationLayer.directCarbonDataParameters.totalProductQuantity"
                    >
                      <el-input
                        v-model="params.organizationLayer.directCarbonDataParameters.totalProductQuantity"
                        type="number"
                      />
                    </el-form-item>
                  </template>
                  <template v-else-if="selectedMethods.organizationToLine === '专家意见'">
                    <div class="slider-box">
                      <span>分配比例：{{ params.organizationLayer.directCarbonDataParameters.expertPercentage }}%</span>
                      <el-slider
                        v-model="params.organizationLayer.directCarbonDataParameters.expertPercentage"
                        :format-tooltip="value => `${value}%`"
                        disabled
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
                <h3 class="card-title">产线层能耗——产线上该设备能耗</h3>
                <div class="card-meta">
                  <el-tag type="success" v-if="selectedMethods.productionLine">{{ selectedMethods.productionLine }}</el-tag>
                </div>
              </div>
              <div class="card-content">
                <template v-if="selectedMethods.productionLine === '预估能耗'">
                  <el-form-item label="该设备预估能耗" prop="productionLineLayer.parameters.equipmentEnergy">
                    <el-input v-model="params.productionLineLayer.parameters.equipmentEnergy" type="number">
                      <template #append>kWh</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="产线所有设备总预估能耗" prop="productionLineLayer.parameters.totalEquipmentEnergy">
                    <el-input v-model="params.productionLineLayer.parameters.totalEquipmentEnergy" type="number">
                      <template #append>kWh</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.productionLine === '专家意见'">
                  <div class="slider-box">
                    <span>分配比例：{{ params.productionLineLayer.parameters.expertPercentage }}%</span>
                    <el-slider
                      v-model="params.productionLineLayer.parameters.expertPercentage"
                      :format-tooltip="value => `${value}%`"
                      disabled
                    />
                  </div>
                </template>
              </div>
            </div>

            <!-- 设备层参数 -->
            <div class="param-card equipment-card" v-if="shouldShowParam('equipment') && selectedMethods.equipment">
              <div class="card-header">
                <h3 class="card-title">设备层能耗——产品层能耗</h3>
                <div class="card-meta">
                  <el-tag type="info" v-if="selectedMethods.equipment">{{ selectedMethods.equipment }}</el-tag>
                </div>
              </div>
              <div class="card-content">
                <template v-if="selectedMethods.equipment === '加工时间'">
                  <el-form-item label="该产品加工时间" prop="equipmentLayer.parameters.processingTime">
                    <el-input v-model="params.equipmentLayer.parameters.processingTime" type="number">
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品加工时间" prop="equipmentLayer.parameters.totalProcessingTime">
                    <el-input v-model="params.equipmentLayer.parameters.totalProcessingTime" type="number">
                      <template #append>h</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '特征过程数'">
                  <el-form-item label="该产品特征过程数" prop="equipmentLayer.parameters.processCount">
                    <el-input v-model="params.equipmentLayer.parameters.processCount" type="number" />
                  </el-form-item>
                  <el-form-item label="总产品特征过程数" prop="equipmentLayer.parameters.totalProcessCount">
                    <el-input v-model="params.equipmentLayer.parameters.totalProcessCount" type="number" />
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '产品面积'">
                  <el-form-item label="该产品面积" prop="equipmentLayer.parameters.productArea">
                    <el-input v-model="params.equipmentLayer.parameters.productArea" type="number">
                      <template #append>m²</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品面积" prop="equipmentLayer.parameters.totalProductArea">
                    <el-input v-model="params.equipmentLayer.parameters.totalProductArea" type="number">
                      <template #append>m²</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '产品重量'">
                  <el-form-item label="该产品重量" prop="equipmentLayer.parameters.productWeight">
                    <el-input v-model="params.equipmentLayer.parameters.productWeight" type="number">
                      <template #append>kg</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="总产品重量" prop="equipmentLayer.parameters.totalProductWeight">
                    <el-input v-model="params.equipmentLayer.parameters.totalProductWeight" type="number">
                      <template #append>kg</template>
                    </el-input>
                  </el-form-item>
                  <el-form-item label="该产品运输任务量" prop="equipmentLayer.parameters.transportTask">
                    <el-input v-model="params.equipmentLayer.parameters.transportTask" type="number">
                      <template #append>t·km</template>
                    </el-input>
                  </el-form-item>
                </template>
                <template v-else-if="selectedMethods.equipment === '专家意见'">
                  <div class="slider-box">
                    <span>分配比例：{{ params.equipmentLayer.parameters.expertPercentage }}%</span>
                    <el-slider
                      v-model="params.equipmentLayer.parameters.expertPercentage"
                      :format-tooltip="value => `${value}%`"
                      disabled
                    />
                  </div>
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
import { ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";
import { useTabsStore } from "@/stores/modules/tabs";
import StepNavigation from "@/components/StepNavigation/index.vue";
import { calculateSteps, fetchNavigationConfig, getStepNavigation, ALL_STEPS } from "@/utils/stepNavigation";
import { getAllocationParamByIdApi } from "@/api/modules/allocationParam";

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const baseUrl = import.meta.env.VITE_BASE_URL;
const formRef = ref();

const projectId = route.params.projectId as string;
const solutionId = route.query.solutionId as string;
const processId = route.query.processId as string;

const selectedLevel = ref("组织层");
const selectedMethods = ref({
  organizationDirect: "",
  organizationToLine: "",
  productionLine: "",
  equipment: ""
});

const navigationConfig = ref({
  projectRange: "",
  hasMultiProcess: false,
  hasAllocation: true,
  hasFirstLevelOutMaterials: false
});

const steps = computed(() => {
  return calculateSteps(navigationConfig.value);
});

const currentStepIndex = computed(() => {
  return steps.value.indexOf(ALL_STEPS.ALLOCATION_CONFIG);
});

const navigation = computed(() => {
  return getStepNavigation(ALL_STEPS.ALLOCATION_CONFIG, navigationConfig.value, projectId);
});

// 层次结构映射
const LEVEL_HIERARCHY: Record<string, string[]> = {
  组织层: ["organization", "productionLine", "equipment"],
  产线层: ["productionLine", "equipment"],
  设备层: ["equipment"]
};

interface AllocationFormState {
  projectId: string;
  processId: string | null;
  totalEnergy: {
    waterUsage: string | null;
    electricityUsage: string | null;
    gasUsage: string | null;
    transportDistance: string | null;
  };
  organizationLayer: {
    organizationMethod: string | null;
    organizationParameters: {
      productionEnergy: string | null;
      officeEnergy: string | null;
      expertPercentage: number;
    };
    directCarbonDataMethod: string | null;
    directCarbonDataParameters: {
      productQuantity: string | null;
      totalProductQuantity: string | null;
      lineComplexity: string | null;
      totalLineComplexity: string | null;
      expertPercentage: number;
    };
  };
  productionLineLayer: {
    method: string | null;
    parameters: {
      equipmentEnergy: string | null;
      totalEquipmentEnergy: string | null;
      expertPercentage: number;
    };
  };
  equipmentLayer: {
    method: string | null;
    parameters: {
      processingTime: string | null;
      totalProcessingTime: string | null;
      processCount: string | null;
      totalProcessCount: string | null;
      productArea: string | null;
      totalProductArea: string | null;
      productWeight: string | null;
      totalProductWeight: string | null;
      transportTask: string | null;
      expertPercentage: number;
    };
  };
}

// ==================== 默认参数结构 ====================
const defaultParams: AllocationFormState = {
  projectId,
  processId: null,
  totalEnergy: {
    waterUsage: null,
    electricityUsage: null,
    gasUsage: null,
    transportDistance: null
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
      productQuantity: null,
      totalProductQuantity: null,
      lineComplexity: null,
      totalLineComplexity: null,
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
      processingTime: null,
      totalProcessingTime: null,
      processCount: null,
      totalProcessCount: null,
      productArea: null,
      totalProductArea: null,
      productWeight: null,
      totalProductWeight: null,
      transportTask: null,
      expertPercentage: 50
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
      parameters: { ...defaultParams.equipmentLayer.parameters, ...savedParams.equipmentLayer?.parameters }
    }
  };
};

// ==================== 响应式数据 ====================
// 从 localStorage 读取已保存的参数，并合并默认结构
const savedParams = JSON.parse(localStorage.getItem(`directAllocationParams_${projectId}_${processId}`) || "null");
const params = ref<AllocationFormState>(mergeParams(savedParams));

// ==================== 计算属性 ====================

// 能耗字段定义表
const ENERGY_FIELD_DEF = {
  electricity: { label: "电能", unit: "kWh", prop: "totalEnergy.electricityUsage", path: ["totalEnergy", "electricityUsage"] },
  water: { label: "水能", unit: "m³", prop: "totalEnergy.waterUsage", path: ["totalEnergy", "waterUsage"] },
  gas: { label: "天然气", unit: "m³", prop: "totalEnergy.gasUsage", path: ["totalEnergy", "gasUsage"] },
  transport: { label: "运输距离", unit: "km", prop: "totalEnergy.transportDistance", path: ["totalEnergy", "transportDistance"] }
} as const;

// 判断应该显示哪些能耗字段
const shouldShowEnergyField = computed(() => {
  const level = selectedLevel.value;
  const method = selectedMethods.value.equipment;

  // 组织层/产线层
  if (level === "组织层" || level === "产线层") {
    return { electricity: true, water: false, gas: false, transport: false };
  }

  // 设备层：根据方法决定
  if (level === "设备层" && method) {
    if (method === "加工时间" || method === "特征过程数") {
      return { electricity: true, water: true, gas: true, transport: false };
    }
    if (method === "产品重量") {
      return { electricity: false, water: false, gas: false, transport: true };
    }
    if (method === "产品面积") {
      return { electricity: true, water: false, gas: false, transport: false };
    }
  }

  // 默认：只显示电能
  return { electricity: true, water: false, gas: false, transport: false };
});

// 可见能耗字段数组
const visibleEnergyFields = computed(() => {
  const flags = shouldShowEnergyField.value;
  return (Object.keys(ENERGY_FIELD_DEF) as Array<keyof typeof ENERGY_FIELD_DEF>)
    .filter(k => flags[k])
    .map(k => {
      const def = ENERGY_FIELD_DEF[k];
      const model = computed({
        get: () => {
          let obj = params.value;
          for (let i = 0; i < def.path.length - 1; i++) obj = (obj as any)[def.path[i]];
          return (obj as any)[def.path[def.path.length - 1]];
        },
        set: val => {
          let obj = params.value;
          for (let i = 0; i < def.path.length - 1; i++) obj = (obj as any)[def.path[i]];
          (obj as any)[def.path[def.path.length - 1]] = val;
        }
      });
      return { ...def, key: k, model };
    });
});

// ==================== 表单验证规则 ====================
// 工具函数：生成验证规则
const req = (cond: boolean, message: string, trigger: "blur" | "change" = "blur") =>
  cond ? [{ required: true, message, trigger }] : [{ required: false, trigger }];

const rules = computed(() => {
  const f = shouldShowEnergyField.value;
  const sm = selectedMethods.value;

  return {
    "totalEnergy.waterUsage": req(f.water, "请输入用水量"),
    "totalEnergy.electricityUsage": req(f.electricity, "请输入用电量"),
    "totalEnergy.gasUsage": req(f.gas, "请输入天然气用量"),
    "totalEnergy.transportDistance": req(f.transport, "请输入运输距离"),

    "organizationLayer.organizationParameters.productionEnergy": req(sm.organizationDirect === "预估能耗", "请输入生产能耗"),
    "organizationLayer.organizationParameters.officeEnergy": req(sm.organizationDirect === "预估能耗", "请输入办公能耗"),
    "organizationLayer.organizationParameters.expertPercentage": req(
      sm.organizationDirect === "专家意见",
      "请设置分配比例",
      "change"
    ),

    "organizationLayer.directCarbonDataParameters.productQuantity": req(sm.organizationToLine === "产品产量", "请输入产品产量"),
    "organizationLayer.directCarbonDataParameters.totalProductQuantity": req(
      sm.organizationToLine === "产品产量",
      "请输入所有产品产量"
    ),
    "organizationLayer.directCarbonDataParameters.lineComplexity": req(
      sm.organizationToLine === "产线复杂度",
      "请输入产线复杂度"
    ),
    "organizationLayer.directCarbonDataParameters.totalLineComplexity": req(
      sm.organizationToLine === "产线复杂度",
      "请输入所有产线复杂度"
    ),
    "organizationLayer.directCarbonDataParameters.expertPercentage": req(
      sm.organizationToLine === "专家意见",
      "请设置分配比例",
      "change"
    ),

    "productionLineLayer.parameters.equipmentEnergy": req(sm.productionLine === "预估能耗", "请输入该设备预估能耗"),
    "productionLineLayer.parameters.totalEquipmentEnergy": req(sm.productionLine === "预估能耗", "请输入产线所有设备总预估能耗"),
    "productionLineLayer.parameters.expertPercentage": req(sm.productionLine === "专家意见", "请设置分配比例", "change"),

    "equipmentLayer.parameters.processingTime": req(sm.equipment === "加工时间", "请输入该产品加工时间"),
    "equipmentLayer.parameters.totalProcessingTime": req(sm.equipment === "加工时间", "请输入总产品加工时间"),
    "equipmentLayer.parameters.processCount": req(sm.equipment === "特征过程数", "请输入该产品特征过程数"),
    "equipmentLayer.parameters.totalProcessCount": req(sm.equipment === "特征过程数", "请输入总产品特征过程数"),
    "equipmentLayer.parameters.productArea": req(sm.equipment === "产品面积", "请输入该产品面积"),
    "equipmentLayer.parameters.totalProductArea": req(sm.equipment === "产品面积", "请输入总产品面积"),
    "equipmentLayer.parameters.productWeight": req(sm.equipment === "产品重量", "请输入该产品重量"),
    "equipmentLayer.parameters.totalProductWeight": req(sm.equipment === "产品重量", "请输入总产品重量"),
    "equipmentLayer.parameters.transportTask": req(sm.equipment === "产品重量", "请输入该产品运输任务量"),
    "equipmentLayer.parameters.expertPercentage": req(sm.equipment === "专家意见", "请设置分配比例", "change")
  };
});

// ==================== API调用 ====================
// 获取分配数据

const energyAllocationResponse = ref<any[]>([]);
const fetchEnergyAllocation = async (requestData: any) => {
  try {
    const response = await axios.post(`${baseUrl}/api/carbon/directAllocationFunction`, requestData);
    energyAllocationResponse.value = response.data.data;
    console.log("获取直接分配数据成功", response.data.data);
  } catch (err) {
    console.error("获取直接分配数据失败", err);
    ElMessage.error("获取直接分配数据失败");
  }
};

// 构建清洁的参数数据，只包含被选择方法对应的参数
const buildCleanParams = (processId: string) => {
  const cleanParams: any = { projectId, processId, totalEnergy: {} };
  const sm = selectedMethods.value;

  // 统一采集能源字段
  const flags = shouldShowEnergyField.value;
  const keyMap: Record<string, keyof typeof ENERGY_FIELD_DEF> = {
    waterUsage: "water",
    electricityUsage: "electricity",
    gasUsage: "gas",
    transportDistance: "transport"
  };
  Object.entries(keyMap).forEach(([field, flagKey]) => {
    if (flags[flagKey]) cleanParams.totalEnergy[field] = (params.value.totalEnergy as any)[field];
  });

  // 组织层（两个方法独立可选）
  if (shouldShowParam("organization") && (sm.organizationDirect || sm.organizationToLine)) {
    cleanParams.organizationLayer = {
      organizationMethod: sm.organizationDirect,
      organizationParameters: {},
      directCarbonDataMethod: sm.organizationToLine,
      directCarbonDataParameters: {}
    };

    if (sm.organizationDirect === "预估能耗") {
      cleanParams.organizationLayer.organizationParameters = {
        productionEnergy: params.value.organizationLayer.organizationParameters.productionEnergy,
        officeEnergy: params.value.organizationLayer.organizationParameters.officeEnergy
      };
    } else if (sm.organizationDirect === "专家意见") {
      cleanParams.organizationLayer.organizationParameters = {
        expertPercentage: params.value.organizationLayer.organizationParameters.expertPercentage
      };
    }

    if (sm.organizationToLine === "产线复杂度") {
      cleanParams.organizationLayer.directCarbonDataParameters = {
        lineComplexity: params.value.organizationLayer.directCarbonDataParameters.lineComplexity,
        totalLineComplexity: params.value.organizationLayer.directCarbonDataParameters.totalLineComplexity
      };
    } else if (sm.organizationToLine === "产品产量") {
      cleanParams.organizationLayer.directCarbonDataParameters = {
        productQuantity: params.value.organizationLayer.directCarbonDataParameters.productQuantity,
        totalProductQuantity: params.value.organizationLayer.directCarbonDataParameters.totalProductQuantity
      };
    } else if (sm.organizationToLine === "专家意见") {
      cleanParams.organizationLayer.directCarbonDataParameters = {
        expertPercentage: params.value.organizationLayer.directCarbonDataParameters.expertPercentage
      };
    }
  }

  // 产线层
  if (shouldShowParam("productionLine") && sm.productionLine) {
    cleanParams.productionLineLayer = {
      method: sm.productionLine,
      parameters: {}
    };
    if (sm.productionLine === "预估能耗") {
      cleanParams.productionLineLayer.parameters = {
        equipmentEnergy: params.value.productionLineLayer.parameters.equipmentEnergy,
        totalEquipmentEnergy: params.value.productionLineLayer.parameters.totalEquipmentEnergy
      };
    } else if (sm.productionLine === "专家意见") {
      cleanParams.productionLineLayer.parameters = {
        expertPercentage: params.value.productionLineLayer.parameters.expertPercentage
      };
    }
  }

  // 设备层
  if (shouldShowParam("equipment") && sm.equipment) {
    cleanParams.equipmentLayer = {
      method: sm.equipment,
      parameters: {}
    };
    if (sm.equipment === "加工时间") {
      cleanParams.equipmentLayer.parameters = {
        processingTime: params.value.equipmentLayer.parameters.processingTime,
        totalProcessingTime: params.value.equipmentLayer.parameters.totalProcessingTime
      };
    } else if (sm.equipment === "特征过程数") {
      cleanParams.equipmentLayer.parameters = {
        processCount: params.value.equipmentLayer.parameters.processCount,
        totalProcessCount: params.value.equipmentLayer.parameters.totalProcessCount
      };
    } else if (sm.equipment === "产品面积") {
      cleanParams.equipmentLayer.parameters = {
        productArea: params.value.equipmentLayer.parameters.productArea,
        totalProductArea: params.value.equipmentLayer.parameters.totalProductArea
      };
    } else if (sm.equipment === "产品重量") {
      cleanParams.equipmentLayer.parameters = {
        productWeight: params.value.equipmentLayer.parameters.productWeight,
        totalProductWeight: params.value.equipmentLayer.parameters.totalProductWeight,
        transportTask: params.value.equipmentLayer.parameters.transportTask
      };
    } else if (sm.equipment === "专家意见") {
      cleanParams.equipmentLayer.parameters = {
        expertPercentage: params.value.equipmentLayer.parameters.expertPercentage
      };
    }
  }

  return cleanParams;
};

// ==================== 事件处理 ====================
// 保存配置
const handleSave = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    const cleanParams = buildCleanParams(processId);
    console.log("提交的参数:", cleanParams);

    // 保存到 localStorage
    localStorage.setItem(`directAllocationParams_${projectId}_${processId}`, JSON.stringify(params.value));

    // 调用后端接口
    await fetchEnergyAllocation(cleanParams);

    ElMessage.success("保存配置成功");
  } catch (error) {
    console.error("表单验证失败或提交出错", error);
    ElMessage.error("请检查表单填写是否完整");
  }
};

const loadNavigationConfig = async () => {
  const config = await fetchNavigationConfig(projectId);
  navigationConfig.value = {
    ...config,
    hasAllocation: true
  };
};

const goToPreviousStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/allocationIndex/${projectId}`);
};

const goToNextStep = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  if (navigation.value.nextPath) {
    router.push(navigation.value.nextPath);
  }
};

// 加载方案详情并映射到 selectedMethods
const loadSolution = async () => {
  if (!solutionId) return;
  try {
    const res = await getAllocationParamByIdApi(Number(solutionId));
    if (Number(res.code) === 200) {
      const data = res.data;

      // 映射 StartLayer
      const layerMap: Record<number, string> = { 1: "组织层", 2: "产线层", 3: "设备层", 4: "产品层" };
      selectedLevel.value = layerMap[data.startLayer] || "组织层";

      // 1. 组织层 -> 直接生产能耗 (organizationDirect)
      const orgMethodMap: Record<number, string> = { 1: "预估能耗", 2: "专家意见" };

      // 2. 直接生产能耗 -> 产线层 (organizationToLine)
      const lineMethodMap: Record<number, string> = { 1: "产品产量", 2: "产线复杂度", 3: "专家意见" };

      // 3. 产线层 -> 设备层 (productionLine)
      // 对应方案中的 equipmentLayerMethod (1:设备预估能耗占比, 2:专家意见)
      // 映射到前端的 "预估能耗" 和 "专家意见"
      const prodLineMethodMap: Record<number, string> = { 1: "预估能耗", 2: "专家意见" };

      // 4. 设备层 -> 产品层 (equipment)
      // 方案中暂无此配置，默认使用 "加工时间"

      selectedMethods.value = {
        organizationDirect: orgMethodMap[data.organizationLayerMethod] || "",
        organizationToLine: lineMethodMap[data.productionLineLayerMethod] || "",
        productionLine: prodLineMethodMap[data.equipmentLayerMethod] || "",
        equipment: "加工时间"
      };

      // Pre-fill proportions
      if (data.organizationLayerMethod === 2) {
        params.value.organizationLayer.organizationParameters.expertPercentage = data.organizationLayerProportion * 100;
      }
      if (data.productionLineLayerMethod === 3) {
        params.value.organizationLayer.directCarbonDataParameters.expertPercentage = data.productionLineLayerProportion * 100;
      }
      if (data.equipmentLayerMethod === 2) {
        params.value.productionLineLayer.parameters.expertPercentage = data.equipmentLayerProportion * 100;
      }
    }
  } catch (error) {
    console.error("加载方案失败", error);
  }
};

onMounted(async () => {
  await loadNavigationConfig();
  await loadSolution();
  // Merge saved params if any, but prioritize scheme defaults for methods
  const saved = JSON.parse(localStorage.getItem(`directAllocationParams_${projectId}_${processId}`) || "null");
  if (saved) {
    const merged = mergeParams(saved);
    // Restore percentages from scheme if they are "Expert"
    if (selectedMethods.value.organizationDirect === "专家意见") {
      merged.organizationLayer.organizationParameters.expertPercentage =
        params.value.organizationLayer.organizationParameters.expertPercentage;
    }
    // ... similar for others
    params.value = merged;
  }
});
</script>

<style scoped>
.allocation-container {
  min-height: 100vh;
}
.table-container {
  --content-max-width: 1100px;

  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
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
