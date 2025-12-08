<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="supplierList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <!-- 供应商类型筛选 -->
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        <el-button type="primary" :icon="CirclePlus" @click="openSupplierModal">新增供应商</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <!-- 编辑功能暂时禁用 <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button> -->
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <supplierDrawer ref="drawerRef" @refresh="initFormData" />
    <ImportExcel ref="dialogRef" />

    <!-- 供应商选择弹窗 -->
    <el-dialog
      v-model="isSupplierModalOpen"
      title="选择供应商"
      width="1000px"
      destroy-on-close
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      class="custom-dialog"
      @close="supplierSearch = ''"
    >
      <el-table
        :data="filteredSupplierData"
        style="width: 100%"
        max-height="400px"
        border
        :header-cell-style="{
          background: '#f5f7fa',
          color: '#606266',
          height: '50px',
          fontWeight: 600
        }"
        :cell-style="{
          height: '45px'
        }"
      >
        <el-table-column prop="supplierLicense" label="营业执照号码" align="center" width="180" />
        <el-table-column prop="supplierName" label="供应商名称" align="center" width="200" />
        <el-table-column prop="contactName" label="联系人姓名" align="center" width="120" />
        <el-table-column prop="contactEmail" label="联系人邮箱" align="center" width="180" show-overflow-tooltip />
        <el-table-column prop="contactPhone" label="联系人电话" align="center" width="140" />
        <!-- <el-table-column prop="publicKey" label="公钥信息" align="center" width="300" show-overflow-tooltip /> -->
        <el-table-column align="center" width="150">
          <template #header>
            <el-input v-model="supplierSearch" size="small" placeholder="请输入供应商名称" clearable :prefix-icon="Search" />
          </template>
          <template #default="scope">
            <el-button type="primary" link :icon="CirclePlus" @click="handleAddSupplier(scope.row)"> 添加 </el-button>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer" style="padding-top: 10px">
          <el-button @click="closeSupplierModal">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="tsx" name="supplierIndex">
import { ref, onMounted, computed } from "vue";
import { Supplier } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, View, Search } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import SupplierDrawer from "@/views/subCompany/basicData/supplier/components/SupplierDrawer.vue";
import axios from "axios";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { useRouter, useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";
import { deleteSupplierRelationApi, getAllSuppliersExceptUserIdApi } from "@/api/modules/supplier";
import dayjs from "dayjs";

const supplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const allSupplierList = ref<Partial<Supplier.ResSupplier>[]>([]); // 存储所有供应商数据
const baseUrl = import.meta.env.VITE_BASE_URL;
const proTable = ref<ProTableInstance>();

// 路由 & 选项卡
const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();

// 表格列
const columns: ColumnProps<Supplier.ResSupplier>[] = [
  { prop: "supplierLicense", label: "营业执照号码" },
  { prop: "supplierName", label: "供应商名称" },
  { prop: "contactName", label: "联系人姓名" },
  { prop: "contactEmail", label: "联系人邮箱" },
  { prop: "contactPhone", label: "联系人电话" },
  {
    prop: "clientType",
    label: "供应商类型",
    enum: [
      { label: "外部供应商", value: "external" },
      { label: "内部供应商", value: "sub" }
    ],
    width: 120
  },
  // { prop: "publicKey", label: "公钥信息", width: 300, showOverflowTooltip: true },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
];

// 当前页面存储变量
const filterResult = ref({ state: "internal" }); // 当前页默认内部供应商

// 页面切换按钮信息
const filterData = [
  {
    title: "供应商类型",
    key: "state",
    options: [
      { label: "内部供应商", value: "internal", icon: "Guide" },
      { label: "外部供应商", value: "external", icon: "Van" }
    ]
  }
];

// 获取当前用户公司ID
const getParentCompanyId = (): number | null => {
  try {
    const userInfoStr = localStorage.getItem("userInfo");
    if (!userInfoStr) {
      ElMessage.error("登录状态已过期，请重新登录");
      return null;
    }
    const userInfo = JSON.parse(userInfoStr);
    if (!userInfo?.companyId) {
      ElMessage.error("登录状态已过期，请重新登录");
      return null;
    }
    return userInfo.companyId;
  } catch (error) {
    console.warn("parse userInfo error", error);
    ElMessage.error("登录状态已过期，请重新登录");
    return null;
  }
};

// 跳转到外部供应商页面
const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "external") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({ path: "/subCompany/basicData/supplier/external" });
  }
};

