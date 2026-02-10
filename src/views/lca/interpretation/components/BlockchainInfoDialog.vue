<template>
  <el-dialog
    :model-value="modelValue"
    title="区块链存证详情"
    width="95%"
    top="5vh"
    class="custom-dialog-width"
    @update:model-value="updateVisible"
  >
    <div v-if="parsedDocData" class="blockchain-detail-content">
      <el-descriptions title="基本信息" :column="1" border class="custom-descriptions">
        <el-descriptions-item label="交易哈希">{{ info?.txId }}</el-descriptions-item>
        <el-descriptions-item label="数据哈希">{{ info?.docHash }}</el-descriptions-item>
        <el-descriptions-item label="项目名称">{{ parsedDocData.projectName }}</el-descriptions-item>
        <el-descriptions-item label="产品名称">{{ parsedDocData.productName }}</el-descriptions-item>
        <el-descriptions-item label="所属企业">{{ parsedDocData.owner }}</el-descriptions-item>
        <el-descriptions-item label="核算周期">{{ parsedDocData.projectStart }} 至 {{ parsedDocData.projectEnd }}</el-descriptions-item>
        <el-descriptions-item label="系统边界">{{ parsedDocData.systemBoundary }}</el-descriptions-item>
        <el-descriptions-item label="功能单位">{{ parsedDocData.functionalUnit }}</el-descriptions-item>
        <el-descriptions-item label="核算依据">{{ parsedDocData.accountingBasis }}</el-descriptions-item>
        <el-descriptions-item label="核算方法">{{ parsedDocData.accountingMethod }}</el-descriptions-item>
        <el-descriptions-item label="数据取舍原则">{{ parsedDocData.dataPrinciple }}</el-descriptions-item>
        <el-descriptions-item label="数据质量要求">{{ parsedDocData.dataQuality }}</el-descriptions-item>
        <el-descriptions-item label="碳足迹总量">
          <span style="font-weight: bold; color: #009688; font-size: 16px">{{ parsedDocData.aggregatedPCF }}</span>
          {{ parsedDocData.aggregatedPCFUnit }}
        </el-descriptions-item>
      </el-descriptions>

      <div style="margin-top: 20px">
        <h4 style="margin-bottom: 10px; border-left: 4px solid #409EFF; padding-left: 10px;">外购物料数据</h4>
        <el-table :data="parsedDocData.outMaterialData" border style="width: 100%" height="200">
          <el-table-column prop="materialName" label="物料名称" />
          <el-table-column prop="PCF" label="碳足迹 (kgCO2eq)" />
        </el-table>
      </div>

      <div style="margin-top: 20px">
        <h4 style="margin-bottom: 10px; border-left: 4px solid #409EFF; padding-left: 10px;">工序过程数据</h4>
        <!-- 判断数据结构是否符合 UnitProcessTable 要求 (检查第一项是否有 details 属性) -->
        <template v-if="isNewStructure(parsedDocData.processData)">
           <UnitProcessTable title="" :table-data="parsedDocData.processData" show-carbon-footprint />
        </template>
        <!-- 旧结构回退显示 -->
        <template v-else>
          <el-table :data="parsedDocData.processData" border style="width: 100%" height="250">
            <el-table-column prop="processName" label="工序名称" width="150" />
            <el-table-column label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === 'input' ? '' : 'success'">{{ row.type === 'input' ? '输入' : '输出' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="materialName" label="关联物料/产品" />
            <el-table-column label="碳排放/足迹">
               <template #default="{ row }">
                 {{ row.inputPCF !== undefined ? row.inputPCF : row.outputPCF }}
               </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180" />
          </el-table>
        </template>
      </div>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="closeDialog">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from "vue";
import UnitProcessTable from "@/components/UnitProcessTable/index.vue";

const props = defineProps<{
  modelValue: boolean;
  info: any;
}>();

const emit = defineEmits(["update:modelValue"]);

const parsedDocData = computed(() => {
  if (!props.info || !props.info.docData) return null;
  try {
    return typeof props.info.docData === "string" 
      ? JSON.parse(props.info.docData) 
      : props.info.docData;
  } catch (e) {
    console.error("解析存证数据失败", e);
    return null;
  }
});

const updateVisible = (val: boolean) => {
  emit("update:modelValue", val);
};

const closeDialog = () => {
  emit("update:modelValue", false);
};

const isNewStructure = (data: any[]) => {
  if (!Array.isArray(data) || data.length === 0) return true; // 空数组也默认走新样式或无所谓
  // 检查是否有 details 属性，这是 UnitProcessTable 需要的 TableRow 结构特征
  return Object.prototype.hasOwnProperty.call(data[0], "details");
};
</script>

<style scoped>
.custom-descriptions .el-descriptions__label {
  width: 150px !important;
  font-weight: 500;
}
.custom-descriptions .el-descriptions__content {
  word-break: break-all;
}

.blockchain-detail-content {
  max-height: 65vh;
  overflow-y: auto;
  padding-right: 10px;
}

:deep(.custom-descriptions .el-descriptions__content) {
  word-break: break-all;
  white-space: normal;
}

@media screen and (width <= 1400px) {
  .custom-dialog-width {
    --el-dialog-width: 60% !important;
  }
}

@media screen and (width <= 992px) {
  .custom-dialog-width {
    --el-dialog-width: 80% !important;
  }
}
</style>
