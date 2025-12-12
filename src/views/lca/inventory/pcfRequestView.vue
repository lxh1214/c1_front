<template>
  <div class="page-container">
    <div class="header">
      <button class="nav-button" @click="goBack">返回</button>
      <div class="page-title">
        <span>碳足迹申请信息查看</span>
      </div>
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
              {{ pcfRequestData.deadline || "—" }}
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
              {{ pcfRequestData.systemBoundary || "—" }}
            </div>
            <div v-else-if="row.key === 'accountingBasis'">
              {{ pcfRequestData.accountingBasis || "—" }}
            </div>
            <div v-else-if="row.key === 'accountingMethod'">
              {{ pcfRequestData.accountingMethod || "—" }}
            </div>
            <div v-else-if="row.key === 'functionalUnit'">
              {{ pcfRequestData.functionalUnit || "—" }}
            </div>
            <div v-else-if="row.key === 'dataPrinciple'">
              {{ pcfRequestData.dataPrinciple || "—" }}
            </div>
            <div v-else-if="row.key === 'dataMethod'">
              {{ pcfRequestData.dataMethod || "—" }}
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
              {{ pcfRequestData.batchNo || "—" }}
            </div>
            <div v-else-if="row.key === 'productCode'">
              {{ materialInfo?.id || "加载中..." }}
            </div>
            <div v-else-if="row.key === 'productName'">
              {{ materialInfo?.materialName || "加载中..." }}
            </div>
            <div v-else-if="row.key === 'referenceFlowValue'">
              {{ pcfRequestData.referenceFlowValue != null ? pcfRequestData.referenceFlowValue : "—" }}
            </div>
            <div v-else-if="row.key === 'referenceFlowUnit'">
              {{ getUnitLabel(pcfRequestData.referenceFlowUnit) }}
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
            <div class="readonly-field">{{ row.detailNote || "—" }}</div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 能源消耗和直接温室气体排放表格 -->
      <el-table :data="energyGhgData" border class="info-table" style="margin-top: 16px">
        <el-table-column prop="label" label="项目" width="200" />
        <el-table-column label="详细情况说明">
          <template #default="{ row }">
            <div v-if="row.key === 'energyNote'" class="readonly-field">
              {{ pcfRequestData.energyNote || "—" }}
            </div>
            <div v-else-if="row.key === 'ghgNote'" class="readonly-field">
              {{ pcfRequestData.ghgNote || "—" }}
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import { ElMessage } from "element-plus";
import { referenceFlowUnitType } from "@/utils/serviceDict";

const router = useRouter();
const route = useRoute();
const baseUrl = import.meta.env.VITE_BASE_URL;

// 路由参数
const projectId = ref("");
const productId = ref("");

// 数据
const pcfRequestData = ref<any>({});
const materialInfo = ref<any>(null);
const childMaterials = ref<any[]>([]);
const enterpriseName = ref("");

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
  { label: "产品名称", key: "productName", value: "" },
  { label: "数量", key: "referenceFlowValue", value: "" },
  { label: "单位", key: "referenceFlowUnit", value: "" }
]);

// 获取单位标签
const getUnitLabel = (unitId: number | null | undefined): string => {
  if (unitId == null) return "—";
  const unit = referenceFlowUnitType.find(item => item.value === unitId);
  return unit ? unit.label : "—";
};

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
// const getUserInfo = () => {
//   const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
//   return {
//     userId: Number(userInfo.id) || 0
//   };
// };

// 获取PCF申请详情
const fetchPCFRequestData = async () => {
  try {
    const url = `${baseUrl}/api/carbon/getPCFRequestByProjectId?projectId=${projectId.value}&productId=${productId.value}`;

    const response = await axios.get(url);

    if (response.data?.code === 200) {
      const data = response.data.data;
      pcfRequestData.value = data.pcfRequest;
      materialInfo.value = data.materialInfo;
      childMaterials.value = data.childMaterials || [];

      // 设置企业名称
      if (data.materialInfo?.supplierName) {
        enterpriseName.value = data.materialInfo.supplierName;
      }
    } else {
      ElMessage.error(response.data?.msg || "获取PCF申请信息失败");
    }
  } catch (error) {
    console.error("获取PCF申请信息错误:", error);
    ElMessage.error("获取PCF申请信息失败");
  }
};

// 返回上一页
function goBack() {
  router.back();
}

// 页面初始化
onMounted(async () => {
  projectId.value = route.params.projectId as string;
  productId.value = (route.query.productId as string) || "";
  await fetchPCFRequestData();
});
</script>

<style scoped>
/* 基础布局样式 - 与pcfRequest.vue保持一致 */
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

/* 只读字段样式 */
.readonly-field {
  min-height: 20px;
  padding: 8px 12px;
  color: #606266;
  word-wrap: break-word;
  white-space: pre-wrap;
  background-color: #f5f7fa;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

/* 表格样式 - 与pcfRequest.vue保持一致 */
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
