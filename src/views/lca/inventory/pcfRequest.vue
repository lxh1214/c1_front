<template>
  <div class="page-container">
    <div class="header">
      <button class="nav-button" @click="goBack">返回</button>
      <div class="page-title">
        <span>碳足迹申请信息</span>
      </div>
      <button class="nav-button" @click="handleSubmit">提交</button>
    </div>

    <div class="table-container">
      <el-form ref="ruleFormRef" :model="form" :rules="rules" label-width="120px">
        <!-- 基本信息 -->
        <div class="section-header">
          <span class="section-title">基本信息</span>
        </div>
        <el-form-item label="企业名称">
          <span>{{ enterpriseName || "加载中..." }}</span>
        </el-form-item>
        <el-form-item label="截止日期" prop="deadline">
          <el-date-picker v-model="form.deadline" type="date" placeholder="请选择日期" style="width: 100%" />
        </el-form-item>

        <!-- 核算要求 -->
        <div class="section-header">
          <span class="section-title">核算要求</span>
        </div>
        <el-form-item label="系统边界" prop="systemBoundary">
          <el-select v-model="form.systemBoundary" placeholder="请选择系统边界" style="width: 100%">
            <el-option label="从摇篮到大门" value="从摇篮到大门" />
          </el-select>
        </el-form-item>
        <el-form-item label="核算依据">
          <el-select v-model="form.accountingBasis" placeholder="请选择核算依据（选填）" style="width: 100%" clearable>
            <el-option label="ISO 14067:2018" value="ISO 14067:2018" />
          </el-select>
        </el-form-item>
        <el-form-item label="核算方法">
          <el-select v-model="form.accountingMethod" placeholder="请选择核算方法（选填）" style="width: 100%" clearable>
            <el-option label="碳排因子法" value="碳排因子法" />
          </el-select>
        </el-form-item>
        <el-form-item label="功能单位" prop="functionalUnit">
          <el-input v-model="form.functionalUnit" placeholder="请输入功能单位" style="width: 100%" />
        </el-form-item>
        <el-form-item label="数据取舍原则">
          <el-input
            type="textarea"
            :rows="3"
            v-model="form.dataPrinciple"
            placeholder="请输入数据取舍原则（选填）"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="数据取舍方法">
          <el-input
            type="textarea"
            :rows="3"
            v-model="form.dataMethod"
            placeholder="请输入数据取舍方法（选填）"
            style="width: 100%"
          />
        </el-form-item>

        <!-- 产品信息 -->
        <div class="section-header">
          <span class="section-title">产品信息</span>
        </div>
        <el-form-item label="产品编号">
          <span>{{ materialInfo?.id || "加载中..." }}</span>
        </el-form-item>
        <el-form-item label="产品名称" prop="productName">
          <el-input v-model="form.productName" placeholder="请输入产品名称" style="width: 100%" />
        </el-form-item>
        <el-form-item label="数量" prop="referenceFlowValue">
          <el-input v-model.number="form.referenceFlowValue" type="number" placeholder="请输入数量" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单位" prop="referenceFlowUnit">
          <el-select v-model="form.referenceFlowUnit" placeholder="请选择单位" style="width: 100%" clearable>
            <el-option v-for="unit in referenceFlowUnitType" :key="unit.value" :label="unit.label" :value="unit.value" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import axios from "axios";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { referenceFlowUnitType } from "@/utils/serviceDict";

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const baseUrl = import.meta.env.VITE_BASE_URL;

// 路由参数
const projectId = ref("");
const materialId = ref("");
const currentProjectId = computed(() => projectId.value);

// 表单引用
const ruleFormRef = ref<FormInstance>();

// 表单数据
const form = reactive({
  deadline: "",
  systemBoundary: "",
  accountingBasis: "",
  accountingMethod: "",
  functionalUnit: "",
  dataPrinciple: "",
  dataMethod: "",
  productName: "",
  referenceFlowValue: null as number | null,
  referenceFlowUnit: null as number | null
});

