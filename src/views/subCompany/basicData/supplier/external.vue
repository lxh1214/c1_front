<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="supplierList">
      <template #tableHeader>
        <SelectFilter :data="filterData" @change="changeFilter" :default-values="filterResult" />
        <el-button type="primary" :icon="CirclePlus" @click="openSupplierModal">新增供应商</el-button>
      </template>
      <template #expand="scope">{{ scope.row }}</template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <!-- 编辑功能暂时禁用 <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button> -->
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <supplierDrawer ref="drawerRef" @refresh="initFormData" />

    <!-- 选择供应商弹窗 -->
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
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', height: '50px', fontWeight: 600 }"
        :cell-style="{ height: '45px' }"
      >
        <el-table-column prop="supplierLicense" label="营业执照号码" align="center" width="180" />
        <el-table-column prop="supplierName" label="供应商名称" align="center" width="200" />
        <el-table-column prop="contactName" label="联系人姓名" align="center" width="120" />
        <el-table-column prop="contactEmail" label="联系人邮箱" align="center" width="180" show-overflow-tooltip />
        <el-table-column prop="contactPhone" label="联系人电话" align="center" width="140" />
        <el-table-column prop="publicKey" label="公钥信息" align="center" width="300" show-overflow-tooltip />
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
        <div class="dialog-footer" style="padding-top: 10px"><el-button @click="closeSupplierModal">取消</el-button></div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="tsx" name="supplierExternalBasic">
import { ref, onMounted, computed } from "vue";
import { Supplier } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import SupplierDrawer from "@/views/subCompany/basicData/supplier/components/SupplierDrawer.vue";
import SelectFilter from "@/components/SelectFilter/index.vue";
import axios from "axios";
import { CirclePlus, Delete, View, Search } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { useRouter, useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";

const supplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const allSupplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const baseUrl = import.meta.env.VITE_BASE_URL;
const proTable = ref<ProTableInstance>();

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();

const getParentCompanyId = () => {
  try {
    const u = JSON.parse(localStorage.getItem("userInfo") || "{}");
    return u.companyId;
  } catch {}
};

// 过滤器
const filterResult = ref({ state: "external" });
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

const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "internal") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({ path: "/subCompany/basicData/supplier" });
  }
};

// 列
const columns: ColumnProps<Supplier.ResSupplier>[] = [
  { type: "selection", fixed: "left", width: 80 },
  { prop: "supplierLicense", label: "营业执照号码", search: { el: "input" } },
  { prop: "supplierName", label: "供应商名称", search: { el: "input" }, width: 200 },
  { prop: "contactName", label: "联系人姓名", search: { el: "input" } },
  { prop: "contactEmail", label: "联系人邮箱", search: { el: "input" } },
  { prop: "contactPhone", label: "联系人电话", search: { el: "input" } },
  {
    prop: "clientType",
    label: "供应商类型",
    enum: [
      { label: "外部供应商", value: "external" },
      { label: "内部供应商", value: "sub" }
    ],
    search: { el: "select" },
    width: 120
  },
  { prop: "publicKey", label: "公钥信息", width: 300, showOverflowTooltip: true },
  { prop: "createTime", label: "创建时间", width: 180 },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
];

// 删除
const deleteAccount = async (row: Supplier.ResSupplier) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  }).then(async () => {
    try {
      const res = await axios.post(baseUrl + "/api/carbon/deleteSupplier", {
        parentCompanyID: getParentCompanyId(),
        companyID: row.id
      });
      if (res.data && res.data.code === 200) {
        ElMessage({ type: "success", message: "删除供应商成功!", zIndex: 3000 });
        await initFormData();
      } else ElMessage.error(res.data.msg || "删除失败");
    } catch (e) {
      ElMessage.error("删除失败");
    }
  });
};

// Drawer
interface DrawerExpose {
  acceptParams: (p: any) => void;
}
const drawerRef = ref<DrawerExpose | null>(null);
const openDrawerStatic = (title: string, row: Partial<Supplier.ResSupplier> = {}) => {
  if (title === "新增") {
    ElMessage.info("请使用新增按钮");
    return;
  }
  drawerRef.value?.acceptParams({ title, isView: title === "查看", row: { ...row } });
};

// 弹窗
const isSupplierModalOpen = ref(false);
const supplierSearch = ref("");
const filteredSupplierData = computed(() =>
  supplierSearch.value
    ? allSupplierList.value.filter(s => s.supplierName?.toLowerCase().includes(supplierSearch.value.toLowerCase()))
    : allSupplierList.value
);

const openSupplierModal = async () => {
  isSupplierModalOpen.value = true;
  supplierSearch.value = "";
  try {
    const res = await axios.get(baseUrl + "/api/carbon/getAllSuppliers");
    if (res.data && res.data.code === 200) allSupplierList.value = res.data.data || [];
    else ElMessage({ type: "error", message: res.data.msg || "获取所有供应商列表失败", zIndex: 3000 });
  } catch {
    ElMessage({ type: "error", message: "获取所有供应商列表失败，可能是网络问题", zIndex: 3000 });
  }
};
const closeSupplierModal = () => {
  isSupplierModalOpen.value = false;
  supplierSearch.value = "";
};

const handleAddSupplier = async (supplier: any) => {
  const pid = getParentCompanyId();
  if (!pid) {
    ElMessage({ type: "error", message: "无法获取公司信息", zIndex: 3000 });
    return;
  }
  try {
    const r = await axios.post(baseUrl + "/api/carbon/bindSupplier", { parentCompanyID: pid, companyID: supplier.id });
    if (r.data && r.data.code === 200) {
      ElMessage({ type: "success", message: `成功绑定供应商: ${supplier.supplierName}`, zIndex: 3000 });
      closeSupplierModal();
      await initFormData();
    } else ElMessage({ type: "error", message: r.data.msg || "绑定失败", zIndex: 3000 });
  } catch (err: any) {
    if (axios.isAxiosError(err) && err.response && err.response.status === 409) {
      ElMessage({ type: "warning", message: err.response.data?.msg || "该供应商已经绑定过了", zIndex: 3000 });
    } else ElMessage({ type: "error", message: "绑定失败", zIndex: 3000 });
  }
};

onMounted(() => initFormData());
async function initFormData() {
  try {
    const res = await axios.get(baseUrl + "/api/carbonMain/getSuppliersByType", {
      params: { clientType: "external", parentCompanyId: getParentCompanyId() }
    });
    if (res.data && res.data.code === 200) supplierList.value = res.data.data || [];
    else ElMessage({ type: "error", message: res.data.msg || "获取失败", zIndex: 3000 });
  } catch {
    ElMessage({ type: "error", message: "获取失败", zIndex: 3000 });
  }
}
</script>

<style scoped></style>
