<template>
  <el-drawer v-model="drawerVisible" :destroy-on-close="true" size="450px" :title="`${drawerProps.title}工序`">
    <el-form
      ref="ruleFormRef"
      label-width="100px"
      label-suffix=" :"
      :rules="rules"
      :disabled="drawerProps.isView"
      :model="drawerProps.row"
      :hide-required-asterisk="drawerProps.isView"
    >
      <el-form-item label="工序名称" prop="processName">
        <el-input v-model="drawerProps.row!.processName" placeholder="请填写工序名称" clearable />
      </el-form-item>
      <el-form-item label="工序描述" prop="description">
        <el-input type="textarea" v-model="drawerProps.row!.description" placeholder="请填写工序描述" clearable :rows="5" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" v-show="!drawerProps.isView" @click="handleSubmit">确定</el-button>
    </template>
  </el-drawer>
</template>

<script setup lang="ts" name="ProcessDrawer">
import { ref, reactive, defineEmits } from "vue";
import { ElMessage, FormInstance } from "element-plus";
import { Process } from "@/api/interface";
import { createProcessApi, updateProcessApi } from "@/api/modules/process";
import { useUserStore } from "@/stores/modules/user";

const userStore = useUserStore();

const rules = reactive({
  processName: [{ required: true, message: "请填写工序名称" }], // 工序名称
  description: [{ required: true, message: "请填写工序描述" }] // 工序描述
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Process.ResProcess>;
}

const drawerVisible = ref(false);
const drawerProps = ref<DrawerProps>({
  isView: false,
  title: "",
  row: {}
});

// 向父组件派发刷新事件
const emit = defineEmits(["refresh"]);

// 接收父组件传过来的参数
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
      if (drawerProps.value.title === "新增") {
        await createProcessApi({
          processName: drawerProps.value.row.processName!,
          organizationId: userStore.userInfo.organizationId,
          isOutsource: !!drawerProps.value.row.isOutsource,
          description: drawerProps.value.row.description!
        });
        ElMessage.success("新增工序成功");
        emit("refresh");
        drawerVisible.value = false;
      } else if (drawerProps.value.title === "编辑") {
        await updateProcessApi({
          id: drawerProps.value.row.id!,
          processName: drawerProps.value.row.processName!,
          description: drawerProps.value.row.description!,
          isOutsource: !!drawerProps.value.row.isOutsource
        });
        ElMessage.success("修改工序成功");
        emit("refresh");
        drawerVisible.value = false;
      }
    } catch (error) {
      console.error(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
