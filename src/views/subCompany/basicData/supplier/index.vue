<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="supplierList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openSupplierModal">新增供应商</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <supplierDrawer ref="drawerRef" @refresh="initFormData" />
    <ImportExcel ref="dialogRef" />

    <!-- 供应商选择弹窗 -->
    <TableSelectDialog
      v-model:visible="isSupplierModalOpen"
      title="选择供应商"
      :data="allSupplierList"
      :columns="supplierSelectColumns"
      row-key="id"
      :searchable="true"
      :search-fields="['supplierName', 'supplierLicense', 'contactName']"
      search-placeholder="请输入供应商名称、营业执照号码或联系人姓名"
      :multiple="false"
      :hide-selection="true"
      width="1000px"
      max-height="400px"
      :show-operation-column="true"
      operation-label="操作"
      operation-width="200"
      @confirm="handleSupplierSelect"
      @cancel="closeSupplierModal"
    >
      <template #operation="{ row }">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-select v-model="supplierCategoryMap[String(row.id)]" placeholder="选择类型" size="small" style="width: 120px">
            <el-option v-for="item in supplierCategory" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-button
            type="primary"
            link
            :icon="CirclePlus"
            :disabled="!supplierCategoryMap[String(row.id)]"
            @click="handleAddSupplier(row, supplierCategoryMap[String(row.id)])"
          >
            添加
          </el-button>
        </div>
      </template>
    </TableSelectDialog>
  </div>
</template>

<script setup lang="tsx" name="supplierIndex">
import { ref, onMounted } from "vue";
import { Supplier } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import TableSelectDialog from "@/components/TableSelectDialog/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import type { TableColumn } from "@/components/TableSelectDialog/interface";
import { CirclePlus, Delete, View, EditPen } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import SupplierDrawer from "@/views/subCompany/basicData/supplier/components/SupplierDrawer.vue";
import axios from "axios";
import { deleteSupplierRelationApi, getAllSuppliersExceptUserIdApi } from "@/api/modules/supplier";
import dayjs from "dayjs";
import { supplierCategory } from "@/utils/serviceDict";

const supplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const allSupplierList = ref<Partial<Supplier.ResSupplier>[]>([]); // 存储所有供应商数据
const baseUrl = import.meta.env.VITE_BASE_URL;
const proTable = ref<ProTableInstance>();

// 供应商选择弹窗表格列配置
const supplierSelectColumns: TableColumn[] = [
  { prop: "supplierLicense", label: "营业执照号码", align: "center" },
  { prop: "supplierName", label: "供应商名称", align: "center" },
  { prop: "contactName", label: "联系人姓名", align: "center" },
  { prop: "contactEmail", label: "联系人邮箱", align: "center", tooltip: true },
  { prop: "contactPhone", label: "联系人电话", align: "center" }
];

// 主表格列
const columns: ColumnProps<Supplier.ResSupplier>[] = [
  { prop: "supplierLicense", label: "营业执照号码" },
  { prop: "supplierName", label: "供应商名称" },
  { prop: "contactName", label: "联系人姓名" },
  { prop: "contactEmail", label: "联系人邮箱" },
  { prop: "contactPhone", label: "联系人电话" },
  {
    prop: "supplierCategory",
    label: "供应商类型",
    enum: supplierCategory,
    width: 140
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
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
const supplierCategoryMap = ref<Record<string | number, number>>({});

const drawerRef = ref<InstanceType<typeof SupplierDrawer> | null>(null);
const openDrawerStatic = (title: string, row: Partial<Supplier.ResSupplier> = {}) => {
  const parentCompanyId = getParentCompanyId();
  if (!parentCompanyId && title !== "查看") {
    ElMessage.error("无法获取当前用户的公司信息");
    return;
  }

  const params = {
    title,
    isView: title === "查看",
    row: { ...row, parentCompanyId }
  };
  drawerRef.value?.acceptParams(params);
};

onMounted(async () => {
  await initFormData();
});

/**初始化数据 */
const initFormData = async () => {
  try {
    const parentCompanyId = getParentCompanyId();
    if (!parentCompanyId) return;

    const res = await axios.get(baseUrl + "/api/carbonMain/getSuppliersByType", {
      params: {
        parentCompanyId: parentCompanyId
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
  supplierCategoryMap.value = {}; // 重置类型选择
  try {
    // 获取当前用户信息
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = userInfo.id || 0;
    // 获取所有未绑定的供应商
    const res = await getAllSuppliersExceptUserIdApi({ userId, ifSubCompany: false });
    allSupplierList.value = Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    ElMessage({ type: "error", message: "获取所有供应商列表失败，可能是参数错误或网络问题", zIndex: 3000 });
  }
};

const closeSupplierModal = () => {
  isSupplierModalOpen.value = false;
  supplierCategoryMap.value = {}; // 清空类型选择
};

// 处理供应商选择确认
const handleSupplierSelect = (selected: any) => {
  const category = supplierCategoryMap.value[String(selected.id)];
  if (selected && category) {
    handleAddSupplier(selected, category);
  } else {
    ElMessage.warning("请先选择供应商类型");
  }
};

const handleAddSupplier = async (supplier: any, category?: number) => {
  if (!category) {
    ElMessage.warning("请先选择供应商类型");
    return;
  }

  try {
    // 获取当前用户的companyId作为parentCompanyID
    const currentCompanyId = getParentCompanyId();
    if (!currentCompanyId) {
      ElMessage.error("无法获取当前用户的公司信息");
      return;
    }

    // 发送绑定请求
    const response = await axios.post(baseUrl + "/api/carbon/bindSupplier", {
      parentCompanyID: currentCompanyId,
      companyID: supplier.id,
      supplierCategory: category
    });

    if (response.data && response.data.code === 200) {
      ElMessage({ type: "success", message: `成功绑定供应商: ${supplier.supplierName}`, zIndex: 3000 });
      // 从列表中移除已绑定的供应商
      allSupplierList.value = allSupplierList.value.filter(item => item.id !== supplier.id);
      delete supplierCategoryMap.value[String(supplier.id)];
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
