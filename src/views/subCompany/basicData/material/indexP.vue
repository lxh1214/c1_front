<template>
  <div class="table-box">
    <ProTable ref="proTable" title="物料列表" :columns="columns" :data="materialList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增外购物料</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看详细信息</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <!-- <MaterialP ref="drawerRef" @refresh="refreshTable" /> -->
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Material } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, View } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import MaterialP from "@/views/subCompany/basicData/material/components/MaterialP.vue";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { useRouter, useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import { getMaterialsBySelfmadeApi, deleteMaterialApi } from "@/api/modules/material";
import { useUserStore } from "@/stores/modules/user";
import dayjs from "dayjs";

// 添加材料列表引用
const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();
const filterResult = ref({ state: "2" });
const materialList = ref<Partial<Material.ResMaterial>[]>([]);
const userStore = useUserStore();

// 添加组件加载时的初始化
onMounted(async () => {
  await initFormData();
});

const initFormData = async () => {
  try {
    const organizationId = userStore.userInfo.organizationId;
    const { data } = await getMaterialsBySelfmadeApi({
      organizationId: organizationId,
      isSelfmade: false
    });
    materialList.value = data || [];
    materialList.value = materialList.value.map((item: any) => ({
      ...item,
      createTime: item.createTime ? dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss") : "--"
    }));
  } catch (error) {
    console.error("获取外购材料列表出错:", error);
    ElMessage.error("获取外购材料列表失败");
  }
};

const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "1") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({
      path: "/subCompany/basicData/material"
    });
  }
};

const filterData = [
  {
    title: "物料来源",
    key: "state",
    options: [
      {
        label: "自制物料",
        value: "1",
        icon: "Guide"
      },
      {
        label: "外购物料",
        value: "2",
        icon: "Van"
      }
    ]
  }
];

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 表格配置项
const columns: ColumnProps<Material.ResMaterial>[] = [
  {
    prop: "id",
    label: "物料编号"
  },
  {
    prop: "materialName",
    label: "物料名称"
  },
  {
    prop: "organizationName",
    label: "供应商",
    width: 200,
    fieldNames: { label: "organizationName", value: "id" }
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 400 } // 操作列
];

//删除静态数组
const deleteAccount = async (params: Material.ResMaterial) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(async () => {
      try {
        const { code, msg } = await deleteMaterialApi(String(params.id));
        if (code === 200) {
          ElMessage({
            type: "success",
            message: "删除材料成功!"
          });
          await initFormData(); // 删除成功后刷新列表
        } else {
          ElMessage.error(msg || "删除失败");
        }
      } catch (error) {
        console.error("删除材料出错:", error);
        ElMessage.error("删除材料失败");
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof MaterialP> | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: any = {}) => {
  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };
  drawerRef.value?.acceptParams(params);
};
// 添加刷新方法
const refreshTable = async () => {
  await initFormData();
};
</script>
