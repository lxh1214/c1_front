<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}项目`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="产品选择" prop="productId">
        <el-select v-model="drawerProps.row!.productId" placeholder="请选择产品" clearable>
          <el-option v-for="item in filteredProductList" :key="item.id" :label="item.productName" :value="item.id as string" />
        </el-select>
      </el-form-item>
      <el-form-item label="开始时间" prop="projectStart">
        <el-date-picker
          v-model="drawerProps.row!.projectStart"
          type="datetime"
          placeholder="选择开始时间"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="projectEnd">
        <el-date-picker
          v-model="drawerProps.row!.projectEnd"
          type="datetime"
          placeholder="选择结束时间"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="ProjectDrawer">
import { ref, computed, onMounted } from "vue";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Project } from "@/api/interface";
import {
  getProjectData,
  setProjectData,
  getProductListData,
  getProductTreeData,
  getMaterialListData
} from "@/utils/localStorageHandler";
import { purposeScopeList } from "@/assets/mock/mockData";
const emit = defineEmits(["submit"]);

const productList = ref(getProductListData());
// 添加当前用户状态
const currentUser = ref("");

// 在组件挂载时获取当前用户
onMounted(() => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  if (userInfo.userName) {
    currentUser.value = userInfo.userName;
  }
  productList.value = getProductListData();
});

// 过滤产品列表，只显示当前用户拥有的产品
const filteredProductList = computed(() => {
  return productList.value.filter(product => product.owner === currentUser.value);
});

const rules: FormRules = {
  productId: [{ required: true, message: "请选择产品", trigger: "change" }],
  projectStart: [{ required: true, message: "请选择开始时间", trigger: "change" }],
  projectEnd: [{ required: true, message: "请选择结束时间", trigger: "change" }]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Project.ResProject>;
  userName?: string;
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {},
  userName: ""
});

// 接收父组件传来的参数
const acceptParams = (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

/**
 * 获取某个产品中涉及的所有外购物料
 * @param productId 产品ID
 * @returns 外购物料列表
 */
const getProductOutsourcedMaterials = (productId: string) => {
  // 1. 从localStorageHandler获取所需数据
  const productList = getProductListData();
  const productTreeList = getProductTreeData();
  const materialList = getMaterialListData();

  // 2. 根据productId找到对应产品
  const product = productList.find(p => p.id === productId);
  if (!product) {
    console.error(`未找到ID为${productId}的产品`);
    return [];
  }

  // 3. 根据treeId找到对应的产品结构树
  const treeId = product.treeId;
  const productTree = productTreeList.find(tree => tree.id === treeId);
  if (!productTree || !productTree.node) {
    console.error(`未找到产品${product.productName}的结构树`);
    return [];
  }

  // 4. 遍历树中的node，查找外购物料
  const outsourcedMaterials = [];
  for (const nodeId of productTree.node) {
    // 排除根节点（通常为"-1"）
    if (nodeId === "-1") continue;

    // 5. 根据材料ID查找对应材料
    const material = materialList.find(m => m.id === nodeId);
    if (!material) {
      console.warn(`未找到ID为${nodeId}的材料`);
      continue;
    }

    // 6. 检查sourceType，如果为2则为外购物料
    if (material.sourceType === 2) {
      outsourcedMaterials.push(material);
    }
  }

  // 7. 返回外购物料列表
  return outsourcedMaterials;
};

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      // 获取当前项目列表
      const projectList = getProjectData();

      // 静态数组新增数据
      if (drawerProps.value.title === "新增") {
        // 生成新的项目ID (获取最大ID并+1)
        // 从localStorage读取maxProjectId，如果不存在则使用当前最大ID
        let maxId = parseInt(localStorage.getItem("maxProjectId") || "0");
        // 如果localStorage中没有maxProjectId或值为0，则通过现有项目计算
        if (maxId === 0) {
          maxId = Math.max(...projectList.map(item => parseInt(item.id) || 0), 0);
        }
        const newProjectId = (maxId + 1).toString();
        drawerProps.value.row.id = newProjectId;
        localStorage.setItem("maxProjectId", newProjectId);
        // 设置用户名
        drawerProps.value.row.userName = drawerProps.value.userName || currentUser.value;
        // 获取所选产品的所有外购物料
        const productId = drawerProps.value.row.productId;
        if (productId) {
          const product = productList.value.find(p => p.id === productId)!;
          const outsourcedMaterials = getProductOutsourcedMaterials(productId);
          const outPCFs = outsourcedMaterials
            .filter(material => material.id !== undefined)
            .map(material => ({
              outMaterialID: material.id as string, // 使用物料ID
              PCF: 0, // 初始PCF值为0
              status: 0 // 初始状态为0（未申请）
            }));
          drawerProps.value.row.outPCFs = outPCFs;
          // 添加 purposeScopeData 到 localStorage
          const purposeScopeData = {
            productId: product.productId,
            productName: product.productName,
            projectId: drawerProps.value.row.id,
            projectName: `${product.productName}碳足迹核算项目`,
            purpose: `找出${product.productName}生产和使用过程中碳排放较高的环节（如金属材料生产、电力消耗、SF₆ 绝缘气体泄漏等），为企业优化生产提供数据支持。`,
            // 添加其他默认字段
            id: product.id,
            systemBoundary: "",
            functionalUnit: "",
            dataCollectionTime: [],
            accountingBasis: "ISO 14067 : 2018",
            accountingMethod: "碳排因子法",
            dataPrinciple: "",
            dataQuality: ""
          };
          const purposeScopeKey = `purposeScopeData_${drawerProps.value.row.id}`;
          localStorage.setItem(purposeScopeKey, JSON.stringify(purposeScopeData));
          // 更新 mockData 中的 purposeScopeList
          const existingIndex = purposeScopeList.value.findIndex(item => item.projectId === purposeScopeData.projectId);
          if (existingIndex !== -1) {
            // 如果已存在，更新数据
            purposeScopeList.value[existingIndex] = purposeScopeData;
            console.log("更新目标与范围数据:", purposeScopeList.value[existingIndex]);
          } else {
            // 如果不存在，添加新数据
            purposeScopeList.value.push(purposeScopeData);
            console.log("添加目标与范围数据:", purposeScopeList.value[existingIndex]);
          }
          console.log(`已创建目标与范围数据: ${purposeScopeKey}`, purposeScopeData);
        }
        // 添加到项目列表
        projectList.push({ ...drawerProps.value.row });
      }
      // 静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const index = projectList.findIndex(item => item.id === drawerProps.value.row.id);
        if (index !== -1) {
          projectList[index] = { ...projectList[index], ...drawerProps.value.row }; // 更新对应数据
        } else {
          console.error("未找到要编辑的数据");
        }
      }

      // 保存到localStorage
      setProjectData(projectList);
      emit("submit");

      ElMessage.success({ message: `${drawerProps.value.title}项目成功！` });
      drawerVisible.value = false;
    } catch (error) {
      console.log(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
