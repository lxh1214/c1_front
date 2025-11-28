<template>
  <div class="table-box">
    <ProTable ref="proTable" title="碳排因子列表" :columns="columns" :data="emissionFactorList" row-key="factorCode">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增碳排因子</el-button>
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
    <EmissionFactorDrawer ref="drawerRef" @refresh="refreshTable" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { EmissionFactor } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import EmissionFactorDrawer from "@/views/common/basicData/components/EmissionFactorDrawer.vue";
import { emissionStageType, unitType, regionType } from "@/utils/serviceDict";
import { getAllFactorsApi, deleteFactorApi } from "@/api/modules/emissionFactor";
const emissionFactorList = ref<EmissionFactor.ResEmissionFactor[]>();

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<EmissionFactor.ResEmissionFactor>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "factorCode",
    label: "因子编号",
    search: { el: "input" }
  },
  {
    prop: "factorLabel",
    label: "因子名称",
    search: { el: "input" }
  },
  {
    prop: "emissionStage",
    label: "排放阶段",
    enum: emissionStageType,
    search: { el: "select", props: { filterable: true } },
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "factorValue",
    label: "因子数值"
  },
  {
    prop: "factorUnit",
    label: "因子单位",
    // 字典数据
    enum: unitType,
    search: { el: "select", props: { filterable: true } },
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "region",
    label: "地域代表性",
    // 字典数据
    enum: regionType,
    search: { el: "select", props: { filterable: true } },
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "source",
    label: "数据来源",
    width: 200
  },
  {
    prop: "dataYear",
    label: "数据时间",
    search: { el: "input" }
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180,
    search: {
      el: "date-picker",
      span: 2,
      props: { type: "datetimerange", valueFormat: "YYYY-MM-DD HH:mm:ss" },
      defaultValue: ["2022-11-12 11:35:00", "2022-12-12 11:35:00"]
    }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 200 }
];

onMounted(() => {
  initFormData();
});

const initFormData = async () => {
  try {
    const response = await getAllFactorsApi();
    emissionFactorList.value = response.data || [];
  } catch (error) {
    emissionFactorList.value = [];
  }
};

//删除碳排因子
const deleteAccount = async (params: EmissionFactor.ResEmissionFactor) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      try {
        await deleteFactorApi({ factorCode: params.factorCode });
        ElMessage.success("删除碳排因子成功!");
        await initFormData(); // 删除成功后刷新列表
      } catch (error) {
        // 错误已由 axios 拦截器或后端返回处理
      }
    })
    .catch(() => {
      // 用户取消了操作
    });
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof EmissionFactorDrawer> | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<EmissionFactor.ResEmissionFactor> = {}) => {
  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row }, // 静态模式下仅操作此行数据
    allFactors: emissionFactorList.value || [] // 传递所有因子列表用于校验
  };
  drawerRef.value?.acceptParams(params);
};

const refreshTable = async () => {
  await initFormData();
};
</script>
