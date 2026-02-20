<template>
  <div class="table-box">
    <ProTable ref="proTable" title="工序列表" :columns="columns" :data="processList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader="scope">
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增内部工序</el-button>
        <el-button type="danger" :icon="Delete" plain @click="batchDelete(scope.selectedListIds)" :disabled="!scope.isSelected">
          批量删除工序
        </el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Connection" @click="openEquipmentDrawer(scope.row)">关联设备</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <ProcessDrawer ref="drawerRef" @refresh="fetchProcessList" />
    <ProcessEquipmentDrawer ref="equipmentDrawerRef" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Process } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View, Connection } from "@element-plus/icons-vue";
import ProcessDrawer from "./components/ProcessDrawer.vue";
import ProcessEquipmentDrawer from "./components/ProcessEquipmentDrawer.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { deleteProcessApi, batchDeleteProcessesApi, getProcesssByOutsourceApi } from "@/api/modules/process";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { useRouter, useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import { useUserStore } from "@/stores/modules/user";
import dayjs from "dayjs";

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const filterResult = ref({ state: "1" });
const userStore = useUserStore();

const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "2") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: "/subCompany/basicData/process/indexP"
    });
  }
};

const filterData = [
  {
    title: "工序来源",
    key: "state",
    options: [
      {
        label: "内部工序",
        value: "1",
        icon: "Guide"
      },
      {
        label: "外协工序",
        value: "2",
        icon: "Van"
      }
    ]
  }
];

const processList = ref<Process.ResProcess[]>([]);

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<Process.ResProcess>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "id",
    label: "工序编码"
  },
  {
    prop: "processName",
    label: "工序名称"
  },
  {
    prop: "description",
    label: "工序描述"
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 380 } // 此处增加宽度
];

// 组件挂载时拉取数据
onMounted(() => {
  fetchProcessList();
});

// 获取全部工序数据（过滤为内部工序）
const fetchProcessList = async () => {
  try {
    const organizationId = userStore.userInfo.organizationId;
    const response = await getProcesssByOutsourceApi({
      organizationId: organizationId,
      isOutsource: false
    });
    processList.value = (response.data || []).map((item: any) => ({
      ...item,
      createTime: item.createTime ? dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss") : "--"
    }));
  } catch (error) {
    processList.value = [];
  }
};

// 删除单条工序
const deleteAccount = async (row: Process.ResProcess) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      try {
        await deleteProcessApi({ id: row.id });
        ElMessage.success("删除工序成功!");
        fetchProcessList();
      } catch (error) {
        // 错误已由 Axios 拦截器处理
      }
    })
    .catch(() => {});
};

const batchDelete = async (ids: string[]) => {
  ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      try {
        await batchDeleteProcessesApi({ ids });
        ElMessage.success("批量删除工序成功!");
        fetchProcessList();
        proTable.value?.clearSelection();
      } catch (error) {
        // 错误已由 Axios 拦截器处理
      }
    })
    .catch(() => {});
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof ProcessDrawer> | null>(null);
const equipmentDrawerRef = ref<InstanceType<typeof ProcessEquipmentDrawer> | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<Process.ResProcess> = { isOutsource: false }) => {
  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row }
  };
  drawerRef.value?.acceptParams(params);
};

const openEquipmentDrawer = (row: Process.ResProcess) => {
  equipmentDrawerRef.value?.acceptParams({
    id: row.id,
    processName: row.processName
  });
};
</script>
