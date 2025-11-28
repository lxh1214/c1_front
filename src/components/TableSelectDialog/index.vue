<template>
  <el-dialog
    v-model="dialogVisible"
    :title="title"
    :width="width"
    destroy-on-close
    :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :class="dialogClass"
    @close="onClose"
  >
    <!-- 搜索框（可选） -->
    <el-input
      v-if="searchable"
      v-model="searchValue"
      size="small"
      :placeholder="searchPlaceholder"
      clearable
      :prefix-icon="Search"
      style="margin-bottom: 16px"
    />

    <!-- 表格 -->
    <el-table
      ref="tableRef"
      :data="filteredData"
      :row-key="rowKey"
      :max-height="maxHeight"
      :border="border"
      :header-cell-style="headerCellStyle"
      :cell-style="cellStyle"
      @row-click="handleRowClick"
      @selection-change="handleSelectionChange"
    >
      <!-- 多选列 -->
      <el-table-column v-if="multiple" type="selection" width="55" align="center" :reserve-selection="true" />

      <!-- 单选列 -->
      <el-table-column v-else-if="!hideSelection" width="55" align="center">
        <template #default="scope">
          <el-radio :model-value="selectedRowKey || ''" :label="getRowKey(scope.row)" @change="handleRadioChange(scope.row)">
            <span></span>
          </el-radio>
        </template>
      </el-table-column>

      <!-- 动态列 -->
      <template v-for="col in columns" :key="col.prop">
        <el-table-column
          :prop="col.prop"
          :label="col.label"
          :width="col.width"
          :min-width="col.minWidth"
          :align="col.align || 'center'"
          :show-overflow-tooltip="col.tooltip"
        >
          <!-- 表头插槽 -->
          <template v-if="col.headerSlot" #header>
            <slot :name="`header-${col.prop}`"></slot>
          </template>

          <!-- 默认内容 -->
          <template #default="scope">
            <!-- 使用自定义渲染函数 -->
            <component v-if="col.render" :is="col.render" v-bind="scope" />
            <!-- 使用插槽 -->
            <slot v-else-if="col.slot" :name="`column-${col.prop}`" v-bind="scope"></slot>
            <!-- 使用 enum 自动匹配 -->
            <span v-else-if="col.enum">
              {{ filterEnum(scope.row[col.prop], col.enum, col.fieldNames) || scope.row[col.prop] }}
            </span>
            <!-- 默认显示 -->
            <span v-else>{{ scope.row[col.prop] }}</span>
          </template>
        </el-table-column>
      </template>

      <!-- 操作列（可选） -->
      <el-table-column v-if="showOperationColumn" :label="operationLabel" :width="operationWidth" align="center">
        <template #header v-if="operationHeaderSlot">
          <slot name="operation-header"></slot>
        </template>
        <template #default="scope">
          <slot name="operation" v-bind="scope"></slot>
        </template>
      </el-table-column>
    </el-table>

    <!-- 底部按钮 -->
    <template #footer>
      <span class="dialog-footer">
        <slot name="footer" :handle-confirm="handleConfirm" :handle-cancel="handleCancel">
          <el-button @click="handleCancel">{{ cancelText }}</el-button>
          <el-button type="primary" @click="handleConfirm" :disabled="!hasSelection">
            {{ confirmText }}
          </el-button>
        </slot>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import { filterEnum } from "@/utils";
import type { TableColumn } from "./interface";

interface Props {
  visible: boolean;
  title: string;
  data: any[];
  columns: TableColumn[];
  rowKey?: string;
  searchable?: boolean;
  searchFields?: string[]; // 搜索字段数组
  searchPlaceholder?: string;
  multiple?: boolean;
  hideSelection?: boolean; // 隐藏选择列（完全由操作列控制）
  initialSelected?: string | string[] | null;
  width?: string;
  maxHeight?: string;
  border?: boolean;
  closeOnClickModal?: boolean;
  closeOnPressEscape?: boolean;
  dialogClass?: string;
  cancelText?: string;
  confirmText?: string;
  showOperationColumn?: boolean; // 是否显示操作列
  operationLabel?: string;
  operationWidth?: number | string;
  operationHeaderSlot?: boolean; // 操作列表头是否使用插槽
  headerCellStyle?: Record<string, any>;
  cellStyle?: Record<string, any>;
}