//删除
const deleteAccount = async (params: Supplier.ResSupplier) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      const parentCompanyID = getParentCompanyId();
      if (!parentCompanyID) return;
      const companyID = Number(params.id);
      if (!companyID) {
        ElMessage.error("无法识别供应商信息，请刷新后重试");
        return;
      }
      try {
        await deleteSupplierRelationApi({ parentCompanyID, companyID });
        ElMessage({ type: "success", message: "删除供应商关系成功!", zIndex: 3000 });
        await initFormData();
      } catch (error: any) {
        console.error("删除供应商关系失败:", error);
        if (error?.response?.status === 404) {
          ElMessage.warning(error.response.data?.msg || "供应商关系不存在");
        } else if (error?.response?.status === 409) {
          ElMessage.warning(error.response.data?.msg || "该供应商已经解除绑定");
        } else {
          ElMessage.error(error?.msg || "删除供应商失败，可能是参数错误或网络问题");
        }
      }
    })
    .catch(() => {});
};

// 供应商选择弹窗相关
const isSupplierModalOpen = ref(false);
const supplierSearch = ref("");

// 过滤后的供应商数据
const filteredSupplierData = computed(() => {
  if (!supplierSearch.value) {
    return allSupplierList.value;
  }
  return allSupplierList.value.filter(supplier =>
    supplier.supplierName?.toLowerCase().includes(supplierSearch.value.toLowerCase())
  );
});

const drawerRef = ref<InstanceType<typeof SupplierDrawer> | null>(null);
const openDrawerStatic = (title: string, row: Partial<Supplier.ResSupplier> = {}) => {
  // 现在只处理查看和编辑操作，新增操作通过供应商选择弹窗处理
  if (title === "新增") {
    ElMessage.info("请使用新增供应商按钮选择供应商");
    return;
  }

  const params = {
    title,
    isView: title === "查看",
    row: { ...row }
  };
  drawerRef.value?.acceptParams(params);
};

onMounted(async () => {
  await initFormData();
});

/**初始化数据 */
const initFormData = async () => {
  try {
    const res = await axios.get(baseUrl + "/api/carbonMain/getSuppliersByType", {
      params: {
        clientType: "sub", // 内部
        parentCompanyId: getParentCompanyId()
      }
    });
    if (res.data && res.data.code === 200) {
      supplierList.value = (res.data.data || []).map((item: any) => ({
        ...item,
        createTime: item.createTime ? dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss") : "--"
      }));
    } else {
      ElMessage.error(res.data.msg || "获取供应商列表失败");
    }
  } catch (e) {
    console.error(e);
    ElMessage.error("获取供应商列表失败，可能是网络问题");
  }
};

// 供应商选择弹窗方法
const openSupplierModal = async () => {
  isSupplierModalOpen.value = true;
  supplierSearch.value = "";
  try {
    // 获取当前用户信息
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = userInfo.id || 0;
    // const ifSubompany = userInfo.clientType === "sub";
    const ifSubCompany = true; // 强制获取sub类型供应商
    const res = await getAllSuppliersExceptUserIdApi({ userId, ifSubCompany });
    allSupplierList.value = Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    ElMessage({ type: "error", message: "获取所有供应商列表失败，可能是参数错误或网络问题", zIndex: 3000 });
  }
};

const closeSupplierModal = () => {
  isSupplierModalOpen.value = false;
  supplierSearch.value = "";
};

const handleAddSupplier = async (supplier: any) => {
  console.log("选择的供应商:", supplier);

  try {
    // 获取当前用户的companyId作为parentCompanyID
    const currentCompanyId = getParentCompanyId();
    if (!currentCompanyId) {
      ElMessage.error("无法获取当前用户的公司信息");
      return;
    }

    // 发送绑定请求
    const response = await axios.post(baseUrl + "/api/carbon/bindSupplier", {
      parentCompanyID: currentCompanyId, // 自己的companyID
      companyID: supplier.id // 被绑定的供应商ID
    });

    if (response.data && response.data.code === 200) {
      ElMessage({ type: "success", message: `成功绑定供应商: ${supplier.supplierName}`, zIndex: 3000 });
      closeSupplierModal(); // 绑定成功后关闭弹窗
      await initFormData(); // 刷新列表
    } else {
      const errorMsg = response.data.msg || "绑定供应商失败";
      ElMessage.error(errorMsg);
    }
  } catch (error: any) {
    console.error("绑定供应商出错:", error);
    if (axios.isAxiosError(error) && error.response) {
      if (error.response.status === 409) {
        ElMessage({ type: "warning", message: error.response.data?.msg || "该供应商已经绑定过了", zIndex: 3000 });
      } else {
        ElMessage.error(error.response.data?.msg || "绑定供应商失败");
      }
    } else {
      ElMessage.error("绑定供应商失败，可能是网络问题");
    }
  }
};
</script>
