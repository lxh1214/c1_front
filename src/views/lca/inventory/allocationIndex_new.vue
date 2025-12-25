<template>
  <div class="allocation-container">
    <div style="padding: 20px; margin-bottom: 20px; background: #ffffff">
      <el-page-header @back="goBack" :content="pageTitle">
        <template #extra>
          <el-button type="primary" @click="handleSaveAll">保存配置</el-button>
        </template>
      </el-page-header>
    </div>

    <div class="tables-wrapper">
      <!-- 产线选择 -->
      <div
        class="layer-select-section"
        style="padding: 0 12px; padding: 20px; margin-bottom: 20px; background-color: #ffffff; border-radius: 4px"
      >
        <div style="display: flex; align-items: center">
          <span style="margin-right: 10px; font-weight: bold">产线选择:</span>
          <el-select v-model="selectedLayerId" placeholder="请选择产线" style="width: 300px; margin-right: 10px">
            <el-option v-for="item in productionLayers" :key="item.id" :label="item.productLayerName" :value="item.id" />
          </el-select>
          <el-button type="primary" @click="handleLayerConfirm">确定</el-button>
        </div>

        <!-- 产品列表 -->
        <div v-if="layerProducts.length > 0" style="margin-top: 20px">
          <el-table :data="layerProducts" border style="width: 100%">
            <el-table-column prop="productName" label="产品名称" align="center" />
            <el-table-column prop="productType" label="产品类型" align="center">
              <template #default="{ row }">
                {{ row.productType === 1 ? "主产品" : "共生产品" }}
              </template>
            </el-table-column>
            <el-table-column label="订单量" align="center">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.output"
                  :min="0"
                  :precision="0"
                  :step="1"
                  placeholder="请输入订单量"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 分配方案选择 -->
      <div
        class="allocation-select-section"
        style="padding: 0 12px; padding: 20px; margin-bottom: 20px; background-color: #ffffff; border-radius: 4px"
      >
        <div style="display: flex; align-items: center; margin-bottom: 20px">
          <span style="margin-right: 10px; font-weight: bold">分配方法选择:</span>
          <el-select
            v-model="tempSelectedAllocationParamId"
            placeholder="请选择分配方案"
            style="width: 300px; margin-right: 10px"
          >
            <el-option v-for="item in allocationParams" :key="item.id" :label="item.solutionName" :value="item.id" />
          </el-select>
          <el-button type="primary" @click="handleAllocationParamChange">确定</el-button>
        </div>

        <!-- 分配方案详情展示 -->
        <el-descriptions v-if="currentAllocationParam" title="方案详情" border :column="2">
          <el-descriptions-item label="方案名称">{{ currentAllocationParam.solutionName }}</el-descriptions-item>
          <el-descriptions-item label="起始层级">{{
            getStartLayerLabel(currentAllocationParam.startLayer)
          }}</el-descriptions-item>

          <el-descriptions-item label="组织层分配依据">{{
            getOrgMethodLabel(currentAllocationParam.organizationLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="直接能耗占比">{{
            currentAllocationParam.organizationLayerMethod === 2 ? currentAllocationParam.organizationLayerProportion : "-"
          }}</el-descriptions-item>

          <el-descriptions-item label="直接生产层分配依据">{{
            getDirectMethodLabel(currentAllocationParam.directLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="目标产线消耗占比">{{ currentAllocationParam.directLayerProportion }}</el-descriptions-item>

          <el-descriptions-item label="产线层分配依据">{{
            getLineMethodLabel(currentAllocationParam.productionLineLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="设备消耗占比">{{
            currentAllocationParam.productionLineLayerMethod === 2 ? currentAllocationParam.equipmentLayerProportion : "-"
          }}</el-descriptions-item>

          <el-descriptions-item label="设备层分配依据">{{
            getEquipMethodLabel(currentAllocationParam.equipmentLayerMethod)
          }}</el-descriptions-item>
          <el-descriptions-item label="目标产品消耗占比">{{
            currentAllocationParam.equipmentLayerMethod === 2 ? currentAllocationParam.equipmentLayerProportion : "-"
          }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 动态分配配置区域 -->
      <div v-if="showComponents && currentAllocationParam" class="allocation-steps-container">
        <OrganizationToDirect
          ref="organizationToDirectRef"
          v-if="currentAllocationParam.startLayer <= 1"
          :allocation-param="currentAllocationParam"
        />
        <DirectToLine
          ref="directToLineRef"
          v-if="currentAllocationParam.startLayer <= 2"
          :allocation-param="currentAllocationParam"
        />
        <LineToEquipment
          ref="lineToEquipmentRef"
          v-if="currentAllocationParam.startLayer <= 3"
          :allocation-param="currentAllocationParam"
        />
        <EquipmentToProduct
          ref="equipmentToProductRef"
          v-if="currentAllocationParam.startLayer <= 4"
          :allocation-param="currentAllocationParam"
          :project-equipments="projectEquipments"
          :product-id="productInfo?.id"
        />
      </div>

      <!-- 间接消耗输入 -->
      <div
        class="indirect-consumption-section"
        style="padding: 20px; margin-top: 20px; background-color: #ffffff; border-radius: 4px"
      >
        <div style="display: flex; align-items: center">
          <span style="margin-right: 10px; font-weight: bold">间接消耗:</span>
          <el-input-number v-model="indirectConsumption" :min="0" :precision="2" :step="1" style="width: 300px" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx" name="AllocationIndex">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { useTabsStore } from "@/stores/modules/tabs";
import {
  getAllAllocationParamsApi,
  getProjectAllocationRelationApi,
  createOrUpdateProjectAllocationRelationApi,
  allocationCalculateApi
} from "@/api/modules/allocationParam";
import { getProductByProjectByIdApi } from "@/api/modules/product";
import { getProductLayersByProductIdApi, getLayerProductsApi } from "@/api/modules/productLayer";
import { getProjectFlowsApi } from "@/api/modules/projectFlow";
import { getProjectEquipmentListApi } from "@/api/modules/equipment";
import OrganizationToDirect from "./components/allocation/OrganizationToDirect.vue";
import DirectToLine from "./components/allocation/DirectToLine.vue";
import LineToEquipment from "./components/allocation/LineToEquipment.vue";
import EquipmentToProduct from "./components/allocation/EquipmentToProduct.vue";
// 子组件引用
const organizationToDirectRef = ref();
const directToLineRef = ref();
const lineToEquipmentRef = ref();
const equipmentToProductRef = ref();

// 保存所有配置
const handleSaveAll = async () => {
  const order = layerProducts.value.map(item => ({
    productId: String(item.id),
    orderNum: item.output || 0
  }));

  const data: any = {
    projectId,
    flowId,
    productId: productInfo.value ? String(productInfo.value.id) : null,
    layer: currentAllocationParam.value?.startLayer,
    solutionId: selectedAllocationParamId.value,
    indirectConsumption: indirectConsumption.value,
    order
  };

  if (organizationToDirectRef.value) {
    data.organizationMethod = organizationToDirectRef.value.getFormData();
  }
  if (directToLineRef.value) {
    data.directMethod = directToLineRef.value.getFormData();
  }
  if (lineToEquipmentRef.value) {
    data.productionLineMethod = lineToEquipmentRef.value.getFormData();
  }
  if (equipmentToProductRef.value) {
    data.equipmentMethod = equipmentToProductRef.value.getFormData();
  }

  console.log("保存的配置信息:", data);
  try {
    const res = await allocationCalculateApi(data);
    if (Number(res.code) === 200) {
      ElMessage.success("配置保存成功");
    } else {
      ElMessage.error(res.msg || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
  }
};

const tabStore = useTabsStore();

const route = useRoute();
const router = useRouter();
const projectId = route.params.projectId as string;
const flowId = route.query.flowId ? Number(route.query.flowId) : null;

const showComponents = ref(false);

const pageTitle = computed(() => {
  const name = route.query.name;
  return name ? `分配方案配置_${name}` : "分配方案配置";
});

const currentFlow = ref<any>(null);

// 分配方案列表
const allocationParams = ref<any[]>([]);
// 选中的分配方案ID
const selectedAllocationParamId = ref<number | undefined>(undefined);
// 临时选中的分配方案ID（下拉框绑定）
const tempSelectedAllocationParamId = ref<number | undefined>(undefined);

// 当前选中的分配方案详情
const currentAllocationParam = computed(() => {
  return allocationParams.value.find(item => item.id === selectedAllocationParamId.value);
});

// 标签映射函数
const getStartLayerLabel = (val: number) => {
  const map: Record<number, string> = { 1: "组织层", 2: "直接生产层", 3: "产线层", 4: "设备层" };
  return map[val] || "未知";
};

const getOrgMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "具体消耗", 2: "专家意见" };
  return map[val] || "未知";
};

const getDirectMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "产品订单量占比", 2: "产线复杂度占比", 3: "专家意见" };
  return map[val] || "未知";
};

const getLineMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "根据每个设备额定功率求比例", 2: "专家意见" };
  return map[val] || "未知";
};

const getEquipMethodLabel = (val: number) => {
  const map: Record<number, string> = { 1: "根据特征工艺/运行时长占比", 2: "专家意见" };
  return map[val] || "未知";
};

// 获取所有分配方案
const fetchAllocationParams = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  try {
    const res = await getAllAllocationParamsApi({ userId });
    if (Number(res.code) === 200) {
      allocationParams.value = res.data;
    }
  } catch (error) {
    console.error("获取分配方案列表失败:", error);
  }
};

// 获取当前项目的分配方案关系
const fetchProjectAllocationRelation = async () => {
  try {
    const res = await getProjectAllocationRelationApi({ projectId: Number(projectId) });
    if (Number(res.code) === 200 && res.data) {
      selectedAllocationParamId.value = res.data.solutionId;
      tempSelectedAllocationParamId.value = res.data.solutionId;
      // 如果初始有分配方案，则显示组件
      if (selectedAllocationParamId.value) {
        showComponents.value = true;
      }
    }
  } catch (error) {
    console.log("当前项目暂无分配方案绑定");
  }
};

// 处理分配方案变更
const handleAllocationParamChange = async () => {
  if (!tempSelectedAllocationParamId.value) {
    ElMessage.warning("请先选择分配方案");
    return;
  }
  try {
    const res = await createOrUpdateProjectAllocationRelationApi({
      projectId: Number(projectId),
      solutionId: tempSelectedAllocationParamId.value
    });
    if (Number(res.code) === 200) {
      ElMessage.success("分配方案设置成功");
      selectedAllocationParamId.value = tempSelectedAllocationParamId.value;
      // 确认后显示组件
      showComponents.value = true;
    } else {
      ElMessage.error(res.msg || "分配方案设置失败");
    }
  } catch (error) {
    console.error("设置分配方案失败:", error);
    ElMessage.error("设置分配方案失败");
  }
};

// 获取当前项目流信息
const fetchCurrentFlow = async () => {
  if (!flowId) return;
  try {
    const res = await getProjectFlowsApi({ projectId: Number(projectId) });
    if (res.data) {
      const flow = res.data.find((item: any) => item.id === flowId);
      if (flow) {
        currentFlow.value = flow;
        console.log("当前项目流信息:", currentFlow.value);
      }
    }
  } catch (error) {
    console.error("获取项目流信息失败:", error);
  }
};

// 产线相关逻辑
const productInfo = ref<any>(null);
const productionLayers = ref<any[]>([]);
const selectedLayerId = ref<number | undefined>(undefined);
const layerProducts = ref<any[]>([]);
const indirectConsumption = ref<number>(0);
const projectEquipments = ref<any[]>([]);

// 获取产品信息
const fetchProductInfo = async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0;
  try {
    const res = await getProductByProjectByIdApi({
      projectId: projectId,
      userId
    });
    productInfo.value = res.data;
    if (productInfo.value && productInfo.value.id) {
      fetchProductionLayers(productInfo.value.id);
    }
  } catch (error) {
    console.error("获取产品信息失败:", error);
  }
};

// 获取项目设备列表
const fetchProjectEquipments = async () => {
  try {
    const res = await getProjectEquipmentListApi({ projectId: Number(projectId) });
    if (Number(res.code) === 200) {
      projectEquipments.value = res.data;
    }
  } catch (error) {
    console.error("获取项目设备列表失败:", error);
  }
};

// 获取产线列表
const fetchProductionLayers = async (productId: number) => {
  try {
    const res = await getProductLayersByProductIdApi({ productId });
    if (Number(res.code) === 200) {
      productionLayers.value = res.data;
    }
  } catch (error) {
    console.error("获取产线列表失败", error);
  }
};

// 确认选择产线
const handleLayerConfirm = async () => {
  if (!selectedLayerId.value) {
    ElMessage.warning("请先选择产线");
    return;
  }
  try {
    const res = await getLayerProductsApi({ layerId: selectedLayerId.value });
    if (Number(res.code) === 200) {
      layerProducts.value = res.data.map((item: any) => ({
        ...item,
        output: undefined
      }));
      ElMessage.success("产线产品加载成功");
      console.log("产线下的产品:", layerProducts.value);
    }
  } catch (error) {
    console.error("获取产线产品失败", error);
    ElMessage.error("获取产线产品失败");
  }
};

onMounted(async () => {
  await fetchCurrentFlow();
  fetchProductInfo();
  fetchAllocationParams();
  fetchProjectAllocationRelation();
  fetchProjectEquipments();
});

const goBack = () => {
  if (route.meta.isAffix) return;
  tabStore.removeTabs(route.fullPath);
  router.push(`/lca/inventory/dataCollection/${projectId}`);
};
</script>
<style scoped>
.allocation-container {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 160px);
}
.tables-wrapper {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  padding: 0;
}
.allocation-steps-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.step-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: bold;
}
</style>
