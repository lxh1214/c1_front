<template>
  <div class="page-container">
    <div class="header">
      <button class="nav-button" @click="goBack">返回</button>
      <div class="page-title">
        <span>碳足迹申请信息</span>
      </div>
      <button class="nav-button" @click="saveDraft">提交</button>
    </div>

    <div class="table-container">
      <!-- 基本信息 -->
      <div class="section-header">
        <span class="section-title">基本信息</span>
      </div>
      <el-table :data="basicInfoData" border class="info-table">
        <el-table-column prop="label" label="项目" width="200" />
        <el-table-column prop="value" label="内容">
          <template #default="{ row }">
            <div v-if="row.key === 'enterpriseName'">
              {{ enterpriseName || "加载中..." }}
            </div>
            <div v-else-if="row.key === 'deadline'">
              <el-date-picker v-model="form.deadline" type="date" placeholder="选择日期" style="width: 100%" />
            </div>
            <div v-else>
              {{ row.value }}
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 核算要求 -->
      <div class="section-header">
        <span class="section-title">核算要求</span>
      </div>
      <el-table :data="accountingData" border class="info-table">
        <el-table-column prop="label" label="项目" width="200" />
        <el-table-column prop="value" label="内容">
          <template #default="{ row }">
            <div v-if="row.key === 'systemBoundary'">
              <el-select v-model="form.systemBoundary" style="width: 100%">
                <el-option label="从摇篮到大门" value="从摇篮到大门" />
              </el-select>
            </div>
            <div v-else-if="row.key === 'accountingBasis'">
              <el-select v-model="form.accountingBasis" style="width: 100%">
                <el-option label="ISO 14067:2018" value="ISO 14067:2018" />
              </el-select>
            </div>
            <div v-else-if="row.key === 'accountingMethod'">
              <el-select v-model="form.accountingMethod" style="width: 100%">
                <el-option label="碳排因子法" value="碳排因子法" />
              </el-select>
            </div>
            <div v-else-if="row.key === 'functionalUnit'">
              <el-input v-model="form.functionalUnit" placeholder="输入" style="width: 100%" />
            </div>
            <div v-else-if="row.key === 'dataPrinciple'">
              <el-input type="textarea" :rows="3" v-model="form.dataPrinciple" placeholder="输入" style="width: 100%" />
            </div>
            <div v-else-if="row.key === 'dataMethod'">
              <el-input type="textarea" :rows="3" v-model="form.dataMethod" placeholder="输入" style="width: 100%" />
            </div>
            <div v-else>
              {{ row.value }}
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 产品信息 -->
      <div class="section-header">
        <span class="section-title">产品信息</span>
      </div>
      <el-table :data="productInfoData" border class="info-table">
        <el-table-column prop="label" label="项目" width="200" />
        <el-table-column prop="value" label="内容">
          <template #default="{ row }">
            <div v-if="row.key === 'batchNo'">
              <el-input v-model="form.batchNo" placeholder="输入" style="width: 100%" />
            </div>
            <div v-else-if="row.key === 'productCode'">
              {{ materialInfo?.id || "加载中..." }}
            </div>
            <div v-else-if="row.key === 'productName'">
              {{ materialInfo?.materialName || "加载中..." }}
            </div>
            <div v-else>
              {{ row.value }}
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 数据采集范围 -->
      <div class="section-header">
        <span class="section-title">数据采集范围</span>
      </div>

      <!-- 资源消耗表格 -->
      <el-table :data="childMaterials" border class="resource-table" :span-method="resourceSpanMethod">
        <el-table-column label="项目" width="200">
          <template #default>资源消耗</template>
        </el-table-column>
        <el-table-column prop="materialName" label="物料名称" width="300" />
        <el-table-column label="物料编号" width="200">
          <template #default="{ row }">{{ row.id }}</template>
        </el-table-column>
        <el-table-column label="详细情况说明">
          <template #default="{ row }">
            <el-input v-model="row.detail" placeholder="请输入详细说明" type="textarea" :rows="2" />
          </template>
        </el-table-column>
      </el-table>

      <!-- 能源消耗和直接温室气体排放表格 -->
      <el-table :data="energyGhgData" border class="info-table" style="margin-top: 16px">
        <el-table-column prop="label" label="项目" width="200" />
        <el-table-column label="详细情况说明">
          <template #default="{ row }">
            <div v-if="row.key === 'energyNote'">
              <el-input type="textarea" :rows="3" v-model="form.energyNote" style="width: 100%" />
            </div>
            <div v-else-if="row.key === 'ghgNote'">
              <el-input type="textarea" :rows="3" v-model="form.ghgNote" style="width: 100%" />
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, reactive, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import axios from "axios";
import { ElMessage } from "element-plus";

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const baseUrl = import.meta.env.VITE_BASE_URL;

