<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="orgList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openOrganizationModal">新增供应商关联</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="Delete" @click="deleteOrganization(scope.row)">删除该关联</el-button>
      </template>
    </ProTable>
    <organizationDrawer ref="drawerRef" @refresh="initFormData" />
    <ImportExcel ref="dialogRef" />

    <!-- 供应商选择弹窗 -->
    <TableSelectDialog
      v-model:visible="isOrgModalOpen"
      title="选择组织"
      :data="allOrgList"
      :columns="orgSelectColumns"
      row-key="id"
      :searchable="true"
      :search-fields="['name', 'license', 'contactName']"
      search-placeholder="请输入组织名称、营业执照号码或联系人姓名"
      :multiple="false"
      :hide-selection="true"
      width="1000px"
      max-height="400px"
      :show-operation-column="true"
      operation-label="操作"
      operation-width="200"
      @cancel="closeOrganizationModal"
    >
      <template #operation="{ row }">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-select v-model="orgCategoryMap[String(row.id)]" placeholder="选择类型" size="small" style="width: 120px">
            <el-option v-for="item in orgCategory" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-button
            type="primary"
            link
            :icon="CirclePlus"
            :disabled="!orgCategoryMap[String(row.id)]"
            @click="handleAddOrganization(row, orgCategoryMap[String(row.id)])"
          >
            添加
          </el-button>
        </div>
      </template>
      <template #footer>
        <el-button type="primary" @click="closeOrganizationModal">关闭</el-button>
      </template>
    </TableSelectDialog>
  </div>
</template>

<script setup lang="tsx" name="supplierIndex">
import { ref, onMounted } from "vue";
import { Organization } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import TableSelectDialog from "@/components/TableSelectDialog/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import type { TableColumn } from "@/components/TableSelectDialog/interface";
import { CirclePlus, Delete, View, EditPen } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import OrganizationDrawer from "@/views/subCompany/basicData/organization/components/OrganizationDrawer.vue";
import {
  getUnboundOrganizationsApi,
  getBoundOrganizationsApi,
  deleteOrganizationRelationApi,
  bindOrganizationApi
} from "@/api/modules/organization";
import { orgCategory } from "@/utils/serviceDict";
import { useUserStore } from "@/stores/modules/user";

// 绑定供应商列表
const orgList = ref<Partial<Organization.ResOrgRelation>[]>([]);
// 未绑定供应商选择列表
const allOrgList = ref<Partial<Organization.ResOrganization>[]>([]);
const proTable = ref<ProTableInstance>();
const userStore = useUserStore();

// 供应商选择弹窗表格列配置
const orgSelectColumns: TableColumn[] = [
  { prop: "license", label: "营业执照号码", align: "center" },
  { prop: "name", label: "供应商名称", align: "center" },
  { prop: "contactName", label: "联系人姓名", align: "center" },
  { prop: "contactEmail", label: "联系人邮箱", align: "center", tooltip: true },
  { prop: "contactPhone", label: "联系人电话", align: "center" }
];

// 主表格列
const columns: ColumnProps<Organization.ResOrgRelation>[] = [
  { prop: "license", label: "营业执照号码" },
  { prop: "name", label: "组织名称" },
  { prop: "contactName", label: "联系人姓名" },
  { prop: "contactEmail", label: "联系人邮箱" },
  { prop: "contactPhone", label: "联系人电话" },
  {
    prop: "parentCategory",
    label: "供应商类型",
    enum: orgCategory,
    width: 140
  },
  { prop: "operation", label: "操作", fixed: "right", width: 280 }
];

//删除
const deleteOrganization = async (params: Organization.ResOrgRelation) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      const organizationId = userStore.userInfo.organizationId;
      const parentOrgId = params.id;
      if (!organizationId || !parentOrgId) {
        ElMessage.error("参数缺失，无法删除");
        return;
      }
      try {
        await deleteOrganizationRelationApi({
          organizationId: String(organizationId),
          parentOrganizationId: String(parentOrgId)
        });
        ElMessage({ type: "success", message: "删除供应商关系成功!", zIndex: 3000 });
        await initFormData();
      } catch (error: any) {
        console.error("删除供应商关系失败:", error);
        ElMessage.error(error?.msg || "删除供应商失败，可能是网络问题");
      }
    })
    .catch(() => {});
};

// 供应商选择弹窗相关
const isOrgModalOpen = ref(false);
const orgCategoryMap = ref<Record<string | number, number>>({});

const drawerRef = ref<InstanceType<typeof OrganizationDrawer> | null>(null);
const openDrawerStatic = (title: string, row: Partial<Organization.ResOrgRelation> = {}) => {
  const params = {
    title,
    isView: title === "查看",
    row: row
  };
  drawerRef.value?.acceptParams(params);
};

onMounted(async () => {
  await initFormData();
});

/**初始化数据 */
const initFormData = async () => {
  try {
    const organizationId = userStore.userInfo.organizationId || "";
    if (!organizationId) return;
    const res = await getBoundOrganizationsApi(organizationId);
    if (res.data) {
      orgList.value = res.data;
    }
  } catch (e) {
    console.error(e);
    ElMessage.error("获取供应商列表失败，可能是网络问题");
  }
};

// 供应商选择弹窗方法
const openOrganizationModal = async () => {
  isOrgModalOpen.value = true;
  orgCategoryMap.value = {};
  try {
    // 获取当前用户组织
    const organizationId = userStore.userInfo.organizationId || "";
    // 获取所有未绑定的供应商
    const res = await getUnboundOrganizationsApi(organizationId);
    allOrgList.value = Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    ElMessage({ type: "error", message: "获取所有组织列表失败，可能是参数错误或网络问题", zIndex: 3000 });
  }
};

const closeOrganizationModal = () => {
  isOrgModalOpen.value = false;
  orgCategoryMap.value = {}; // 清空类型选择
};

const handleAddOrganization = async (supplier: Partial<Organization.ResOrganization>, category?: number) => {
  if (!category) {
    ElMessage.warning("请先选择供应商类型");
    return;
  }

  try {
    const organizationId = userStore.userInfo.organizationId;
    if (!organizationId) {
      ElMessage.error("未找到当前登录用户的组织信息");
      return;
    }

    const res = await bindOrganizationApi({
      organizationId: String(organizationId),
      parentOrganizationId: String(supplier.id),
      parentCategory: category
    });

    if (res.code === 200) {
      ElMessage({ type: "success", message: `成功绑定供应商: ${supplier.name}`, zIndex: 3000 });
      // 从未绑定列表中移除该项
      allOrgList.value = allOrgList.value.filter(item => item.id !== supplier.id);
      delete orgCategoryMap.value[String(supplier.id)];
      // 刷新已绑定列表
      await initFormData();
    }
  } catch (error: any) {
    console.error("绑定供应商出错:", error);
    ElMessage.error(error?.msg || "添加供应商失败，可能是网络问题");
  }
};
</script>
