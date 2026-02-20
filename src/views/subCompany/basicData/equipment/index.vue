<template>
  <div class="table-box">
    <ProTable ref="proTable" title="设备列表" :columns="columns" :data="equipmentList" :pagination="false">
      <!-- 表格 header 按钮 -->
      <template #tableHeader>
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增设备</el-button>
      </template>
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="View" @click="openDrawerStatic('查看', scope.row)">查看</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openDrawerStatic('编辑', scope.row)">编辑</el-button>
        <el-button type="primary" link :icon="EditPen" @click="openProductDrawer(scope.row)">关联产品</el-button>
        <!-- <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button> -->
        <el-button type="primary" link :icon="Delete" @click="deleteAccount(scope.row)">删除</el-button>
      </template>
    </ProTable>
    <EquipmentDrawer ref="drawerRef" @refresh="refreshTable" />
    <EquipmentProductDrawer ref="productDrawerRef" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Equipment } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View } from "@element-plus/icons-vue";
import EquipmentDrawer from "./components/EquipmentDrawer.vue";
import EquipmentProductDrawer from "./components/EquipmentProductDrawer.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { getEquipmentsByOrgApi, deleteEquipmentApi } from "@/api/modules/equipment";
import { useUserStore } from "@/stores/modules/user";
import dayjs from "dayjs";

const equipmentList = ref<Equipment.ResEquipment[]>();

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();
const productDrawerRef = ref<InstanceType<typeof EquipmentProductDrawer> | null>(null);
const userStore = useUserStore();

// 表格配置项
const columns: ColumnProps<Equipment.ResEquipment>[] = [
  {
    prop: "id",
    label: "序列号",
    width: 100
  },
  {
    prop: "equipmentName",
    label: "设备名称"
  },
  {
    prop: "manufacturer",
    label: "制造商"
  },
  {
    prop: "ratedPower",
    label: "额定功率(kW)"
  },
  {
    prop: "workingPower",
    label: "工作功率(kW)"
  },
  {
    prop: "idlePower",
    label: "待机功率(kW)"
  },
  {
    prop: "capacity",
    label: "设备容量"
  },
  {
    prop: "functionDescription",
    label: "功能描述",
    width: 200
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 330 }
];

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof EquipmentDrawer> | null>(null);

const openDrawerStatic = (title: string, row: Partial<Equipment.ResEquipment> = {}) => {
  const params = {
    title,
    isView: title === "查看",
    row: { ...row }
  };
  drawerRef.value?.acceptParams(params);
};

const openProductDrawer = (row: Equipment.ResEquipment) => {
  productDrawerRef.value?.acceptParams({
    equipmentId: Number(row.id),
    equipmentName: row.equipmentName
  });
};

onMounted(async () => {
  await initFormData();
});

const initFormData = async () => {
  try {
    const organizationId = userStore.userInfo.organizationId;
    const response = await getEquipmentsByOrgApi({ organizationId });
    equipmentList.value = response.data || [];
    equipmentList.value = equipmentList.value.map((item: any) => ({
      ...item,
      createTime: item.createTime ? dayjs(item.createTime).format("YYYY-MM-DD HH:mm:ss") : "--"
    }));
  } catch (error) {
    equipmentList.value = [];
  }
};

const deleteAccount = async (params: Equipment.ResEquipment) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  })
    .then(async () => {
      try {
        await deleteEquipmentApi({ id: params.id });
        ElMessage.success("删除设备成功!");
        await initFormData();
      } catch (error) {
        console.log(error);
      }
    })
    .catch(() => {
      // 用户取消了操作
    });
};

const refreshTable = async () => {
  await initFormData();
};
</script>
