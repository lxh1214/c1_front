<template>
  <div class="table-box">
    <div class="header">
      <button class="nav-button" @click="goToPreviousStep">上一步</button>
      <div class="steps-container">
        <div v-for="(step, index) in steps" :key="index" :class="['step-box', { active: index === 1 }]">
          {{ step }}
        </div>
      </div>
      <button class="nav-button" @click="goToNextStep">下一步</button>
    </div>
    <ProTable ref="proTable" title="自制物料列表" :columns="columns" :data="selfMaterialList">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="EditPen" @click="goToModal(scope.row)">工艺流程建模</el-button>
      </template>
    </ProTable>
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref } from "vue";
import { Material } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { EditPen } from "@element-plus/icons-vue";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { materialType } from "@/utils/serviceDict";
import { useRouter } from "vue-router";

const router = useRouter();
const filterResult = ref({ state: "1" });
const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "2") {
    router.push({
      path: "/lca/inventory/productIndex"
    });
  }
};
// const toDetail = (row: any) => {
//   router.push({
//     path: `/basicData/productConfig/material/detail/${row.id}`
//   });
// };
const selfMaterialList = ref<Partial<Material.ResMaterial>[]>([
  {
    id: "1",
    materialId: "M001",
    materialName: "钢板",
    materialType: 3,
    sourceType: 0,
    processIds: ["5"],
    createTime: "2023-12-01 10:00:00"
  },
  {
    id: "4",
    materialId: "M004",
    materialName: "铝合金框架",
    materialType: 2,
    sourceType: 0,
    processIds: ["1", "2"],
    createTime: "2023-12-04 15:00:00"
  }
]);

const filterData = [
  {
    title: "物料来源",
    key: "state",
    options: [
      {
        label: "自制物料",
        value: "1",
        icon: "Guide"
      },
      {
        label: "产品",
        value: "2",
        icon: "Van"
      }
    ]
  }
];

const steps = ["产品层次结构建模", "工艺流程建模"];

// 上一步
const goToPreviousStep = () => {
  router.push("/lca/inventory");
};

// 下一步
const goToNextStep = () => {
  router.push("/lca/inventory/materialIndex");
};

// 监听过滤器的变化

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

const goToModal = (row: any) => {
  const projectId = "1"; // 当前项目ID（你需要从上下文或 props 获取）
  const id = row.id; // 物料或产品的ID
  let typeId = 1; // 默认值为2（产品建模）
  router.push({
    path: `/lca/inventory/processFlow/${projectId}/${typeId}/${id}`
  });
};

// 表格配置项
const columns: ColumnProps<Material.ResMaterial>[] = [
  {
    prop: "materialId",
    label: "物料编号"
  },
  {
    prop: "materialName",
    label: "物料名称"
  },
  {
    prop: "materialType",
    label: "物料类型",
    width: 200,
    enum: materialType, // 使用字典映射物料类型
    fieldNames: { label: "label", value: "value" }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 400 } // 操作列
];
</script>
<style>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 20px;
  background-color: #ffffff;
  border-bottom: 1px solid #dddddd;
  border-radius: 8px;
}
.nav-button {
  padding: 10px 20px;
  font-size: 16px;
  color: white;
  cursor: pointer;
  background-color: #009688;
  border: none;
  border-radius: 5px;
  transition: background-color 0.3s;
}
.nav-button:hover {
  background-color: #007d6a;
}
.steps-container {
  display: flex;
  justify-content: space-between;
  width: 80%;
  padding: 0 20px;
}
.step-box {
  position: relative;
  flex: 1;
  padding: 15px 10px;
  margin: 0 10px;
  text-align: center;
  cursor: pointer;
  background-color: #f9f9f9;
  border: 1px solid #dcdcdc;
  border-radius: 5px;
  transition: all 0.3s;
}

/* 默认样式 */
.step-box:nth-child(1) {
  color: #777777;
  background-color: #f9f9f9;
}

/* 固定第二个步骤为激活状态 */
.step-box.active {
  font-weight: bold;
  color: white;
  background-color: #009688;
}

/* 每个步骤框的箭头 */
.step-box::after {
  position: absolute;
  top: 50%;
  right: -20px;
  font-size: 20px;
  color: #007d6a;
  content: "→";
  transform: translateY(-50%);
}
.step-box:last-child::after {
  visibility: hidden;
}
</style>
