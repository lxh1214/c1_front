<template>
  <el-drawer
    v-model="drawerVisible"
    :destroy-on-close="true"
    size="450px"
    :title="`${drawerProps.title}项目`"
    @close="handleClose"
  >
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
          <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="批次号" prop="batchNo">
        <el-input v-model="drawerProps.row!.batchNo" placeholder="请输入批次号" clearable />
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
import { ref, onMounted } from "vue";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Project } from "@/api/interface";
import axios from "axios";
import { useRouter } from "vue-router";
import { updateUserActiveProjectIdApi } from "@/api/modules/user";
const baseUrl = import.meta.env.VITE_BASE_URL;
const router = useRouter();
const emit = defineEmits(["submit"]);

const productList = ref();
// 添加当前用户状态
const currentUser = ref("");

// 在组件挂载时获取当前用户
onMounted(async () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  if (userInfo.userName) {
    currentUser.value = userInfo.userName;
  }
  await initFormData();
});

const initFormData = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    //数据库
    const response = await axios.post(baseUrl + "/api/carbon/getAllProducts", {
      userId: userId
    });
    if (response.data && response.data.code === 200) {
      productList.value = response.data.data;
      console.log("响应数据_读取产品列表:", productList.value);
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取产品列表失败";
      console.error("获取产品列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取产品列表出错:", error);
    ElMessage.error("获取产品列表失败，可能是因为参数错误或网络问题");
  }
};

const rules: FormRules = {
  productId: [{ required: true, message: "请选择产品", trigger: "change" }],
  batchNo: [{ required: true, message: "请输入批次号", trigger: "blur" }],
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
const acceptParams = async (params: DrawerProps) => {
  drawerProps.value = params;

  // 检查是否有需要自动填入的项目数据
  const newProjectDataStr = localStorage.getItem("newProjectData");
  if (newProjectDataStr) {
    try {
      // 如果有自动填充数据，确保产品列表已加载
      await initFormData();

      const newProjectData = JSON.parse(newProjectDataStr);
      console.log("检测到自动填入数据:", newProjectData);

      // 确保productList加载完成后再设置值
      if (newProjectData.productId && productList.value && productList.value.length > 0) {
        // 确保类型一致
        drawerProps.value.row!.productId = newProjectData.productId;
        console.log("自动填入产品ID:", newProjectData.productId);
      }
      if (newProjectData.batchNo) {
        drawerProps.value.row!.batchNo = newProjectData.batchNo;
        console.log("自动填入批次号:", newProjectData.batchNo);
      }
    } catch (error) {
      console.error("解析项目数据失败:", error);
    }
  }
  drawerVisible.value = true;
};

// 监听对话框关闭事件
const handleClose = () => {
  // 如果对话框关闭且没有创建项目，清除autoCreateProject标记
  const autoCreateProject = localStorage.getItem("autoCreateProject");
  if (autoCreateProject === "true") {
    localStorage.removeItem("autoCreateProject");
    localStorage.removeItem("newProjectData");
  }
};

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
    console.log("当前用户ID:", userId);
    console.log("提交的项目数据:", drawerProps.value.row);
    //数据库
    const response = await axios.post(baseUrl + "/api/carbon/createNewProject", {
      productId: Number(drawerProps.value.row!.productId),
      projectStart: drawerProps.value.row!.projectStart,
      projectEnd: drawerProps.value.row!.projectEnd,
      batchNo: drawerProps.value.row!.batchNo,
      userId: userId
    });
    console.log("新增项目接口返回：", response.data);
    console.log("原始响应对象：", response);
    console.log("响应数据结构：", {
      code: response.data?.code,
      msg: response.data?.msg,
      data: response.data?.data,
      fullResponse: response.data
    });

    if (response.data && response.data.code === 200) {
      const projectId = response.data?.data?.id;
      console.log("创建项目成功，后端返回:", response.data);
      console.log("新建项目ID:", projectId);
      if (!projectId) {
        ElMessage.error("创建项目成功，但未返回项目ID");
        return;
      }
      // 检查是否有来自PCF申请的数据
      const newProjectDataStr = localStorage.getItem("newProjectData");
      if (newProjectDataStr) {
        try {
          const newProjectData = JSON.parse(newProjectDataStr);
          // 将目的与范围数据存储到localStorage供目的与范围界面使用
          localStorage.setItem(
            "purposeScopeAutoData",
            JSON.stringify({
              projectId: projectId,
              ...newProjectData.purposeScopeData
            })
          );
          localStorage.setItem("autoPurposeScope", "true");
          localStorage.removeItem("newProjectData"); // 清除已使用的数据
        } catch (error) {
          console.error("处理目的与范围数据失败:", error);
        }
      }

      // 更新用户的 activeProjectId
      if (userId && projectId) {
        try {
          await updateUserActiveProjectIdApi({ userId, projectId });
          await new Promise(resolve => setTimeout(resolve, 300));
        } catch (error) {
          console.error("更新 activeProjectId 失败:", error);
        }
      }

      emit("submit");
      ElMessage.success({ message: `${drawerProps.value.title}项目成功！` });
      drawerVisible.value = false;

      // 自动跳转到目的与范围界面
      setTimeout(() => {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        const clientType = userInfo?.clientType || "";
        if (clientType === "main") {
          router.push(`/mainCompany/lca/purposeScope/${projectId}`);
        } else {
          router.push(`/lca/purposeScope/${projectId}`);
        }
      }, 500);
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "新增项目失败";
      console.error("新增项目错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("新增项目出错:", error);
    ElMessage.error("新增项目失败，可能是因为参数错误或网络问题");
  }
};

defineExpose({
  acceptParams
});
</script>
