<template>
  <el-drawer v-model="drawerVisible" :title="`绑定产线设备管理 - ${layerName}`" size="60%">
    <div class="table-box">
      <div class="header-button-ri">
        <el-button type="primary" :icon="CirclePlus" @click="openAddDialog">绑定新设备</el-button>
      </div>
      <el-table :data="tableData" border stripe style="width: 100%; margin-top: 20px">
        <el-table-column prop="equipmentCode" label="设备编号" />
        <el-table-column prop="equipmentName" label="设备名称" />
        <el-table-column prop="createTime" label="绑定时间">
          <template #default="scope">
            {{ scope.row.createTime ? scope.row.createTime.replace('T', ' ').substring(0, 19) : '' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="danger" link :icon="Delete" @click="handleDelete(scope.row)">解绑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 绑定设备弹窗 -->
    <el-dialog v-model="dialogVisible" title="绑定新设备" width="50%">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="选择设备">
          <el-select v-model="formData.equipmentId" placeholder="请选择设备" style="width: 100%" filterable>
            <el-option
              v-for="item in availableEquipments"
              :key="item.id"
              :label="`${item.equipmentName} (${item.equipmentId})`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import {
  getProductLayerEquipmentsApi,
  getAvailableEquipmentsForProductLayerApi,
  addProductLayerEquipmentApi,
  deleteProductLayerEquipmentApi
} from "@/api/modules/productLayer.ts";
import { CirclePlus, Delete } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";

const drawerVisible = ref(false);
const dialogVisible = ref(false);
const layerId = ref(0);
const layerName = ref("");
const tableData = ref<any[]>([]);
const availableEquipments = ref<any[]>([]);

const formData = reactive({
  equipmentId: undefined as number | undefined
});

interface DrawerProps {
  layerId: number;
  layerName: string;
}

const acceptParams = (params: DrawerProps) => {
  layerId.value = params.layerId;
  layerName.value = params.layerName;
  drawerVisible.value = true;
  getBoundEquipments();
};

const getBoundEquipments = async () => {
  try {
    const res = await getProductLayerEquipmentsApi({ productLayerId: layerId.value });
    tableData.value = res.data;
  } catch (error) {
    console.error(error);
  }
};

const openAddDialog = async () => {
  formData.equipmentId = undefined;
  
  try {
      const res = await getAvailableEquipmentsForProductLayerApi({ 
          productLayerId: layerId.value 
      });
      availableEquipments.value = res.data;
      dialogVisible.value = true;
  } catch(e) {
      console.error(e)
  }
};

const handleSubmit = async () => {
  if (!formData.equipmentId) {
    ElMessage.warning("请选择设备");
    return;
  }
  try {
    await addProductLayerEquipmentApi({
      productLayerId: layerId.value,
      equipmentId: formData.equipmentId
    });
    ElMessage.success("绑定成功");
    dialogVisible.value = false;
    getBoundEquipments();
  } catch (error) {
    console.error(error);
  }
};

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要解绑产线设备 "${row.equipmentName}" 吗?`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  }).then(async () => {
    try {
      await deleteProductLayerEquipmentApi({ id: row.id }); // 传入关系ID
      ElMessage.success("解绑成功");
      getBoundEquipments();
    } catch (error: any) {
      console.error(error);
    }
  });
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
