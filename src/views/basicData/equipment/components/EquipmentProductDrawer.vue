<template>
  <el-drawer v-model="drawerVisible" :title="`关联产品管理 - ${equipmentName}`" size="60%">
    <div class="table-box">
      <div class="header-button-ri">
        <el-button type="primary" :icon="CirclePlus" @click="openAddDialog">新增关联产品</el-button>
      </div>
      <el-table :data="tableData" border stripe style="width: 100%; margin-top: 20px">
        <el-table-column prop="productName" label="产品名称" />
        <el-table-column prop="productType" label="产品类型" :formatter="formatProductType" />
        <el-table-column label="工作/空闲时间" min-width="140">
          <template #default="scope">
            <span v-if="scope.row.ifTime === 1"> 工作: {{ scope.row.workingTime }} / 空闲: {{ scope.row.idleTime }} </span>
            <span v-else>未设置</span>
          </template>
        </el-table-column>
        <el-table-column label="特征工艺" min-width="100">
          <template #default="scope">
            <span v-if="scope.row.ifFeature === 1"> 数量: {{ scope.row.featureProcessData }} </span>
            <span v-else>未设置</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button type="primary" link :icon="Edit" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑 弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="50%">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="选择产品" v-if="isAdd">
          <el-select v-model="formData.productId" placeholder="请选择产品" style="width: 100%">
            <el-option v-for="item in availableProducts" :key="item.id" :label="item.productName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="产品名称" v-else>
          <el-input v-model="formData.productName" disabled />
        </el-form-item>

        <el-form-item label="设置时间">
          <el-switch v-model="formData.ifTime" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <template v-if="formData.ifTime === 1">
          <el-form-item label="工作时长">
            <el-input-number v-model="formData.workingTime" :min="0" :precision="6" :step="0.1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="空闲时长">
            <el-input-number v-model="formData.idleTime" :min="0" :precision="6" :step="0.1" style="width: 100%" />
          </el-form-item>
        </template>

        <el-form-item label="设置特征工艺">
          <el-switch v-model="formData.ifFeature" :active-value="1" :inactive-value="0" />
        </el-form-item>
        <template v-if="formData.ifFeature === 1">
          <el-form-item label="特征工艺数量">
            <el-input-number v-model="formData.featureProcessData" :min="0" :step="1" style="width: 100%" />
          </el-form-item>
        </template>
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
  getEquipmentProductsApi,
  getAvailableProductsForEquipmentApi,
  addEquipmentProductApi,
  updateEquipmentProductApi,
  deleteEquipmentProductApi
} from "@/api/modules/equipment";
import { CirclePlus, Delete, Edit } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";

const drawerVisible = ref(false);
const dialogVisible = ref(false);
const dialogTitle = ref("");
const isAdd = ref(true);
const equipmentId = ref(0);
const equipmentName = ref("");
const tableData = ref<any[]>([]);
const availableProducts = ref<any[]>([]);

const formData = reactive({
  id: 0,
  productId: undefined as number | undefined,
  productName: "",
  ifTime: 0,
  ifFeature: 0,
  workingTime: 0,
  idleTime: 0,
  featureProcessData: 0
});

interface DrawerProps {
  equipmentId: number;
  equipmentName: string;
}

const acceptParams = (params: DrawerProps) => {
  equipmentId.value = params.equipmentId;
  equipmentName.value = params.equipmentName;
  drawerVisible.value = true;
  getBoundProducts();
};

const getBoundProducts = async () => {
  try {
    const res = await getEquipmentProductsApi({ equipmentId: equipmentId.value });
    tableData.value = res.data;
  } catch (error) {
    console.error(error);
  }
};

const formatProductType = (row: any) => {
  return row.productType === 1 ? "装配产品" : "原子产品";
};

const openAddDialog = async () => {
  isAdd.value = true;
  dialogTitle.value = "新增关联产品";
  resetForm();

  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  const res = await getAvailableProductsForEquipmentApi({ userId, equipmentId: equipmentId.value });
  availableProducts.value = res.data;

  dialogVisible.value = true;
};

const openEditDialog = (row: any) => {
  isAdd.value = false;
  dialogTitle.value = "编辑关联产品";
  formData.id = row.id;
  formData.productId = row.productId;
  formData.productName = row.productName;
  formData.ifTime = row.ifTime;
  formData.ifFeature = row.ifFeature;
  formData.workingTime = row.workingTime;
  formData.idleTime = row.idleTime;
  formData.featureProcessData = row.featureProcessData;
  dialogVisible.value = true;
};

const resetForm = () => {
  formData.id = 0;
  formData.productId = undefined;
  formData.productName = "";
  formData.ifTime = 0;
  formData.ifFeature = 0;
  formData.workingTime = 0;
  formData.idleTime = 0;
  formData.featureProcessData = 0;
};

const handleSubmit = async () => {
  if (isAdd.value && !formData.productId) {
    ElMessage.warning("请选择产品");
    return;
  }
  if (formData.ifTime === 0 && formData.ifFeature === 0) {
    ElMessage.warning("请至少设置一种录入内容（时间或特征工艺）");
    return;
  }

  if (formData.ifTime === 1) {
    if (formData.workingTime <= 0) {
      ElMessage.warning("工作时长必须大于0");
      return;
    }
    if (formData.idleTime < 0) {
      ElMessage.warning("空闲时长不能为负数");
      return;
    }
  }

  if (formData.ifFeature === 1) {
    if (formData.featureProcessData <= 0) {
      ElMessage.warning("特征工艺数量必须大于0");
      return;
    }
  }

  try {
    const params = {
      equipmentId: equipmentId.value,
      productId: formData.productId,
      ifTime: formData.ifTime,
      ifFeature: formData.ifFeature,
      workingTime: formData.workingTime,
      idleTime: formData.idleTime,
      featureProcessData: formData.featureProcessData
    };

    if (isAdd.value) {
      await addEquipmentProductApi(params);
      ElMessage.success("添加成功");
    } else {
      await updateEquipmentProductApi({ ...params, id: formData.id });
      ElMessage.success("更新成功");
    }
    dialogVisible.value = false;
    getBoundProducts();
  } catch (error) {
    console.error(error);
  }
};

const handleDelete = async (row: any) => {
  ElMessageBox.confirm(`确认解除与产品 "${row.productName}" 的关联?`, "提示", {
    type: "warning"
  }).then(async () => {
    await deleteEquipmentProductApi({ id: row.id });
    ElMessage.success("删除成功");
    getBoundProducts();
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
