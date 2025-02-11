<template>
  <div class="table-box">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="step in steps" :key="step" :class="['step-box', { active: step === steps[0] }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>
    <ProTable ref="proTable" title="自制物料列表" :columns="columns" :data="outMaterialList">
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="EditPen" @click="goToModal(scope.row)">获取PCF信息</el-button>
      </template>
    </ProTable>
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

// 从路由参数中获取 projectId
const projectId = route.params.projectId;

const steps = ref(["外购部件PCF请求", "工艺流程建模"]);
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { EditPen } from "@element-plus/icons-vue";
import { ColumnProps } from "@/components/ProTable/interface";
import { Material } from "@/api/interface";
import { materialType } from "@/utils/serviceDict";
import { materialList, supplierList } from "@/assets/mock/mockData";
import { ElMessage } from "element-plus";
// 上一步跳转
const goToPreviousStep = () => {
  router.push(`/lca/purposeScope/${projectId}`);
};

/**下一步跳转 */
const goToNextStep = () => {
  router.push(`/lca/inventory/materialIndex/${projectId}`);
};

/**列信息 */
const columns: ColumnProps<Material.ResMaterial>[] = [
  {
    prop: "materialId",
    label: "物料编号"
  },
  {
    prop: "materialName",
    label: "物料名称"
  },
  {
    prop: "materialType",
    label: "物料类型",
    width: 200,
    enum: materialType, // 使用字典映射物料类型
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "supplierName",
    label: "供应商",
    width: 200
  },
  {
    prop: "dataType",
    label: "状态",
    width: 200
  },
  { prop: "operation", label: "操作", width: 400 } // 操作列
];

const outMaterialList = ref(
  materialList.value.filter(item => item.sourceType === 2).map(item => ({ ...item, supplierName: "", dataType: "" }))
);
const goToModal = (row: any) => {
  console.log(row);
  if (row.status === 3) {
    ElMessage({
      type: "warning",
      message: "已发出申请，等待对方回复!"
    });
  }
};

const getSupplierName = (supplierId: string) => {
  const supplier = supplierList.value.find(supplier => supplier.id === supplierId);
  return supplier ? supplier.supplierName : "未知供应商";
};
const getdataType = (status: number) => {
  switch (status) {
    case 1:
      return "❌ 不通过";
    case 2:
      return "✅ 通过";
    case 3:
      return "🕒 审核中";
    case 4:
      return "📭 未发送";
    default:
      return "❓ 未知状态";
  }
};

outMaterialList.value.forEach(item => {
  item.supplierName = getSupplierName(item.supplierId || "");
  item.dataType = getdataType(item.status || 0);
});
</script>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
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
.nav-button:disabled {
  cursor: not-allowed;
  background-color: #dcdcdc;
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
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

/* 默认样式 */
.step-box:nth-child(1) {
  font-weight: bold;
  color: #009688;
  background-color: #e6f5f3;
  border-color: #009688;
}
.step-box:nth-child(2) {
  color: #777777;
  background-color: #f9f9f9;
}

/* 每个步骤框的箭头 */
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
</style>
