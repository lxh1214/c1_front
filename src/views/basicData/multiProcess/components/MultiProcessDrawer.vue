<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}复合工艺`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="工艺名称" prop="multiName">
        <el-input v-model="drawerProps.row!.multiName" placeholder="请填写复合工艺名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="工艺描述" prop="description">
        <el-input
          type="textarea"
          v-model="drawerProps.row!.description"
          placeholder="请填写复合工艺描述"
          clearable
          :rows="5"
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="ProductDrawer">
import { ref, reactive } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { MultiProcess } from "@/api/interface";
import axios from "axios";
const baseUrl = import.meta.env.VITE_BASE_URL;

const rules = reactive({
  id: [{ required: true, message: "请输入复合工艺编号", trigger: "blur" }], // 复合工艺编号
  multiName: [{ required: true, message: "请输入复合工艺名称", trigger: "blur" }], // 复合工艺名称
  description: [{ required: true, message: "请输入复合工艺描述", trigger: "blur" }] // 复合工艺描述
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<MultiProcess.ResMultiProcess>;
}
const emit = defineEmits(["submit"]);

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {}
});

// 接收父组件传过来的参数
const acceptParams = (params: DrawerProps) => {
  drawerProps.value = params;
  drawerVisible.value = true;
};

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  const userId = Number(userInfo.id) || 0; // 如果没有 id，则使用默认值 0
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      //静态数组新增数据
      if (drawerProps.value.title === "新增") {
        const response = await axios.post(baseUrl + "/api/carbon/createNewMultiProcess", {
          multiName: drawerProps.value.row.multiName,
          userId: userId,
          description: drawerProps.value.row.description
        });
        if (response.data && response.data.code === 200) {
          ElMessage.success("新增工艺成功！");
          emit("submit"); // 通知父组件刷新
        } else {
          ElMessage.error(response.data.msg || "新增工艺失败");
        }
      }
      //静态数组编辑数据
      else if (drawerProps.value.title === "编辑") {
        const response = await axios.post(baseUrl + "/api/carbon/editMultiProcess", {
          id: drawerProps.value.row.id, // 编辑时需要传id
          multiName: drawerProps.value.row.multiName,
          owner: userId,
          description: drawerProps.value.row.description
        });
        if (response.data && response.data.code === 200) {
          ElMessage.success("更新工艺信息成功！");
          emit("submit"); // 通知父组件刷新
        } else {
          ElMessage.error(response.data.msg || "更新工艺信息失败");
        }
      }
      // 添加以下代码：通知父组件数据已更新
      emit("submit");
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
