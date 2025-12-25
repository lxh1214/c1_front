<template>
  <el-card class="step-card">
    <template #header>
      <div class="card-header">
        <span>产线层 - 设备层</span>
      </div>
    </template>
    <div class="step-content">
      <el-form label-width="140px">
        <el-form-item v-if="allocationParam.startLayer === 3" label="产线总消耗">
          <el-input-number v-model="productionLineConsumption" :min="0" :precision="2" controls-position="right" />
          <!-- <span style="margin-left: 10px">kWh</span> -->
        </el-form-item>

        <el-form-item label="分配依据">
          <el-tag>{{ getLineMethodLabel(allocationParam.productionLineLayerMethod) }}</el-tag>
        </el-form-item>

        <template v-if="allocationParam.productionLineLayerMethod === 2">
          <el-form-item label="设备能耗占比">
            <div style=" display: flex; gap: 10px; align-items: center;width: 100%">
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
import { computed, ref } from "vue";

const props = defineProps<{
  allocationParam: any;
}>();

const productionLineConsumption = ref(0);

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
      // productionLineLayerMethod: props.allocationParam.productionLineLayerMethod,
      // productionLineLayerProportion: props.allocationParam.productionLineLayerProportion || 0,
      productionLineConsumption: productionLineConsumption.value,
      workRatePercent: 0.7 // 默认值
    };
  }
});
</script>

<style scoped>
.card-header {
  font-weight: bold;
}
</style>
