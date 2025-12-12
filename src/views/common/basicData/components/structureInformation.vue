<template>
  <div>
    <el-dialog v-model="dialogVisible" title="物料信息" :width="'70%'" class="allocation-dialog" :close-on-click-modal="false">
      <div>
        <el-tabs v-model="activeLevel" class="level-tabs">
          <el-tab-pane name="in">
            <el-table :data="totalEnergyData" border class="allocation-table">
              <el-table-column prop="name" />
              <el-table-column prop="value" />
            </el-table>
            <!-- <el-empty v-else description="暂无数据" /> -->
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 底部按钮区域 -->
      <template #footer>
        <span class="dialog-footer">
          <template v-if="!isInputMode">
            <el-button @click="dialogVisible = false" type="primary">确认</el-button>
          </template>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed } from "vue";
import { ElMessage } from "element-plus";
import axios from "axios";
import { IOUnitType } from "@/utils/serviceDict";

const material = ref();
const dialogVisible = ref(false);
const isInputMode = ref(false);
const meterialId = ref();
const informType = ref();
const quantityValue = ref<number | undefined>();
const quantityUnit = ref<number | undefined>();
const baseUrl = import.meta.env.VITE_BASE_URL;

/**
 * 当前选中的层次
 */
const activeLevel = ref("");

// 获取第一个可见的 tab
const getFirstVisibleTab = computed(() => {
  return "in"; // 默认显示tab
});

// 获取单位名称
const getUnitName = (unitId?: number): string => {
  if (!unitId) return "";
  const unit = IOUnitType.find(item => item.value === unitId);
  return unit?.label || "";
};

// 自制数据展示
const totalEnergyData = computed(() => {
  if (!material.value) return [];
  let result = [];
  if (informType.value === 2) {
    result.push({ name: "id", value: material.value.productId });
    result.push({ name: "产品名称", value: material.value.productName });
    result.push({ name: "产品描述", value: material.value.description });
    result.push({ name: "创建时间", value: material.value.createTime });
  } else {
    result.push({ name: "id", value: material.value.id });
    result.push({ name: "材料名称", value: material.value.materialName });
    if (material.value.materialType === 1) {
      result.push({ name: "材料类型", value: "零件" });
    } else if (material.value.materialType === 2) {
      result.push({ name: "材料类型", value: "部件" });
    } else {
      result.push({ name: "材料类型", value: "原材料" });
    }
    if (material.value.sourceType === 1) {
      result.push({ name: "材料来源", value: "自制" });
    } else {
      result.push({ name: "材料来源", value: "外购" });
    }
    // 添加数量和单位信息（即使值为 null 也显示，显示为 "—"）
    if (quantityValue.value !== undefined) {
      result.push({
        name: "用量",
        value: quantityValue.value !== null ? String(quantityValue.value) : "—"
      });
    }
    if (quantityUnit.value !== undefined) {
      const unitName = quantityUnit.value !== null ? getUnitName(quantityUnit.value) : "";
      result.push({
        name: "单位",
        value: unitName || (quantityUnit.value !== null ? String(quantityUnit.value) : "—")
      });
    }
    result.push({ name: "创建时间", value: material.value.createTime });
  }
  return result;
});

// 打开对话框方法
const openDialog = async (materialId: string, nodeType: number, qtyValue?: number, qtyUnit?: number) => {
  meterialId.value = materialId;
  informType.value = nodeType;
  quantityValue.value = qtyValue;
  quantityUnit.value = qtyUnit;
  activeLevel.value = getFirstVisibleTab.value;
  if (informType.value === 1) await initFormData(materialId);
  else await initProductData(materialId);
  dialogVisible.value = true;
};

// 暴露方法给父组件
defineExpose({
  openDialog
});

const initFormData = async (materialId: string) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    //数据库
    const response = await axios.post(baseUrl + "/api/carbon/getMaterialById?materialId=" + materialId, {
      userId: userId
    });
    console.log("响应数据_读取材料信息:", response.data);
    if (response.data && response.data.code === 200) {
      material.value = response.data.data;
      console.log("材料信息:", material.value);
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取材料信息失败";
      console.error("获取材料信息错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取材料信息出错:", error);
    ElMessage.error("获取材料信息失败，可能是因为参数错误或网络问题");
  }
};

const initProductData = async (productId: string) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    //数据库
    const response = await axios.post(baseUrl + "/api/carbon/getProductById?productId=" + productId, {
      userId: userId
    });
    console.log("响应数据_读取产品信息:", response.data);
    if (response.data && response.data.code === 200) {
      material.value = response.data.data;
      console.log("产品信息:", material.value);
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取产品信息失败";
      console.error("获取产品信息错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取产品信息出错:", error);
    ElMessage.error("获取产品信息失败，可能是因为参数错误或网络问题");
  }
};
</script>

<style scoped>
.allocation-dialog :deep(.el-dialog) {
  position: relative !important;
  top: 10vh !important;
  display: flex;
  flex-direction: column;
  height: 600px !important;
}

/* 录入模式时调整位置 */
.allocation-dialog :deep(.el-dialog)[aria-label="分配数据管理"] {
  top: 5vh !important;
}
.allocation-dialog :deep(.el-dialog__header) {
  padding: 15px 20px;
  margin: 0;
  border-bottom: 1px solid #dcdfe6;
}
.allocation-dialog :deep(.el-dialog__footer) {
  padding: 15px 20px;
  border-top: 1px solid #dcdfe6;
}
.allocation-dialog :deep(.el-tabs) {
  display: flex;
  flex-direction: column;
}
.allocation-dialog :deep(.el-tabs__content) {
  flex: 1;
}
.allocation-dialog :deep(.el-tab-pane) {
  padding: 20px 0;
}
.allocation-table {
  width: 100%;
}
.level-tabs {
  margin-bottom: 20px;
}
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.info-bar {
  display: flex;
  justify-content: space-around;
  padding: 10px 0;
  margin: 20px 0;
  background-color: #f5f7fa;
  border-radius: 4px;
}
.info-item {
  font-size: 14px;
}
.info-item strong {
  margin-right: 8px;
  font-weight: bold;
  color: #333333;
}

/* 总用量表格样式优化 */
.allocation-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}
.allocation-table :deep(.el-table__row) {
  height: 50px;
}
</style>
