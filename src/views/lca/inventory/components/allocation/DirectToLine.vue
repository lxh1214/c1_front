<template>
  <el-card class="step-card">
    <template #header>
      <div class="card-header">
        <span>直接生产 - 产线层</span>
      </div>
    </template>
    <div class="step-content">
      <el-form label-width="140px">
        <el-form-item label="分配依据">
          <el-tag>{{ getDirectMethodLabel(allocationParam.directLayerMethod) }}</el-tag>
        </el-form-item>

        <template v-if="allocationParam.directLayerMethod === 1">
          <el-form-item label="产品产量占比">
            <el-input-number v-model="formData.directProportion" :min="0" :max="100" />
            <span style="margin-left: 10px">%</span>
          </el-form-item>
        </template>
        <template v-else-if="allocationParam.directLayerMethod === 2">
          <el-form-item label="产线复杂度占比">
            <el-input-number v-model="formData.directProportion" :min="0" :max="100" />
            <span style="margin-left: 10px">%</span>
          </el-form-item>
        </template>
        <template v-else-if="allocationParam.directLayerMethod === 3">
          <el-form-item label="专家意见">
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
import { ref, computed } from "vue";

const props = defineProps<{
  allocationParam: any;
}>();

const formData = ref({
  directProportion: 0
});

const expertProportion = computed(() => {
  return (props.allocationParam.directLayerProportion || 0) * 100;
});

const getDirectMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "产品产量占比", 2: "产线复杂度占比", 3: "专家意见" };
  return map[val] || "未知";
};

defineExpose({
  getFormData: () => {
    let proportion = 0;

    if (props.allocationParam.directLayerMethod === 1 || props.allocationParam.directLayerMethod === 2) {
      proportion = formData.value.directProportion / 100;
    } else if (props.allocationParam.directLayerMethod === 3) {
      proportion = props.allocationParam.directLayerProportion || 0;
    }
    return {
      directLayerMethod: props.allocationParam.directLayerMethod,
      directLayerProportion: proportion
    };
  }
});
</script>

<style scoped>

.card-header {
  font-weight: bold;
}
</style>
