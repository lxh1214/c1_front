<template>
  <div class="table-box">
    <ProTable
      ref="proTable"
      title="产线列表"
      :columns="columns"
      :request-api="getTableList"
      :init-param="initParam"
      :data-callback="dataCallback"
    >
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openAddLayerDialog">新增产线</el-button>
      </template>

      <!-- 操作列 -->
      <template #operation="scope">
        <el-button type="primary" link :icon="Edit" @click="openProductDrawer(scope.row)">编辑产线生产产品</el-button>
        <el-button type="primary" link :icon="Connection" @click="openLayerEquipmentDrawer(scope.row)">关联产线设备</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteLayer(scope.row)">删除产线</el-button>
      </template>
    </ProTable>

    <ProductLayerDrawer ref="drawerRef" />
    <ProductLayerEquipmentDrawer ref="equipmentDrawerRef" />

    <!-- 新增产线弹窗 -->
    <el-dialog v-model="addLayerDialogVisible" title="新增产线" width="30%">
      <el-form :model="addLayerForm" label-width="80px">
        <el-form-item label="产线名称">
          <el-input v-model="addLayerForm.productLayerName" placeholder="请输入产线名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="addLayerForm.description" type="textarea" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="addLayerDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAddLayer">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="tsx" name="productLayerIndex">
import { ref, reactive } from "vue";
import { ProductLayer } from "@/api/interface";
import { getProductLayersApi, deleteProductLayerApi, addProductLayerApi } from "@/api/modules/productLayer";
import ProTable from "@/components/ProTable/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { Delete, Edit, CirclePlus, Connection } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ProductLayerDrawer from "./components/ProductLayerDrawer.vue";
import ProductLayerEquipmentDrawer from "./components/ProductLayerEquipmentDrawer.vue";

const proTable = ref<ProTableInstance>();
const drawerRef = ref<InstanceType<typeof ProductLayerDrawer> | null>(null);
const equipmentDrawerRef = ref<InstanceType<typeof ProductLayerEquipmentDrawer> | null>(null);

const addLayerDialogVisible = ref(false);
const addLayerForm = reactive({
  productLayerName: "",
  description: ""
});

const initParam = reactive({
  userId: Number(JSON.parse(localStorage.getItem("userInfo") || "{}").id) || 0
});

const getTableList = (params: any) => {
  return getProductLayersApi(params);
};

const dataCallback = (data: any) => {
  return {
    list: data,
    total: data.length,
    pageNum: 1,
    pageSize: 100 // 暂时不分页
  };
};

const columns: ColumnProps<ProductLayer.ResProductLayer>[] = [
  { prop: "id", label: "产线编号", width: 100 },
  { prop: "productLayerName", label: "产线名称" },
  { prop: "description", label: "描述" },
  { prop: "operation", label: "操作", fixed: "right", width: 300 }
];

const openAddLayerDialog = () => {
  addLayerForm.productLayerName = "";
  addLayerForm.description = "";
  addLayerDialogVisible.value = true;
};

const confirmAddLayer = async () => {
  if (!addLayerForm.productLayerName) {
    ElMessage.warning("请输入产线名称");
    return;
  }
  try {
    await addProductLayerApi({
      userId: initParam.userId,
      productLayerName: addLayerForm.productLayerName,
      description: addLayerForm.description
    });
    ElMessage.success("添加成功");
    addLayerDialogVisible.value = false;
    proTable.value?.getTableList();
  } catch (error) {
    console.error(error);
  }
};

const deleteLayer = async (row: ProductLayer.ResProductLayer) => {
  ElMessageBox.confirm(`是否确认删除产线 "${row.productLayerName}"?`, "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      await deleteProductLayerApi({ id: row.id });
      ElMessage.success("删除成功");
      proTable.value?.getTableList();
    } catch (error) {
      console.error(error);
    }
  });
};

const openProductDrawer = (row: ProductLayer.ResProductLayer) => {
  drawerRef.value?.acceptParams({
    layerId: row.id,
    layerName: row.productLayerName
  });
};

const openLayerEquipmentDrawer = (row: ProductLayer.ResProductLayer) => {
  equipmentDrawerRef.value?.acceptParams({
    layerId: row.id,
    layerName: row.productLayerName
  });
};
</script>
