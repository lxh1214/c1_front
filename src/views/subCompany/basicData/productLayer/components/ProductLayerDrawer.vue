<template>
  <el-drawer v-model="drawerVisible" :title="`编辑产线产品 - ${layerName}`" size="50%">
    <div class="table-box">
      <div class="header-button-ri">
        <el-button type="primary" :icon="CirclePlus" @click="openAddDialog">添加产品</el-button>
      </div>
      <el-table :data="tableData" border stripe style="width: 100%; margin-top: 20px">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="productId" label="产品编号" />
        <el-table-column prop="productName" label="产品名称" />
        <el-table-column prop="productType" label="产品类型" :formatter="formatProductType" />
        <el-table-column prop="description" label="描述" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="danger" link :icon="Delete" @click="removeProduct(scope.row)">移除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 添加产品弹窗 -->
    <el-dialog v-model="dialogVisible" title="添加产品到产线" width="50%">
      <el-table :data="availableProducts" border stripe style="width: 100%" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="productId" label="产品编号" />
        <el-table-column prop="productName" label="产品名称" />
        <el-table-column prop="productType" label="产品类型" :formatter="formatProductType" />
      </el-table>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmAdd">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { ProductLayer } from "@/api/interface";
import {
  getLayerProductsApi,
  removeProductFromLayerApi,
  getAvailableProductsForLayerApi,
  addProductToLayerApi
} from "@/api/modules/productLayer";
import { CirclePlus, Delete } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";

const drawerVisible = ref(false);
const dialogVisible = ref(false);
const layerId = ref(0);
const layerName = ref("");
const tableData = ref<ProductLayer.ResProduct[]>([]);
const availableProducts = ref<ProductLayer.ResProduct[]>([]);
const selectedProducts = ref<ProductLayer.ResProduct[]>([]);

interface DrawerProps {
  layerId: number;
  layerName: string;
}

const acceptParams = (params: DrawerProps) => {
  layerId.value = params.layerId;
  layerName.value = params.layerName;
  drawerVisible.value = true;
  getBoundProducts();
};

const getBoundProducts = async () => {
  try {
    const res = await getLayerProductsApi({ layerId: layerId.value });
    tableData.value = res.data;
  } catch (error) {
    console.error(error);
  }
};

const removeProduct = async (row: ProductLayer.ResProduct) => {
  ElMessageBox.confirm(`确认将产品 "${row.productName}" 从该产线移除?`, "提示", {
    type: "warning"
  }).then(async () => {
    await removeProductFromLayerApi({ layerId: layerId.value, productId: row.id });
    ElMessage.success("移除成功");
    getBoundProducts();
  });
};

const openAddDialog = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  const res = await getAvailableProductsForLayerApi({ userId, layerId: layerId.value });
  availableProducts.value = res.data;
  dialogVisible.value = true;
};

const handleSelectionChange = (val: ProductLayer.ResProduct[]) => {
  selectedProducts.value = val;
};

const formatProductType = (row: ProductLayer.ResProduct) => {
  return row.productType === 1 ? "装配产品" : "原子产品";
};

const confirmAdd = async () => {
  if (selectedProducts.value.length === 0) {
    ElMessage.warning("请选择要添加的产品");
    return;
  }
  try {
    // 串行添加
    for (const product of selectedProducts.value) {
      await addProductToLayerApi({ layerId: layerId.value, productId: product.id });
    }
    ElMessage.success("添加成功");
    dialogVisible.value = false;
    getBoundProducts();
  } catch (error) {
    console.error(error);
    ElMessage.error("部分或全部添加失败");
  }
};

defineExpose({
  acceptParams
});
</script>

<style scoped>
.header-button-ri {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 10px;
}
</style>
