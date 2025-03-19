<template>
  <div class="table-box">
    <ProTable ref="proTable" title="项目列表" :columns="columns" :data="fetchedProjectList_out">
      <!-- 表格 header 按钮 -->
      <template #tableHeader="scope">
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增项目</el-button>
        <el-button type="danger" :icon="Delete" plain @click="batchDelete(scope.selectedListIds)" :disabled="!scope.isSelected">
          批量删除项目
        </el-button>
        <el-button
          type="primary"
          :icon="DataAnalysis"
          plain
          @click="compareProjects(scope.selectedListIds)"
          :disabled="scope.selectedListIds.length !== 2"
        >
          项目对比分析
        </el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="EditPen" @click="openAnalysis(scope.row)">清单分析</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openResult(scope.row)">结果展示</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <ProjectDrawer ref="drawerRef" @submit="handleSubmit" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { onMounted, ref, computed } from "vue";
import { Project, Product } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, DataAnalysis } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ProjectDrawer from "@/views/proTable/components/projectDrawer.vue";
import { getProjectData, getProductListData, setProjectData } from "@/utils/localStorageHandler";
import { useRouter } from "vue-router";

const router = useRouter();
/**实际使用的项目列表 */
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
/**展示用的产品列表 */
const fetchedProjectList_out = computed(() => {
  return fetchedProjectList.value.filter(item => item.userName === userName.value);
});
/**实际使用的产品列表 */
const fetchedProductList = ref<Partial<Product.ResProduct>[]>([]);
/**当前用户 */
const userName = ref("");
/**当前表格实例 */
const proTable = ref<ProTableInstance>();
/**表格配置项 */
const columns: ColumnProps<Project.ResProject>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "id",
    label: "项目编号",
    search: { el: "input" }
  },
  {
    prop: "productId",
    label: "产品名称",
    search: { el: "input" },
    width: 200,
    render: row => {
      // 根据 productId 查找产品名称
      const product = fetchedProductList.value.find(item => item.id === row.row.productId);
      return product ? product.productName || "产品名显示异常" : "未找到产品"; // 确保返回一个字符串
    }
  },
  {
    prop: "projectStart",
    label: "计算起始时间",
    search: { el: "input" }
  },
  {
    prop: "projectEnd",
    label: "计算结束时间",
    search: { el: "input" }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
];

onMounted(() => {
  fetchedProjectList.value = getProjectData();
  fetchedProductList.value = getProductListData();
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  if (userInfo.userName) {
    userName.value = userInfo.userName;
  }
});

/**进入项目编辑界面 */
const openAnalysis = (row: Partial<Project.ResProject> = {}) => {
  console.log(row.id);
  router.push(`/lca/purposeScope/${row.id}`);
};

//删除静态数组
const deleteAccount = async (params: Project.ResProject) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(() => {
      // 行索引
      const index = fetchedProjectList.value.findIndex(item => item.id === params.id);
      if (index !== -1) {
        // 删除指定的行
        fetchedProjectList.value.splice(index, 1);
        setProjectData(fetchedProjectList.value);
        ElMessage({
          type: "success",
          message: "删除项目!"
        });
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

const batchDelete = async (ids: string[]) => {
  ElMessageBox.confirm("是否删除所选项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(() => {
      // 批量删除操作
      ids.forEach(id => {
        const index = fetchedProjectList.value.findIndex(item => item.id === id);
        if (index !== -1) {
          fetchedProjectList.value.splice(index, 1);
          setProjectData(fetchedProjectList.value);
        }
      });
      ElMessage({
        type: "success",
        message: "批量删除项目成功!"
      });
      proTable.value?.clearSelection();
    })
    .catch(() => {});
};

/**项目新增/编辑界面 */
const drawerRef = ref<InstanceType<typeof ProjectDrawer> | null>(null);

/**查看界面 */
const openDrawerStatic = (title: string, row: Partial<Project.ResProject> = {}) => {
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};

const openResult = (row: Partial<Project.ResProject> = {}) => {
  router.push(`/lca/interpretation/${row.id}`);
};

// 添加项目对比分析功能
const compareProjects = (ids: string[]) => {
  if (ids.length !== 2) {
    ElMessage({
      type: "warning",
      message: "请选择恰好两个项目进行对比分析!"
    });
    return;
  }
  // 检查两个项目是否都已完成分析
  const key1 = `processCarbonEmission_${ids[0]}`;
  const key2 = `processCarbonEmission_${ids[1]}`;

  const data1 = localStorage.getItem(key1);
  const data2 = localStorage.getItem(key2);

  if (!data1 || !data2) {
    // 找出哪些项目未完成
    const project1 = fetchedProjectList.value.find(item => item.id === ids[0]);
    const project2 = fetchedProjectList.value.find(item => item.id === ids[1]);

    let message = "无法进行对比分析：";

    if (!data1 && !data2) {
      message += "两个项目都未完成分析";
    } else if (!data1) {
      message += `项目"${project1?.productId || ids[0]}"未完成分析`;
    } else {
      message += `项目"${project2?.productId || ids[1]}"未完成分析`;
    }

    ElMessage({
      type: "error",
      message: message
    });
    return;
  }

  // 获取两个项目数据
  const project1 = fetchedProjectList.value.find(item => item.id === ids[0]);
  const project2 = fetchedProjectList.value.find(item => item.id === ids[1]);

  // 这里可以直接导航到对比分析页面，或者打开一个对话框进行对比
  router.push({
    path: "/lca/projectCompare",
    query: { projectId1: ids[0], projectId2: ids[1] }
  });

  console.log("对比项目:", project1, project2);
};
const handleSubmit = () => {
  // 重新获取最新数据
  fetchedProjectList.value = getProjectData();
  fetchedProductList.value = getProductListData();
};
</script>
