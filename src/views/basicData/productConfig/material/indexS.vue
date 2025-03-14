<template>
  <div class="table-box">
    <ProTable ref="proTable" title="物料列表" :columns="columns" :data="selfMadeList">
      <!-- 表格 header 按钮 -->
      <template #tableHeader="scope">
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增自制物料</el-button>
        <el-button type="danger" :icon="Delete" plain @click="batchDelete(scope.selectedListIds)" :disabled="!scope.isSelected">
          批量删除物料
        </el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="Setting" @click="toDetail_structure(scope.row)">物料结构</el-button>
        <el-button type="primary" link :icon="EditPen" @click="toDetail(scope.row)">工序流程</el-button>
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <MaterialS ref="drawerRef" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Material } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View, Setting } from "@element-plus/icons-vue";
import { MPpairList } from "@/assets/mock/mockData";
import { ElMessageBox, ElMessage } from "element-plus";
import MaterialS from "@/views/proTable/components/MaterialS.vue";
import { getMaterialListData, setMaterialListData } from "@/utils/localStorageHandler";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { materialType } from "@/utils/serviceDict";
import { useRouter, useRoute } from "vue-router";
import { getSelfMade, selfMadeList } from "@/utils/materialUtils";
import { useTabsStore } from "@/stores/modules/tabs";

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const filterResult = ref({ state: "1" });
const materialList = ref<Partial<Material.ResMaterial>[]>([]);

// 在组件挂载时初始化数据
onMounted(() => {
  // 从localStorage获取材料列表
  materialList.value = getMaterialListData();
  // 更新自制材料列表
  selfMadeList.value = getSelfMade(materialList.value);
});

const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "2") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: "/basicData/productConfig/material/indexP"
    });
  }
};
const toDetail = (row: any) => {
  router.push({
    path: `/basicData/productConfig/material/detail/${row.id}`
  });
};

const filterData = [
  {
    title: "物料来源",
    key: "state",
    options: [
      {
        label: "自制物料",
        value: "1",
        icon: "Guide"
      },
      {
        label: "外购物料",
        value: "2",
        icon: "Van"
      }
    ]
  }
];

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<Material.ResMaterial>[] = [
  { type: "selection", fixed: "left", width: 80 }, // 多选列
  {
    prop: "materialId",
    label: "物料编号",
    search: { el: "input" } // 搜索框
  },
  {
    prop: "materialName",
    label: "物料名称",
    search: { el: "input" } // 搜索框
  },
  {
    prop: "materialType",
    label: "物料类型",
    width: 200,
    enum: materialType, // 使用字典映射物料类型
    search: { el: "select", props: { filterable: true } },
    fieldNames: { label: "label", value: "value" }
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180,
    search: {
      el: "date-picker", // 日期选择器
      span: 2,
      props: { type: "datetimerange", valueFormat: "YYYY-MM-DD HH:mm:ss" }, // 配置为时间区间
      defaultValue: ["2023-01-01 00:00:00", "2023-12-31 23:59:59"]
    }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 500 } // 操作列
];

//删除静态数组
const deleteAccount = async (params: Material.ResMaterial) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(() => {
      // 行索引
      const index = materialList.value.findIndex(item => item.id === params.id);
      if (index !== -1) {
        // 删除指定的行
        materialList.value.splice(index, 1);
        selfMadeList.value = getSelfMade(materialList.value);
        setMaterialListData(materialList.value);
        ElMessage({
          type: "success",
          message: "删除物料成功!"
        });
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

const batchDelete = async (ids: string[]) => {
  ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(() => {
      // 批量删除操作
      ids.forEach(id => {
        const index = materialList.value.findIndex(item => item.id === id);
        if (index !== -1) {
          materialList.value.splice(index, 1);
        }
      });
      selfMadeList.value = getSelfMade(materialList.value);
      setMaterialListData(materialList.value);
      ElMessage({
        type: "success",
        message: "批量删除物料成功!"
      });
      proTable.value?.clearSelection();
    })
    .catch(() => {});
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof MaterialS> | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<Material.ResMaterial> = {}) => {
  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};

const toDetail_structure = (row: any) => {
  // 将materialID转化为productID
  console.log(row.id);
  let MP = MPpairList.value.find(node => node.materialId === row.id);
  if (MP)
    router.push({
      path: `/basicData/productConfig/product/detail_structure/${MP.productId}`
    });
  else {
    ElMessage({
      type: "error",
      message: "该产品未设计结构树!"
    });
  }
};
</script>
