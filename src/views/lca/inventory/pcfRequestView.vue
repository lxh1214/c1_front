<template>
  <div class="page-container">
    <div class="header">
      <button class="nav-button" @click="goBack">返回</button>
      <div class="page-title">
        <span>碳足迹申请信息查看</span>
      </div>
    </div>

    <div class="table-container">
      <el-form label-width="120px">
        <!-- 基本信息 -->
        <div class="section-header">
          <span class="section-title">基本信息</span>
        </div>
        <el-form-item label="企业名称">
          <span>{{ enterpriseName || "加载中..." }}</span>
        </el-form-item>
        <el-form-item label="截止日期">
          <span>{{ pcfRequestData.deadline || "—" }}</span>
        </el-form-item>

        <!-- 核算要求 -->
        <div class="section-header">
          <span class="section-title">核算要求</span>
        </div>
        <el-form-item label="系统边界">
          <span>{{ pcfRequestData.systemBoundary || "—" }}</span>
        </el-form-item>
        <el-form-item label="核算依据">
          <span>{{ pcfRequestData.accountingBasis || "—" }}</span>
        </el-form-item>
        <el-form-item label="核算方法">
          <span>{{ pcfRequestData.accountingMethod || "—" }}</span>
        </el-form-item>
        <el-form-item label="功能单位">
          <span>{{ pcfRequestData.functionalUnit || "—" }}</span>
        </el-form-item>
        <el-form-item label="数据取舍原则">
          <div class="readonly-field">{{ pcfRequestData.dataPrinciple || "—" }}</div>
        </el-form-item>
        <el-form-item label="数据取舍方法">
          <div class="readonly-field">{{ pcfRequestData.dataMethod || "—" }}</div>
        </el-form-item>

        <!-- 产品信息 -->
        <div class="section-header">
          <span class="section-title">产品信息</span>
        </div>
        <el-form-item label="产品编号">
          <span>{{ materialInfo?.id || "加载中..." }}</span>
        </el-form-item>
        <el-form-item label="产品名称">
          <span>{{ materialInfo?.materialName || "加载中..." }}</span>
        </el-form-item>
        <el-form-item label="数量">
          <span>{{ pcfRequestData.referenceFlowValue != null ? pcfRequestData.referenceFlowValue : "—" }}</span>
        </el-form-item>
        <el-form-item label="单位">
          <span>{{ getUnitLabel(pcfRequestData.referenceFlowUnit) }}</span>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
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
const enterpriseName = ref("");

// 获取单位标签
const getUnitLabel = (unitId: number | null | undefined): string => {
  if (unitId == null) return "—";
  const unit = referenceFlowUnitType.find(item => item.value === unitId);
  return unit ? unit.label : "—";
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

/* 表单样式 */
:deep(.el-form-item) {
  margin-bottom: 20px;
}
:deep(.el-form-item__label) {
  font-weight: 500;
  color: var(--el-text-color-regular);
}
</style>
