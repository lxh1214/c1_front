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
      <el-form-item label="工艺名称" prop="name">
        <el-input v-model="drawerProps.row!.name" placeholder="请填写工艺路线名称" clearable></el-input>
      </el-form-item>
      <el-form-item label="工艺描述" prop="description">
        <el-input
          type="textarea"
          v-model="drawerProps.row!.description"
          placeholder="请填写工艺路线描述"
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
import { ProcessRoute } from "@/api/interface/index";
import { createProcessRouteApi, updateProcessRouteApi } from "@/api/modules/processRoute";
import { useUserStore } from "@/stores/modules/user";

const userStore = useUserStore();

const rules = reactive({
  name: [{ required: true, message: "请输入工艺名称", trigger: "blur" }],
  description: [{ required: true, message: "请输入工艺描述", trigger: "blur" }]
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<ProcessRoute.ResProcessRoute>;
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
  const orgId = userStore.userInfo.organizationId;
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      if (drawerProps.value.title === "新增") {
        const { code, msg } = await createProcessRouteApi({
          name: drawerProps.value.row.name!,
          description: drawerProps.value.row.description!,
          organizationId: orgId
        });
        if (code === 200) {
          ElMessage.success("新增工艺成功！");
          emit("submit");
          drawerVisible.value = false;
        } else {
          ElMessage.error(msg || "新增工艺失败");
        }
      } else if (drawerProps.value.title === "编辑") {
        const { code, msg } = await updateProcessRouteApi({
          id: drawerProps.value.row.id!,
          name: drawerProps.value.row.name,
          description: drawerProps.value.row.description
        });
        if (code === 200) {
          ElMessage.success("更新工艺信息成功！");
          emit("submit");
          drawerVisible.value = false;
        } else {
          ElMessage.error(msg || "更新工艺信息失败");
        }
      }
    } catch (error) {
      console.log(error);
      ElMessage.error("操作失败，请重试");
    }
  });
};

defineExpose({
  acceptParams
});
</script>
