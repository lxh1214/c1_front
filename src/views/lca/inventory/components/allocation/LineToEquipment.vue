<template>
  <el-card class="step-card">
    <template #header>
      <div class="card-header">
        <span>产线层 - 设备层</span>
      </div>
    </template>
    <div class="step-content">
      <el-form label-width="140px">
        <el-form-item label="分配依据">
          <el-tag>{{ getLineMethodLabel(allocationParam.productionLineLayerMethod) }}</el-tag>
        </el-form-item>

        <template v-if="allocationParam.productionLineLayerMethod === 2">
          <el-form-item label="设备能耗占比">
            <div style="width: 100%; display: flex; align-items: center; gap: 10px">
              <el-slider :model-value="expertProportion" :format-tooltip="(val: number) => val + '%'" disabled style="flex: 1" />
              <span>{{ expertProportion.toFixed(0) }}% (专家建议值)</span>
            </div>
          </el-form-item>
        </template>
      </el-form>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  allocationParam: any;
}>();

const expertProportion = computed(() => {
  return (props.allocationParam.productionLineLayerProportion || 0) * 100;
});

const getLineMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "根据每个设备额定功率求比例", 2: "专家意见" };
  return map[val] || "未知";
};

defineExpose({
  getFormData: () => {
    return {
      productionLineLayerMethod: props.allocationParam.productionLineLayerMethod,
      productionLineLayerProportion: props.allocationParam.productionLineLayerProportion || 0
    };
  }
});
</script>

<style scoped>
.card-header {
  font-weight: bold;
}
</style>