// 表单验证规则
const rules: FormRules = {
  deadline: [{ required: true, message: "请选择截止日期", trigger: "change" }],
  systemBoundary: [{ required: true, message: "请选择系统边界", trigger: "change" }],
  functionalUnit: [{ required: true, message: "请输入功能单位", trigger: "blur" }],
  productName: [{ required: true, message: "请输入产品名称", trigger: "blur" }],
  referenceFlowValue: [
    { required: true, message: "请输入数量", trigger: "blur" },
    { type: "number", message: "数量必须为数字", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value && value <= 0) {
          callback(new Error("数量必须大于0"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    }
  ],
  referenceFlowUnit: [{ required: true, message: "请选择单位", trigger: "change" }]
};

// 动态数据
const enterpriseName = ref("");
const materialInfo = ref<any>(null);

// 获取用户信息
const getUserInfo = () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  return {
    userId: Number(userInfo.id) || 0
  };
};

// 获取材料信息
const fetchMaterialInfo = async () => {
  try {
    const { userId } = getUserInfo();
    const response = await axios.post(`${baseUrl}/api/carbon/getMaterialById?materialId=${materialId.value}`, {
      userId
    });

    if (response.data?.code === 200) {
      materialInfo.value = response.data.data;
      // 初始化产品名称
      if (materialInfo.value?.materialName) {
        form.productName = materialInfo.value.materialName;
      }
    } else {
      ElMessage.error(response.data?.msg || "获取材料信息失败");
    }
  } catch (error) {
    console.error("获取材料信息错误:", error);
    ElMessage.error("获取材料信息失败");
  }
};

// 获取企业名称
const fetchEnterpriseName = async () => {
  try {
    const supplierResponse = await axios.get(`${baseUrl}/api/carbon/getMaterialSupplierInfo?materialId=${materialId.value}`);
    if (supplierResponse.data?.code === 200) {
      enterpriseName.value = supplierResponse.data.data.supplierName || "未知企业";
    } else {
      enterpriseName.value = supplierResponse.data?.code === 404 ? "供应商信息不存在" : "获取供应商信息失败";
    }
  } catch (error) {
    enterpriseName.value = "获取供应商信息失败";
  }
};

// 获取基准流用量和单位（从产品结构树）
async function fetchReferenceFlowData() {
  try {
    const { userId } = getUserInfo();
    const productRes = await getProductByProjectByIdApi({
      projectId: projectId.value,
      userId
    });
    if (!productRes.data || !productRes.data.id) {
      return;
    }

    const productId = productRes.data.id;
    // 2. 获取产品结构树
    const treeResponse = await axios.post(`${baseUrl}/api/carbon/getTreeByProductId?productId=${productId}`, { userId });

    if (treeResponse.data?.code === 200) {
      const treeData = treeResponse.data.data;
      const materialIdNum = parseInt(materialId.value);
      const edge = treeData?.edge?.find((e: any) => e.target === materialIdNum && e.source === -1);

      if (edge) {
        form.referenceFlowValue = edge.quantityValue ?? null;
        form.referenceFlowUnit = edge.quantityUnit ?? null;
      }
    }
  } catch (error) {}
}

// 返回上一页
function goBack() {
  router.back();
}

// 提交表单
async function handleSubmit() {
  if (!ruleFormRef.value) return;

  // 使用Element Plus表单验证
  ruleFormRef.value.validate(async valid => {
    if (!valid) {
      ElMessage.warning("请填写所有必填项");
      return;
    }

    try {
      const { userId } = getUserInfo();

      // 准备请求数据
      const requestData = {
        projectID: parseInt(projectId.value),
        materialID: parseInt(materialId.value),
        userID: userId,
        deadline: form.deadline,
        systemBoundary: form.systemBoundary,
        accountingBasis: form.accountingBasis || null,
        accountingMethod: form.accountingMethod || null,
        functionalUnit: form.functionalUnit,
        dataPrinciple: form.dataPrinciple || null,
        dataMethod: form.dataMethod || null,
        referenceFlowValue: form.referenceFlowValue,
        referenceFlowUnit: form.referenceFlowUnit
      };

      const response = await axios.post(`${baseUrl}/api/carbon/createPCFrequest`, requestData);

      if (response.data?.code === 200) {
        ElMessage.success("PCF申请提交成功");
        // 返回到structureTree界面
        if (route.meta?.isAffix) return;
        tabStore.removeTabs(route.fullPath);
        router.push({
          path: `/lca/inventory/structureTree/${currentProjectId.value}`
        });
      } else {
        ElMessage.error(response.data?.message || "提交失败");
      }
    } catch (error) {
      console.error("提交失败:", error);
      ElMessage.error("提交失败，请重试");
    }
  });
}

// 页面初始化
onMounted(async () => {
  projectId.value = route.params.projectId as string;
  materialId.value = route.params.materialId as string;

  // 并行加载数据
  await Promise.all([fetchEnterpriseName(), fetchMaterialInfo(), fetchReferenceFlowData()]);
});
</script>

<style scoped>
/* 基础布局样式 - 与index.vue保持一致 */
.page-container {
  min-height: calc(100vh - 32px);
  padding: 16px;
  background-color: #f5f7fa;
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
.page-title {
  font-size: 18px;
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
.table-container {
  padding: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
}
.section-header {
  padding-bottom: 8px;
  margin: 20px 0 16px;
  border-bottom: 2px solid #009688;
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #009688;
}

/* 表单样式 */
:deep(.el-form-item) {
  margin-bottom: 20px;
}
:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-regular);
}
</style>
