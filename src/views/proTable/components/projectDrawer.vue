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
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="projectEnd">
        <el-date-picker
          v-model="drawerProps.row!.projectEnd"
          type="datetime"
          placeholder="选择结束时间"
          value-format="YYYY-MM-DD HH:mm:ss"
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
import { getProjectData, setProjectData, getProductListData } from "@/utils/localStorageHandler";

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
        const maxId = Math.max(...projectList.map(item => parseInt(item.id) || 0), 0);
        drawerProps.value.row.id = (maxId + 1).toString();
        // 设置用户名
        drawerProps.value.row.userName = drawerProps.value.userName || currentUser.value;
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
