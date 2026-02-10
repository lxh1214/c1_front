<template>
  <div>
    <el-dialog
      v-model="dialogVisible"
      title="外购物料信息"
      :width="'70%'"
      class="allocation-dialog"
      :close-on-click-modal="false"
    >
      <div>
        <el-tabs v-model="activeLevel" class="level-tabs">
          <el-tab-pane name="in">
            <el-table :data="totalEnergyData" border class="allocation-table">
              <el-table-column prop="name" label="项目" />
              <el-table-column prop="value" label="值" />
            </el-table>

            <!-- 新增的区块链相关按钮和验证结果 -->
            <!-- <div class="blockchain-actions" style="margin-top: 20px">
              <el-button type="info" icon="el-icon-link" @click="viewBlockchainInfo"> 跨链查看区块链存证信息 </el-button>
              <el-button type="success" icon="el-icon-check-circle" @click="verifyBlockchain" style="margin-left: 10px">
                验证
              </el-button>

              <div
                class="verification-result"
                style="
                  padding: 10px;
                  margin-top: 15px;
                  background-color: #f0f9eb;
                  border-left: 3px solid #52c41a;
                  border-radius: 4px;
                "
              >
                区块链验证结果：<span style="font-weight: bold">已通过验证</span>
              </div>
            </div> -->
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
import axios from "axios";
import { ElMessage } from "element-plus";
import { Material } from "@/api/interface";
import { referenceFlowUnitType } from "@/utils/serviceDict";

const dialogVisible = ref(false);
const isInputMode = ref(false);
const currentPCF = ref();
const baseUrl = import.meta.env.VITE_BASE_URL;
const loading = ref(false); // 加载状态
const materialDetail = ref<Partial<Material.ResMaterial>>(); // 新增材料详情数据
const receiveInfo = ref<any>(null); // 接收信息数据

/**
 * 当前选中的层次
 */
const activeLevel = ref("");

// 获取第一个可见的 tab
const getFirstVisibleTab = computed(() => {
  return "in"; // 默认显示tab
});

// 自制数据展示
const totalEnergyData = computed(() => {
  let result = [];
  result.push({ name: "材料id", value: currentPCF.value?.id });
  if (materialDetail.value) {
    result.push({ name: "材料名称", value: materialDetail.value.materialName });
    if (materialDetail.value.materialType === 1) {
      result.push({ name: "材料类型", value: "零件" });
    } else if (materialDetail.value.materialType === 2) {
      result.push({ name: "材料类型", value: "部件" });
    } else {
      result.push({ name: "材料类型", value: "原材料" });
    }
  }
  result.push({ name: "PCF值", value: currentPCF.value?.pcf + " kgCO₂eq" });

  // 添加 pcf_receive 表中的数据
  if (receiveInfo.value) {
    if (receiveInfo.value.accountingBasis) {
      result.push({ name: "核算依据", value: receiveInfo.value.accountingBasis });
    }
    if (receiveInfo.value.accountingMethod) {
      result.push({ name: "核算方法", value: receiveInfo.value.accountingMethod });
    }
    if (receiveInfo.value.batchNo) {
      result.push({ name: "批次号", value: receiveInfo.value.batchNo });
    }
    if (receiveInfo.value.referenceFlowValue !== null && receiveInfo.value.referenceFlowValue !== undefined) {
      const unit = getUnitLabel(receiveInfo.value.referenceFlowUnit);
      result.push({ name: "数量", value: `${receiveInfo.value.referenceFlowValue} ${unit}` });
    }
  }

  return result;
});

// 单位映射函数
const getUnitLabel = (unitCode: number | null | undefined) => {
  if (unitCode === null || unitCode === undefined) return "";
  const unit = referenceFlowUnitType.find(item => item.value === unitCode);
  return unit ? unit.label : "";
};

const fetchMaterialDetail = async (materialId: string | number) => {
  if (!materialId) {
    console.error("材料ID为空");
    return;
  }

  loading.value = true;
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    const response = await axios.post(`${baseUrl}/api/carbon/getMaterialById?materialId=${materialId}`, {
      userId: userId
    });
    if (response.data && response.data.code === 200) {
      materialDetail.value = response.data.data || {};
    } else {
      ElMessage.error(response.data?.msg || "获取材料详情失败");
      materialDetail.value = {};
    }
  } catch (error) {
    console.error("获取材料详情错误:", error);
    ElMessage.error("获取材料详情出错，请稍后重试");
    materialDetail.value = {};
  } finally {
    loading.value = false;
  }
};

