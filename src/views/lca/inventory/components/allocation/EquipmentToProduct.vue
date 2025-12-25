<template>
  <el-card class="step-card">
    <template #header>
      <div class="card-header">
        <span>设备层 - 产品层</span>
      </div>
    </template>
    <div class="step-content">
      <!-- 设备列表展示 -->
      <div v-if="projectEquipments && projectEquipments.length > 0" style="margin-bottom: 20px">
        <div style="font-weight: bold; margin-bottom: 10px">项目设备列表:</div>
        <el-table :data="equipmentList" border style="width: 100%">
          <el-table-column prop="equipmentName" label="设备名称" />
          <el-table-column prop="equipmentId" label="设备ID" width="100" />
          <el-table-column prop="ratedPower" label="额定功率" width="120" />

          <!-- 分配依据选择 -->
          <el-table-column label="分配依据" width="300">
            <template #default="scope">
              <el-radio-group v-model="scope.row.allocationMethod">
                <el-radio :value="1">工作时长</el-radio>
                <el-radio :value="2" :disabled="!scope.row.hasFeatureProcess">特征工艺</el-radio>
              </el-radio-group>
            </template>
          </el-table-column>

          <!-- 能耗输入 (仅当 startLayer == 4 时显示) -->
          <el-table-column v-if="isStartLayer4" label="分得能耗" width="180">
            <template #default="scope">
              <el-input-number
                v-model="scope.row.allocatedEnergy"
                :min="0"
                :precision="2"
                controls-position="right"
                style="width: 100%"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>

      <el-form label-width="140px" style="margin-top: 20px">
        <el-form-item label="分配依据">
          <el-tag>{{ getEquipMethodLabel(allocationParam.equipmentLayerMethod) }}</el-tag>
        </el-form-item>

        <template v-if="allocationParam.equipmentLayerMethod === 2">
          <el-form-item label="产品能耗占比">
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
import { computed, ref, watch, onMounted } from "vue";
import { getEquipmentProductRelationsApi } from "@/api/modules/equipment";

const props = defineProps<{
  allocationParam: any;
  projectEquipments?: any[];
  productId?: number;
}>();

const equipmentList = ref<any[]>([]);
const relations = ref<any[]>([]);

const isStartLayer4 = computed(() => {
  return props.allocationParam.startLayer === 4;
});

const expertProportion = computed(() => {
  return (props.allocationParam.equipmentLayerProportion || 0) * 100;
});

const getEquipMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "根据特征工艺/运行时长占比", 2: "专家意见" };
  return map[val] || "未知";
};

// Fetch relations
const fetchRelations = async () => {
  if (!props.productId) return;
  try {
    const res = await getEquipmentProductRelationsApi({ productId: props.productId });
    if (Number(res.code) === 200) {
      relations.value = res.data;
      initEquipmentList();
    }
  } catch (error) {
    console.error("获取设备关联信息失败", error);
  }
};

const initEquipmentList = () => {
  if (!props.projectEquipments) return;

  equipmentList.value = props.projectEquipments.map(item => {
    // Find relation
    const relation = relations.value.find(r => r.equipmentId === item.equipmentId);
    const hasFeatureProcess = relation ? relation.ifFeature === 1 : false;

    return {
      ...item,
      allocationMethod: 1, // Default to Working Hours
      hasFeatureProcess: hasFeatureProcess,
      allocatedEnergy: 0 // Default
    };
  });
};

watch(
  () => props.projectEquipments,
  () => {
    initEquipmentList();
  },
  { deep: true }
);

watch(
  () => props.productId,
  () => {
    fetchRelations();
  }
);

onMounted(() => {
  fetchRelations();
  initEquipmentList();
});

defineExpose({
  getFormData: () => {
    const equipmentConsumption = equipmentList.value.map(item => ({
      equipmentId: String(item.equipmentId),
      consumption: item.allocatedEnergy || 0
    }));

    const allocationMethod = equipmentList.value.map(item => ({
      equipmentId: String(item.equipmentId),
      ifTime: item.allocationMethod
    }));

    return {
      equipmentConsumption,
      allocationMethod
    };
  }
});
</script>

<style scoped>
.card-header {
  font-weight: bold;
}
</style>
