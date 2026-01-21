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
import EquipmentDrawer from "@/views/proTable/components/EquipmentDrawer.vue";
import EquipmentProductDrawer from "./components/EquipmentProductDrawer.vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { getAllEquipmentsApi, deleteEquipmentApi } from "@/api/modules/equipment";
import dayjs from "dayjs";

const equipmentList = ref<Equipment.ResEquipment[]>();

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();
const productDrawerRef = ref<InstanceType<typeof EquipmentProductDrawer> | null>(null);

// 表格配置项
const columns: ColumnProps<Equipment.ResEquipment>[] = [
  {
    prop: "equipmentId",
    label: "序列号"
  },
  {
    prop: "equipmentName",
    label: "设备名称"
  },
  {
    prop: "ratedPower",
    label: "额定功率"
  },
  {
    prop: "functionDescription",
    label: "功能描述",
    width: 200
  },
  {
    prop: "safetyInstructions",
    label: "操作文本",
    width: 200
  },
  {
    prop: "createTime",
    label: "创建时间",
    width: 180
  },
  { prop: "operation", label: "操作", fixed: "right", width: 300 }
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

const initFormData = async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    const userId = Number(userInfo.id) || 0;
    const response = await getAllEquipmentsApi({ userId });
    equipmentList.value = response.data || [];
    // 将所有的 ratedPower 转为 Number 类型（后端可能返回字符串）
    equipmentList.value.forEach(item => {
      if (item?.ratedPower !== undefined && typeof item.ratedPower !== "number") {
        item.ratedPower = Number(item.ratedPower);
      }
    });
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

onMounted(() => {
  initFormData();
});

const refreshTable = async () => {
  await initFormData();
};
</script>