// 获取接收信息
const fetchReceiveInfo = async (projectId: string | number, materialId: string | number) => {
  if (!projectId || !materialId) {
    console.warn("项目ID或物料ID为空！！");
    return;
  }
  try {
    const response = await axios.get(`${baseUrl}/api/carbon/getReceiveInfoByProjectAndMaterial`, {
      params: { projectId, materialId }
    });
    if (response.data && response.data.code === 200) {
      receiveInfo.value = response.data.data || null;
    } else {
      console.warn("未找到接收信息记录");
      receiveInfo.value = null;
    }
  } catch (error) {
    console.error("获取接收信息错误:", error);
    receiveInfo.value = null;
  }
};

// 打开对话框方法
const openDialog = async (PCF: any) => {
  currentPCF.value = PCF || {};
  receiveInfo.value = null;
  if (PCF && PCF.outmaterialId) {
    await fetchMaterialDetail(PCF.outmaterialId);
  }
  // 获取接收信息
  if (PCF && PCF.projectId && PCF.outmaterialId) {
    await fetchReceiveInfo(PCF.projectId, PCF.outmaterialId);
  }

  activeLevel.value = getFirstVisibleTab.value;
  dialogVisible.value = true;
};

// 新增：查看区块链存证信息
const viewBlockchainInfo = () => {
  // 这里可以添加跨链查看区块链信息的逻辑
  if (!currentPCF.value?.id) {
    ElMessage.warning("没有可用的材料ID用于查询区块链信息");
    return;
  }

  // 示例：打开一个新窗口查看区块链信息
  window.open(`/blockchain-info?materialId=${currentPCF.value.id}`, "_blank");
  // 或者调用内部组件显示区块链信息
  // ElMessage.info("正在获取区块链存证信息...");
};

// 新增：验证区块链信息
const verifyBlockchain = async () => {
  if (!currentPCF.value?.id) {
    ElMessage.warning("没有可用的材料ID用于验证");
    return;
  }

  loading.value = true;
  try {
    // 这里添加实际的区块链验证逻辑
    const response = await axios.post(`${baseUrl}/api/blockchain/verify`, {
      materialId: currentPCF.value.id
    });

    if (response.data && response.data.code === 200) {
      ElMessage.success("区块链验证成功");
      // 可以根据实际返回结果更新验证状态显示
    } else {
      ElMessage.error(response.data?.msg || "区块链验证失败");
    }
  } catch (error) {
    console.error("区块链验证错误:", error);
    ElMessage.error("区块链验证出错，请稍后重试");
  } finally {
    loading.value = false;
  }
};

defineExpose({
  openDialog,
  viewBlockchainInfo,
  verifyBlockchain
});
</script>

<style scoped>
.allocation-dialog :deep(.el-dialog) {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  display: flex;
  flex-direction: column;
  height: 320px !important;
  margin: 0 !important;
  transform: translate(-50%, -50%) !important;
}
.allocation-dialog :deep(.el-dialog__header) {
  flex-shrink: 0;
  padding: 12px 20px;
  border-bottom: 1px solid #dcdfe6;
}
.allocation-dialog :deep(.el-dialog__body) {
  flex: 1;
  max-height: calc(320px - 100px);
  padding: 15px;
  overflow: auto;
}
.allocation-dialog :deep(.el-dialog__footer) {
  flex-shrink: 0;
  padding: 12px 20px;
  border-top: 1px solid #dcdfe6;
}
.allocation-dialog :deep(.el-tabs) {
  display: flex;
  flex-direction: column;
}
.allocation-dialog :deep(.el-tabs__content) {
  flex: 1;
  overflow: auto;
}
.allocation-dialog :deep(.el-tab-pane) {
  padding: 5px 0;
}
.allocation-table {
  width: 100%;
}
.allocation-table :deep(.el-table__header) {
  background-color: #f5f7fa;
}
.allocation-table :deep(.el-table__row) {
  height: 10px;
}
.allocation-table :deep(.el-table td),
.allocation-table :deep(.el-table th) {
  padding: 4px 0;
}
.level-tabs {
  margin-bottom: 10px;
}
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
.blockchain-actions {
  margin-top: 10px;
}
.verification-result {
  padding: 8px;
  margin-top: 10px;
  color: #1f6d31;
  background-color: #f0f9eb;
  border-left: 3px solid #52c41a;
  border-radius: 4px;
}
</style>