// 路由参数
const projectId = ref("");
const materialId = ref("");
const currentProjectId = computed(() => projectId.value);

// 表单数据
const form = reactive({
  deadline: "",
  systemBoundary: "从摇篮到大门",
  accountingBasis: "ISO 14067:2018",
  accountingMethod: "碳排因子法",
  functionalUnit: "",
  dataPrinciple: "",
  dataMethod: "",
  batchNo: "",
  energyNote: "请全面采集并提交本交付件生产过程中涉及的全部能源数据",
  ghgNote: "请全面采集并提交生产过程中产生的全部直接温室气体排放"
});

// 动态数据
const enterpriseName = ref("");
const materialInfo = ref<any>(null);
const childMaterials = ref<any[]>([]);

// 基本信息表格数据
const basicInfoData = computed(() => [
  { label: "企业名称", key: "enterpriseName", value: "根据物料自动显示该供应商名称" },
  { label: "截止日期", key: "deadline", value: "" }
]);

// 核算要求表格数据
const accountingData = computed(() => [
  { label: "系统边界", key: "systemBoundary", value: "" },
  { label: "核算依据", key: "accountingBasis", value: "" },
  { label: "核算方法", key: "accountingMethod", value: "" },
  { label: "功能单位", key: "functionalUnit", value: "" },
  { label: "数据取舍原则", key: "dataPrinciple", value: "" },
  { label: "数据取舍方法", key: "dataMethod", value: "" }
]);

// 产品信息表格数据
const productInfoData = computed(() => [
  { label: "批次号", key: "batchNo", value: "" },
  { label: "产品编号", key: "productCode", value: "" },
  { label: "产品名称", key: "productName", value: "" }
]);

// 能源消耗和直接温室气体排放表格数据
const energyGhgData = computed(() => [
  { label: "能源消耗", key: "energyNote" },
  { label: "直接温室气体排放", key: "ghgNote" }
]);

// 资源消耗表格单元格合并方法
const resourceSpanMethod = ({ rowIndex, columnIndex }: { row: any; rowIndex: number; columnIndex: number }) => {
  // 只对第一列（项目列）进行合并
  if (columnIndex === 0) {
    // 如果是第一行，合并所有行
    if (rowIndex === 0) {
      return { rowspan: childMaterials.value.length, colspan: 1 };
    } else {
      // 其他行隐藏
      return { rowspan: 0, colspan: 0 };
    }
  }
  // 其他列正常显示
  return { rowspan: 1, colspan: 1 };
};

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
    const { userId } = getUserInfo();
    const response = await axios.post(`${baseUrl}/api/carbon/getMaterialById?materialId=${materialId.value}`, {
      userId
    });

    if (response.data?.code === 200) {
      const material = response.data.data;
      console.log("material", material);

      // 直接通过material.owner获取供应商信息
      if (material.owner) {
        // 通过material.owner找到user表，再通过user.companyID找到organization表的name
        const supplierResponse = await axios.get(`${baseUrl}/api/carbon/getMaterialSupplierInfo?materialId=${materialId.value}`);
        if (supplierResponse.data?.code === 200) {
          enterpriseName.value = supplierResponse.data.data.supplierName || "未知企业";
          console.log("enterpriseName", enterpriseName.value);
        } else if (supplierResponse.data?.code === 404) {
          enterpriseName.value = "供应商信息不存在";
          console.warn("供应商信息不存在:", supplierResponse.data?.message);
        } else {
          enterpriseName.value = "获取供应商信息失败";
          console.error("获取供应商信息失败:", supplierResponse.data?.message);
        }
      } else {
        enterpriseName.value = "物料无所有者信息";
        console.warn("物料无所有者信息");
      }
    } else {
      enterpriseName.value = "获取物料信息失败";
      console.error("获取物料信息失败:", response.data?.message);
    }
  } catch (error) {
    console.error("获取企业名称错误:", error);
    enterpriseName.value = "网络请求失败";
  }
};

