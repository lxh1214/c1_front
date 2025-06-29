<template>
  <div class="table-box">
    <ProTable ref="proTable" title="碳排因子列表" :columns="columns" :data="emissionFactorList">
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
import EmissionFactorDrawer from "@/views/proTable/components/EmissionFactorDrawer.vue";
import { factorType, unitType, regionType } from "@/utils/serviceDict";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASE_URL;
const emissionFactorList = ref();

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<EmissionFactor.ResEmissionFactor>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "factorId",
    label: "因子编号",
    search: { el: "input" }
  },
  {
    prop: "factorLabel",
    label: "因子名称",
    search: { el: "input" }
  },
  {
    prop: "factorName",
    label: "因子类型",
    // 字典数据
    enum: factorType,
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
  { prop: "operation", label: "操作", fixed: "right", width: 300 }
];

onMounted(() => {
  initFormData();
});

const initFormData = async () => {
  try {
    //数据库
    const response = await axios.get(baseUrl + "/api/carbon/getAllFactors");
    console.log("响应数据_读取碳排因子列表:", response.data);
    if (response.data && response.data.code === 200) {
      emissionFactorList.value = response.data.data;
      // 将所有的 factorUnit 转为 Number 类型
      if (Array.isArray(emissionFactorList.value)) {
        emissionFactorList.value.forEach(item => {
          if (item && typeof item.factorUnit !== "number") {
            item.factorUnit = Number(item.factorUnit);
          }
        });
      }
      console.log("碳排因子列表:", emissionFactorList.value);
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取碳排因子列表失败";
      console.error("获取碳排因子列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取碳排因子列表出错:", error);
    ElMessage.error("获取碳排因子列表失败，可能是因为参数错误或网络问题");
  }
};

//删除静态数组
const deleteAccount = async (params: EmissionFactor.ResEmissionFactor) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(async () => {
      try {
        const response = await axios.post(baseUrl + "/api/carbon/deleteFactor", {
          id: params.id
        });
        if (response.data && response.data.code === 200) {
          ElMessage({
            type: "success",
            message: "删除碳排因子成功!"
          });
          await initFormData(); // 删除成功后刷新列表
        } else {
          ElMessage.error(response.data.msg || "删除失败");
        }
      } catch (error) {
        console.error("删除碳排因子出错:", error);
        ElMessage.error("删除碳排因子失败，可能是因为参数错误或网络问题");
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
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
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};

const refreshTable = async () => {
  await initFormData();
};
</script>
