<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}物料`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="物料名称" prop="materialName">
        <el-input v-model="drawerProps.row!.materialName" placeholder="请填写物料名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="物料描述" prop="description">
        <el-input
          v-model="drawerProps.row!.description"
          placeholder="请填写物料描述"
          type="textarea"
          :rows="3"
          clearable
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="MaterialDrawer">
import { ref } from "vue";
import { ElMessage, FormInstance, FormRules } from "element-plus";
import { Material } from "@/api/interface";
import { createMaterialApi } from "@/api/modules/material";
import { useUserStore } from "@/stores/modules/user";

const userStore = useUserStore();
const emit = defineEmits(["refresh"]);
const rules: FormRules = {
  materialName: [{ required: true, message: "请输入物料名称", trigger: "blur" }]
};

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Material.ResMaterial>;
}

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
  const organizationId = userStore.userInfo.organizationId;
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      if (drawerProps.value.title === "新增") {
        const { code, msg } = await createMaterialApi({
          materialName: drawerProps.value.row.materialName!,
          organizationId: organizationId,
          isSelfmade: true,
          description: drawerProps.value.row.description
        });
        if (code === 200) {
          ElMessage.success("新增自制物料成功！");
          emit("refresh"); // 通知父组件刷新
          drawerVisible.value = false;
        } else {
          ElMessage.error(msg || "新增自制物料失败");
        }
      }
      // 如果有编辑逻辑可以在此补充，目前后端尚未提供对应编辑接口或逻辑
    } catch (error) {
      console.log(error);
      ElMessage.error("提交失败");
    }
  });
};

defineExpose({
  acceptParams
});
</script>