const props = withDefaults(defineProps<Props>(), {
  rowKey: "id",
  searchable: true,
  searchFields: () => [],
  searchPlaceholder: "请输入关键词搜索",
  multiple: false,
  hideSelection: false,
  width: "1200px",
  maxHeight: "500px",
  border: true,
  closeOnClickModal: false,
  closeOnPressEscape: false,
  dialogClass: "custom-dialog",
  cancelText: "取消",
  confirmText: "确认选择",
  showOperationColumn: false,
  operationLabel: "操作",
  operationWidth: 150,
  operationHeaderSlot: false,
  headerCellStyle: () => ({
    background: "#f5f7fa",
    color: "#606266",
    height: "50px",
    fontWeight: 600
  }),
  cellStyle: () => ({
    height: "45px"
  })
});

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "confirm", selected: any | any[]): void;
  (e: "cancel"): void;
}>();

const tableRef = ref();
const searchValue = ref("");
const selectedRowKey = ref<string | null>(null);
const selectedRows = ref<any[]>([]);

// 初始化选中状态
watch(
  () => props.initialSelected,
  newVal => {
    if (props.multiple) {
      selectedRows.value = Array.isArray(newVal) ? [...newVal] : [];
    } else {
      selectedRowKey.value = typeof newVal === "string" ? newVal : null;
    }
  },
  { immediate: true }
);

// 双向绑定 visible
const dialogVisible = computed({
  get: () => props.visible,
  set: (val: boolean) => emit("update:visible", val)
});

// 搜索过滤
const filteredData = computed(() => {
  if (!props.searchable || !searchValue.value) return props.data;

  const searchFields = props.searchFields.length > 0 ? props.searchFields : props.columns.map(col => col.prop);

  return props.data.filter(row => {
    return searchFields.some(field => {
      const value = row[field];
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(searchValue.value.toLowerCase());
    });
  });
});

// 是否有选中项
const hasSelection = computed(() => {
  return props.multiple ? selectedRows.value.length > 0 : selectedRowKey.value !== null;
});

// 获取行的唯一标识
const getRowKey = (row: any): string => {
  return String(row[props.rowKey]);
};

// 单选处理
const handleRadioChange = (row: any) => {
  selectedRowKey.value = getRowKey(row);
};

// 行点击（单选模式下）
const handleRowClick = (row: any) => {
  if (!props.multiple && !props.hideSelection) {
    selectedRowKey.value = getRowKey(row);
  }
};

// 多选处理
const handleSelectionChange = (selection: any[]) => {
  if (props.multiple) {
    selectedRows.value = selection;
  }
};

// 确认选择
const handleConfirm = () => {
  if (!hasSelection.value) return;

  let result: any;
  if (props.multiple) {
    result = selectedRows.value;
  } else {
    result = props.data.find(row => getRowKey(row) === selectedRowKey.value);
  }

  emit("confirm", result);
  emit("update:visible", false);
};

// 取消
const handleCancel = () => {
  emit("cancel");
  emit("update:visible", false);
};

// 关闭时重置
const onClose = () => {
  searchValue.value = "";
  // 重置为初始选中值
  if (props.multiple) {
    selectedRows.value = Array.isArray(props.initialSelected) ? [...props.initialSelected] : [];
  } else {
    selectedRowKey.value = typeof props.initialSelected === "string" ? props.initialSelected : null;
  }
};

// 暴露方法
defineExpose({
  tableRef,
  clearSelection: () => {
    selectedRowKey.value = null;
    selectedRows.value = [];
    tableRef.value?.clearSelection();
  }
});
</script>

<style scoped>
.dialog-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>
