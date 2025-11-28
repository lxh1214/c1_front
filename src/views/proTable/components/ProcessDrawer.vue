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
      <el-form-item label="工序编号" prop="processId">
        <el-input v-model="drawerProps.row!.processId" placeholder="请填写工序编号" clearable />
      </el-form-item>
      <el-form-item label="工序名称" prop="processName">
        <el-input v-model="drawerProps.row!.processName" placeholder="请填写工序名称" clearable />
      </el-form-item>
      <el-form-item label="工序类型" prop="isTransport">
        <el-select v-model="drawerProps.row!.isTransport" placeholder="请选择工序类型">
          <el-option label="运输工序" :value="1" />
          <el-option label="生产工序" :value="0" />
        </el-select>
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

const rules = reactive({
  processId: [{ required: true, message: "请填写工序编号" }], // 工序编号
  processName: [{ required: true, message: "请填写工序名称" }], // 工序名称
  isTransport: [{ required: true, message: "请选择工序类型" }], // 工序类型
  description: [{ required: true, message: "请填写工序描述" }] // 工序描述
});

interface DrawerProps {
  title: string;
  isView: boolean;
  row: Partial<Process.ResProcess>;
  //   api?: (params: any) => Promise<any>;
  //   getTableList?: () => void;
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

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); 
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// 提交数据（新增/编辑）
const ruleFormRef = ref<FormInstance>();
const handleSubmit = () => {
  ruleFormRef.value!.validate(async valid => {
    if (!valid) return;
    try {
      if (drawerProps.value.title === "新增") {
        await createProcessApi({
          processId: drawerProps.value.row.processId!,
          processName: drawerProps.value.row.processName!,
          description: drawerProps.value.row.description!,
          isTransport: drawerProps.value.row.isTransport,
          createTime: formatDate(new Date())
        });
        ElMessage.success("新增工序成功");
        emit("refresh");
        drawerVisible.value = false;
      } else if (drawerProps.value.title === "编辑") {
        await updateProcessApi({
          id: drawerProps.value.row.id!,
          processId: drawerProps.value.row.processId!,
          processName: drawerProps.value.row.processName!,
          description: drawerProps.value.row.description!,
          isTransport: drawerProps.value.row.isTransport,
          createTime: drawerProps.value.row.createTime
        });
        ElMessage.success("修改工序成功");
        emit("refresh");
        drawerVisible.value = false;
      }
    } catch (error) {
      console.log(error);
    }
  });
};

defineExpose({
  acceptParams
});
</script>
