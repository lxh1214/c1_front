<template>
  <TableSelectDialog
    v-model:visible="dialogVisible"
    title="添加工序流程节点"
    :data="displayProcesses"
    :columns="columns"
    row-key="id"
    :searchable="true"
    :search-fields="['processName']"
    search-placeholder="请输入工序名称"
    :multiple="false"
    :hide-selection="true"
    :width="width"
    max-height="400px"
    :show-operation-column="true"
    operation-label="操作"
    operation-width="150"
    @cancel="handleCancel"
  >
    <!-- 操作列内容插槽 -->
    <template #operation="{ row: process }">
      <el-button type="primary" link :icon="CirclePlus" @click="handleAdd(process.processName)"> 添加 </el-button>
    </template>

    <!-- 自定义底部按钮 -->
    <template #footer="{ handleCancel: cancelHandler }">
      <span class="dialog-footer">
        <el-button @click="cancelHandler">取消</el-button>
        <el-button type="primary" @click="cancelHandler">确定</el-button>
      </span>
    </template>
  </TableSelectDialog>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { CirclePlus } from "@element-plus/icons-vue";
import TableSelectDialog from "@/components/TableSelectDialog/index.vue";
import type { TableColumn } from "@/components/TableSelectDialog/interface";
import type { Process } from "@/api/interface/index";

const props = withDefaults(
  defineProps<{
    visible: boolean;
    data: Process.ResProcess[];
    width?: string; // 对话框宽度
  }>(),
  {
    width: "852px"
  }
);

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "add", processName: string): void;
  (e: "close"): void;
}>();

// 显示的数据
const displayProcesses = computed(() => props.data);

// 定义表格列配置
const columns = computed<TableColumn[]>(() => [
  { prop: "processId", label: "工序ID", width: 120, align: "center" },
  { prop: "processName", label: "工序名称", width: 150, align: "center" },
  {
    prop: "description",
    label: "描述",
    width: 400,
    align: "center",
    tooltip: true,
    render: ({ row }: { row: Process.ResProcess }) => {
      const desc = row.description || "";
      return desc.length > 50 ? `${desc.slice(0, 50)}...` : desc;
    }
  }
]);

// 计算弹窗显示状态
const dialogVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit("update:visible", val)
});

// 处理添加
const handleAdd = (processName: string) => {
  emit("add", processName);
};

// 取消
const handleCancel = () => {
  emit("close");
};
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>
