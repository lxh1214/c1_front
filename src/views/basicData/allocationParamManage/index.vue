<template>
  <div class="table-box">
    <ProTable ref="proTable" title="分配参数管理" :columns="columns" :data="allocationParamList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openNewParamsDrawer()">新增分配参数组合</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <AllocationParamWizard ref="wizardRef" @refresh="refreshTable" />
    <EquipmentDrawer ref="drawerRef" @refresh="refreshTable" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Allocation } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { getAllAllocationParamsApi, deleteAllocationParamApi } from "@/api/modules/allocationParam";
import ParamDrawer from "./components/ParamDrawer.vue";
import AllocationParamWizard from "./components/AllocationParamWizard.vue";

/**
 * @description：分配类型
 */
interface EnumProps {
  label: string;
  value: number; // 既然后端返回数字，这里用 number
}
// 1. 分配层次 (startLayer)
const startLayerEnum: EnumProps[] = [
  { label: "组织层", value: 1 },
  { label: "直接生产层", value: 2 },
  { label: "产线层", value: 3 },
  { label: "设备层", value: 4 }
];

// // 2. 组织层分配方式
// const organizationLayerMethodEnum: EnumProps[] = [
//   { label: "预估能耗（知道间接能耗的具体值）", value: 1 },
//   { label: "专家意见（知道直接能耗占比多少）", value: 2 }
// ];

// // 3. 产线层分配方式
// const productionLineLayerMethodEnum: EnumProps[] = [
//   { label: "产品产量占比", value: 1 },
//   { label: "产线复杂度占比", value: 2 },
//   { label: "专家意见", value: 3 }
// ];

// // 4. 设备层分配方式
// const equipmentLayerMethodEnum: EnumProps[] = [
//   { label: "设备预估能耗占比", value: 1 },
//   { label: "专家意见", value: 2 }
// ];

// // 5. 产品层分配方式
// const productLayerMethodEnum: EnumProps[] = [
//   { label: "加工时间", value: 1 },
//   { label: "特征过程数", value: 2 },
//   { label: "产品面积", value: 3 },
//   { label: "产品重量", value: 4 }
// ];

// 分配参数方案列表
const allocationParamList = ref<Allocation.AllocationParamSolution[]>();

// 获取 ProTable 元素
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<Allocation.AllocationParamSolution>[] = [
  {
    prop: "solutionName",
    label: "分配参数组合名称"
  },
  {
    prop: "startLayer",
    label: "分配层次",
    enum: startLayerEnum
  },
  { prop: "operation", label: "操作", fixed: "right", width: 300 }
];

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof ParamDrawer> | null>(null);
const wizardRef = ref<InstanceType<typeof AllocationParamWizard> | null>(null);

const openDrawerStatic = (title: string, row: Partial<Allocation.AllocationParamSolution> = {}) => {
  const params = {
    title,
    row: { ...row }
  };
  wizardRef.value?.acceptParams(params);
};

const openNewParamsDrawer = () => {
  wizardRef.value?.acceptParams({ title: "新增分配参数组合" });
};

const initFormData = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const response = await getAllAllocationParamsApi({ userId });
    allocationParamList.value = response.data || [];
    console.log("allocationParamList:", allocationParamList.value);
  } catch (error) {
    allocationParamList.value = [];
  }
};

const deleteAccount = async (row: Allocation.AllocationParamSolution) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      if (row.id) {
        await deleteAllocationParamApi({ id: row.id });
        ElMessage.success("删除分配参数组合成功!");
        await initFormData();
      } else {
        ElMessage.error("删除失败：缺少ID");
      }
    })
    .catch(() => {
      // 用户取消了操作
    });
};

onMounted(() => {
  initFormData();
});

const refreshTable = async () => {
  await initFormData();
};
</script>