// 获取当前物料的所有直接连接的子节点
async function getFirstLevelChildMaterials() {
  try {
    const response = await axios.get(
      `${baseUrl}/api/carbon/getFirstLevelChildMaterials?materialId=${materialId.value}&projectId=${projectId.value}`
    );
    console.log("子物料原始数据:", response.data);
    if (response.data?.code === 200) {
      const materials = response.data.data || [];
      childMaterials.value = materials.map((material: any) => ({
        id: material.id,
        materialName: material.materialName || "",
        detail: "" // 初始化为空，用户可以输入
      }));

      console.log("处理后的子物料:", childMaterials.value);
      console.log("子物料数量:", childMaterials.value.length);

      if (childMaterials.value.length === 0) {
        console.warn("当前物料没有子节点");
      }
    } else {
      console.warn("获取子物料失败，响应码:", response.data?.code, "消息:", response.data?.msg);
      ElMessage.warning(response.data?.msg || "获取子物料失败");
      childMaterials.value = [];
    }
  } catch (error: any) {
    console.error("获取子物料失败:", error);
    ElMessage.error("获取子物料信息失败: " + (error.message || "未知错误"));
    childMaterials.value = [];
  }
}

// 返回上一页
function goBack() {
  router.back();
}

// 保存草稿
async function saveDraft() {
  try {
    const { userId } = getUserInfo();

    // 打印调试信息
    console.log("准备提交的子物料数据:");
    childMaterials.value.forEach((material, index) => {
      console.log(`子物料${index}: ID=${material.id}, Name=${material.materialName}, Detail='${material.detail}'`);
    });

    // 准备请求数据
    const requestData = {
      projectID: parseInt(projectId.value),
      materialID: parseInt(materialId.value),
      userID: userId,
      batchNo: form.batchNo,
      deadline: form.deadline,
      systemBoundary: form.systemBoundary,
      accountingBasis: form.accountingBasis,
      accountingMethod: form.accountingMethod,
      functionalUnit: form.functionalUnit,
      dataPrinciple: form.dataPrinciple,
      dataMethod: form.dataMethod,
      energyNote: form.energyNote,
      ghgNote: form.ghgNote,
      resourceNotes: childMaterials.value.map(material => ({
        childMaterialId: material.id,
        detailNote: material.detail
      }))
    };

    console.log("保存请求数据:", requestData);

    const response = await axios.post(`${baseUrl}/api/carbon/createPCFrequest`, requestData);

    if (response.data?.code === 200) {
      ElMessage.success("PCF申请保存成功");
      // 返回到structureTree界面
      if (route.meta?.isAffix) return;
      tabStore.removeTabs(route.fullPath);
      router.push({
        path: `/lca/inventory/structureTree/${currentProjectId.value}`
      });
    } else {
      ElMessage.error(response.data?.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败，请重试");
  }
}

// 页面初始化
onMounted(async () => {
  projectId.value = route.params.projectId as string;
  materialId.value = route.params.materialId as string;

  // 并行加载数据
  await Promise.all([fetchEnterpriseName(), fetchMaterialInfo(), getFirstLevelChildMaterials()]);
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

/* 表格样式 - 与index.vue保持一致 */
:deep(.el-table) {
  --el-table-border-color: var(--el-border-color-lighter);
  --el-table-header-bg-color: var(--el-color-primary-light-9);
  --el-table-row-hover-bg-color: var(--el-color-primary-light-9);
  --el-table-row-height: auto;
  --el-table-padding: 12px;

  margin-bottom: 20px;
}
:deep(.el-table__cell) {
  padding: 12px !important;
}
:deep(.el-table th) {
  font-weight: 600;
  color: var(--el-color-primary);
  background-color: var(--el-color-primary-light-9);
}
:deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
  background-color: var(--el-color-primary-light-9);
}
.info-table {
  margin-bottom: 20px;
}
.resource-table {
  margin-bottom: 20px;
}

/* 确保表格在小屏幕上也能正常显示 */
.info-table,
.resource-table {
  width: 100%;
  min-width: 600px;
}
</style>
