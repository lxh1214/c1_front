<template>
  <el-card class="step-card">
    <template #header>
      <div class="card-header">
        <span>组织层 - 直接生产</span>
      </div>
    </template>
    <div class="step-content">
      <el-form label-width="140px">
        <el-form-item label="组织层总能耗">
          <el-input
            placeholder="请输入组织层总能耗"
            v-model="formData.organizationConsumption"
            type="number"
            @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
          >
          </el-input>
        </el-form-item>

        <el-form-item label="分配依据">
          <el-tag>{{ getOrgMethodLabel(allocationParam.organizationLayerMethod) }}</el-tag>
        </el-form-item>

        <template v-if="allocationParam.organizationLayerMethod === 1">
          <el-form-item label="直接生产能耗">
            <el-input
              placeholder="请输入直接生产能耗"
              v-model="formData.directEnergy"
              type="number"
              @wheel="(e: Event) => (e.target as HTMLInputElement).blur()"
            >
              <!-- <template #append>kWh</template> -->
            </el-input>
          </el-form-item>
        </template>
        <template v-else-if="allocationParam.organizationLayerMethod === 2">
          <el-form-item label="直接能耗占比">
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
import { ref, computed } from "vue";

const props = defineProps<{
  allocationParam: any;
}>();

const formData = ref({
  organizationConsumption: "",
  directProportion: 0,
  directEnergy: ""
});

const expertProportion = computed(() => {
  return (props.allocationParam.organizationLayerProportion || 0) * 100;
});

const getOrgMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "具体消耗", 2: "专家意见" };
  return map[val] || "未知";
};

defineExpose({
  getFormData: () => {
    const total = Number(formData.value.organizationConsumption);
    let direct = Number(formData.value.directEnergy);
    return {
      organizationConsumption: total,
      ifValue: props.allocationParam.organizationLayerMethod === 1? 1 : 0,
      directPercent: props.allocationParam.organizationLayerProportion,
      directConsumption: direct
    };
  }
});
</script>

<style scoped>
.card-header {
  font-weight: bold;
}
</style>
