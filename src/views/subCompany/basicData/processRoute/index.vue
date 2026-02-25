<template>
  <div class="table-box">
    <ProTable ref="proTable" title="工艺路线列表" :columns="columns" :data="processRouteList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增工艺路线</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="EditPen" @click="handleProcessClick(scope.row)">工艺路线建模</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <ProcessRouteDrawer ref="drawerRef" @submit="handleSubmit" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="ts" name="useProTable">
import { ref, onMounted } from "vue";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import ProcessRouteDrawer from "./components/ProcessRouteDrawer.vue";
import { getProcessRoutesByOrgApi, deleteProcessRouteApi } from "@/api/modules/processRoute";
import { useUserStore } from "@/stores/modules/user";
import { ProcessRoute } from "@/api/interface/index";

const router = useRouter();
const proTable = ref<ProTableInstance>();
const userStore = useUserStore();
const processRouteList = ref<ProcessRoute.ResProcessRoute[]>([]);

/**打开详细工序信息 */
const handleProcessClick = (row: any) => {
  router.push({
    path: `/subCompany/basicData/processRoute/detailProcessRoute/${row.id}` // 使用完整路径
  });
};

onMounted(() => {
  initFormData();
});

const initFormData = async () => {
  try {
    const orgId = userStore.userInfo.organizationId;
    if (!orgId) {
      ElMessage.warning("无法获取组织信息，请重新登录");
      return;
    }
    const { data } = await getProcessRoutesByOrgApi(orgId);
    processRouteList.value = data;
  } catch (error) {
    console.error("获取工艺路线列表出错:", error);
    ElMessage.error("获取工艺路线列表失败，可能是因为参数错误或网络问题");
  }
};

// 表格配置项
const columns: ColumnProps<ProcessRoute.ResProcessRoute>[] = [
  {
    prop: "id",
    label: "工艺路线编号"
  },
  {
    prop: "name",
    label: "工艺路线名称"
  },
  {
    prop: "description",
    label: "工艺路线描述",
    width: 400
  },
  { prop: "operation", label: "操作", fixed: "right", width: 400 } // 操作列
];

//删除工艺路线
const deleteAccount = async (params: ProcessRoute.ResProcessRoute) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  }).then(async () => {
    try {
      const { code, msg } = await deleteProcessRouteApi(params.id);
      if (code === 200) {
        ElMessage.success("删除工艺路线成功!");
        await initFormData(); // 删除成功后刷新列表
      } else {
        ElMessage.error(msg || "删除失败");
      }
    } catch (error: any) {
      console.error("删除工艺路线出错:", error);
      ElMessage.error("删除工艺路线失败，可能是因为参数错误或网络问题");
    }
  });
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof ProcessRouteDrawer> | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<ProcessRoute.ResProcessRoute> = {}) => {
  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};

const handleSubmit = async () => {
  await initFormData(); // 提交后刷新列表
};
</script>
