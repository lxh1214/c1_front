<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="supplierList">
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
        <div class="dialog-footer" style="padding-top: 10px">
          <el-button @click="closeSupplierModal">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="tsx" name="supplierExternal">
import { ref, onMounted, computed } from "vue";
import { Supplier } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import axios from "axios";
import SupplierDrawer from "@/views/proTable/components/SupplierDrawer.vue";
import { CirclePlus, Delete, View, Search } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import SelectFilter from "@/components/SelectFilter/index.vue";
import { useRouter, useRoute } from "vue-router";
import { useTabsStore } from "@/stores/modules/tabs";

const supplierList = ref<Partial<Supplier.ResSupplier>[]>([]);
const allSupplierList = ref<Partial<Supplier.ResSupplier>[]>([]); // 存储所有供应商数据
const baseUrl = import.meta.env.VITE_BASE_URL;
const proTable = ref<ProTableInstance>();

const router = useRouter();
const route = useRoute();
const tabStore = useTabsStore();

// 获取总厂ID - 从localStorage中读取用户的companyID
const getParentCompanyId = () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    console.log("userInfo", userInfo);
    return userInfo.companyId;
  } catch (error) {
    console.warn("Failed to parse userInfo from localStorage:", error);
  }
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

// 过滤器数据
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
// 表格配置项
const columns: ColumnProps<Supplier.ResSupplier>[] = [
  { type: "selection", fixed: "left", width: 80 },
  {
    prop: "supplierLicense",
    label: "营业执照号码",
    search: { el: "input" }
  },
  {
    prop: "supplierName",
    label: "供应商名称",
    search: { el: "input" },
    width: 200
  },
  {
    prop: "contactName",
    label: "联系人姓名",
    search: { el: "input" }
  },
  {
    prop: "contactEmail",
    label: "联系人邮箱",
    search: { el: "input" }
  },
  {
    prop: "contactPhone",
    label: "联系人电话",
    search: { el: "input" }
  },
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
  {
    prop: "publicKey",
    label: "公钥信息",
    width: 300,
    showOverflowTooltip: true
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180,
    search: {
      el: "date-picker",
      span: 2,
      props: { type: "datetimerange", valueFormat: "YYYY-MM-DD HH:mm:ss" },
      defaultValue: ["2022-11-12 11:35:00", "2022-12-12 11:35:00"]
    }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
];

//删除
const deleteAccount = async (params: Supplier.ResSupplier) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(async () => {
      try {
        const response = await axios.post(baseUrl + "/api/carbon/deleteSupplier", {
          parentCompanyID: getParentCompanyId(),
          companyID: params.id
        });
        if (response.data && response.data.code === 200) {
          ElMessage({
            type: "success",
            message: "删除供应商成功!"
          });
          await initFormData(); // 删除成功后刷新列表
        } else {
          ElMessage.error(response.data.msg || "删除失败");
        }
      } catch (error) {
        console.error("删除供应商出错:", error);
        ElMessage.error("删除供应商失败，可能是因为参数错误或网络问题");
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

// 打开 drawer(新增、查看、编辑)
interface DrawerExpose {
  acceptParams: (params: any) => void;
}
const drawerRef = ref<DrawerExpose | null>(null);

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<Supplier.ResSupplier> = {}) => {
  // 现在只处理查看和编辑操作，新增操作通过供应商选择弹窗处理
  if (title === "新增") {
    ElMessage.info("请使用新增供应商按钮选择供应商");
    return;
  }

  // 定义静态操作
  const params = {
    title,
    isView: title === "查看",
    row: { ...row } // 静态模式下仅操作此行数据
  };

  drawerRef.value?.acceptParams(params);
};

onMounted(async () => {
  await initFormData();
});

const changeFilter = (val: typeof filterResult.value) => {
  filterResult.value = val;
  if (val.state === "internal") {
    if (route.meta.isAffix) return;
    tabStore.removeTabs(route.fullPath);
    router.push({ path: "/basicData/supplier" });
  }
};

// onMounted(() => loadData());
onMounted(async () => {
  await initFormData();
});

const initFormData = async () => {
  try {
    // 同时获取供应商数据和公钥数据
    const [suppliersResponse, publicKeysResponse] = await Promise.all([
      axios.get(baseUrl + "/api/carbonMain/getSuppliersByType", {
        params: {
          clientType: "external",
          parentCompanyId: getParentCompanyId()
        }
      }),
      axios.get(baseUrl + "/api/carbon/getAllPublicKeys", {
        params: {
          requestUserId: JSON.parse(localStorage.getItem("userInfo") || "{}").id || 0
        }
      })
    ]);

    console.log("响应数据_读取供应商列表:", suppliersResponse.data);
    console.log("响应数据_读取公钥列表:", publicKeysResponse.data);

    if (suppliersResponse.data && suppliersResponse.data.code === 200) {
      let supplierData = suppliersResponse.data.data || [];
      
      // 如果公钥数据获取成功，进行匹配
      if (publicKeysResponse.data && publicKeysResponse.data.code === 200) {
        const publicKeys = publicKeysResponse.data.data || [];
        
        // 根据企业名称匹配供应商和公钥
        supplierData = supplierData.map((supplier: any) => {
          const matchedPublicKey = publicKeys.find((key: any) => 
            key.companyName && supplier.supplierName && 
            key.companyName.includes(supplier.supplierName)
          );
          
          return {
            ...supplier,
            publicKey: matchedPublicKey ? matchedPublicKey.publicKey : "未生成公钥"
          };
        });
      }
      
      supplierList.value = supplierData;
    } else {
      const errorMsg = suppliersResponse.data.msg || "获取供应商列表失败";
      console.error("获取供应商列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取供应商列表出错:", error);
    ElMessage.error("获取供应商列表失败，可能是因为参数错误或网络问题");
  }
};

// 供应商选择弹窗方法
const openSupplierModal = async () => {
  isSupplierModalOpen.value = true;
  supplierSearch.value = "";
  // 同时获取所有供应商和公钥数据
  try {
    const [suppliersResponse, publicKeysResponse] = await Promise.all([
      axios.get(baseUrl + "/api/carbon/getAllSuppliers"),
      axios.get(baseUrl + "/api/carbon/getAllPublicKeys", {
        params: {
          requestUserId: JSON.parse(localStorage.getItem("userInfo") || "{}").id || 0
        }
      })
    ]);

    console.log("获取所有供应商数据:", suppliersResponse.data);
    console.log("获取所有公钥数据:", publicKeysResponse.data);

    if (suppliersResponse.data && suppliersResponse.data.code === 200) {
      let supplierData = suppliersResponse.data.data || [];
      
      // 如果公钥数据获取成功，进行匹配
      if (publicKeysResponse.data && publicKeysResponse.data.code === 200) {
        const publicKeys = publicKeysResponse.data.data || [];
        
        // 根据企业名称匹配供应商和公钥
        supplierData = supplierData.map((supplier: any) => {
          const matchedPublicKey = publicKeys.find((key: any) => 
            key.companyName && supplier.supplierName && 
            key.companyName.includes(supplier.supplierName)
          );
          
          return {
            ...supplier,
            publicKey: matchedPublicKey ? matchedPublicKey.publicKey : "未生成公钥"
          };
        });
      }
      
      allSupplierList.value = supplierData;
    } else {
      const errorMsg = suppliersResponse.data.msg || "获取所有供应商列表失败";
      console.error("获取所有供应商列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取所有供应商列表出错:", error);
    ElMessage.error("获取所有供应商列表失败，可能是因为网络问题");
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

<style scoped></style>
