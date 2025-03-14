<template>
  <div class="table-box">
    <ProTable ref="proTable" title="产品列表" :columns="columns" :data="PCFrequestList_out">
      <!-- Expand -->
      <template #expand="scope">
        {{ scope.row }}
      </template>
      <template #operation="scope">
        <el-button type="primary" link :icon="Check" @click="showDialog(scope.row)">接受</el-button>
        <el-button type="primary" link :icon="Close" @click="deleteRequest(scope.row)">拒绝</el-button>
      </template>
    </ProTable>
    <DialogComponent ref="PCFinputRef" @submit="handleSubmit" />
    <ProductDrawer ref="drawerRef" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="ts" name="useProTable">
import { ref, computed, onMounted } from "vue";
import { PCFrequest, Project, Material, Product } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { Close, Check } from "@element-plus/icons-vue";
import { MPpairList, userList, supplierList } from "@/assets/mock/mockData";
import { ElMessageBox, ElMessage } from "element-plus";
import {
  getPCFrequestListData,
  setPCFrequestListData,
  getProjectData,
  setProjectData,
  getMaterialListData,
  getProductListData
} from "@/utils/localStorageHandler";
import ProductDrawer from "@/views/proTable/components/ProductDrawer.vue";
import DialogComponent from "./components/DialogComponent.vue"; // 根据你的目录结构调整
const PCFinputRef = ref<InstanceType<typeof DialogComponent> | null>(null);
const userName = ref("");
const proTable = ref<ProTableInstance>();
const fetchedPCFrequestList = ref<Partial<PCFrequest.ResPCFrequest>[]>([]);
const fetchedProjectList = ref<Partial<Project.ResProject>[]>([]);
const materialList = ref<Partial<Material.ResMaterial>[]>([]);
const productList = ref<Partial<Product.ResProduct>[]>([]);
onMounted(() => {
  // 初始化登录者信息
  fetchedPCFrequestList.value = getPCFrequestListData();
  fetchedProjectList.value = getProjectData();
  materialList.value = getMaterialListData(); // 从本地存储加载材料列表
  productList.value = getProductListData(); // 添加这行，从localStorage获取产品列表
  const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
  if (userInfo.userName) {
    userName.value = userInfo.userName;
  }
});

/**显示弹窗 */
const showDialog = (row: any) => {
  if (PCFinputRef.value) {
    PCFinputRef.value.openDialog(row);
  } else {
    console.error("dialogRef.value 为空，组件可能未挂载");
  }
};

const PCFrequestList_out = computed(() => {
  return fetchedPCFrequestList.value.filter(item => item.endUser === userName.value);
});

// 表格配置项
const columns: ColumnProps<PCFrequest.ResPCFrequest>[] = [
  { type: "selection", fixed: "left", width: 80 }, // 多选列
  {
    prop: "MPpairId",
    label: "申请PCF产品",
    width: 180,
    render: row => {
      // 根据 MPpairId 和 productId 查找产品名称
      const mppair = MPpairList.value.find(item => item.id === row.row.MPpairId);
      if (mppair) {
        const product = productList.value.find(item => item.id === mppair.productId);
        return product ? product.productName || "产品名显示异常" : "未找到产品"; // 确保返回一个字符串
      }
      return "MPpair异常"; // 确保返回一个字符串
    }
  },
  {
    prop: "startUser",
    label: "所属单位",
    search: { el: "input" }, // 搜索框
    render: row => {
      // 根据 productId 查找产品名称
      const user = userList.value.find(item => item.userName === row.row.startUser);
      if (user) {
        const product = supplierList.value.find(item => item.id === user.companyID);
        return product ? product.supplierName || "单位信息显示异常" : "未找到单位"; // 确保返回一个字符串
      }
      return "MPpair异常"; // 确保返回一个字符串
    }
  },
  {
    prop: "startUser",
    label: "联系人",
    render: row => {
      // 根据 productId 查找产品名称
      const user = userList.value.find(item => item.userName === row.row.startUser);
      if (user) {
        const product = supplierList.value.find(item => item.id === user.companyID);
        return product ? product.contactName || "信息显示异常" : "未找到"; // 确保返回一个字符串
      }
      return "MPpair异常"; // 确保返回一个字符串
    }
  },
  {
    prop: "startUser",
    label: "联系方式",
    search: { el: "input" }, // 搜索框
    render: row => {
      // 根据 productId 查找产品名称
      const user = userList.value.find(item => item.userName === row.row.startUser);
      if (user) {
        const product = supplierList.value.find(item => item.id === user.companyID);
        return product ? product.contactPhone || "单位信息显示异常" : "未找到单位"; // 确保返回一个字符串
      }
      return "MPpair异常"; // 确保返回一个字符串
    }
  },
  {
    prop: "requestTime",
    label: "计算时间",
    width: 400,
    search: {
      el: "date-picker", // 日期选择器
      span: 2,
      props: { type: "datetimerange", valueFormat: "YYYY-MM-DD HH:mm:ss" }, // 配置为时间区间
      defaultValue: ["2023-01-01 00:00:00", "2023-12-31 23:59:59"]
    }
  },
  { prop: "operation", label: "操作", fixed: "right", width: 200 } // 操作列
];

function handleSubmit(data: number, row: any) {
  try {
    // 删除PCFrequest内容
    let MP = MPpairList.value.find(node => node.id === row.MPpairId)!;
    fetchedPCFrequestList.value = fetchedPCFrequestList.value.filter(
      item => !(item.projectId === row.projectId && item.MPpairId === MP.id)
    );
    // 修改project内部信息
    const project = computed(() => fetchedProjectList.value.find(item => item.id === row.projectId));
    let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === MP.materialId)!;
    PCF.status = 2;
    PCF.PCF = data;
    // 设置缓存
    let pcfList = JSON.parse(localStorage.getItem(`PCF_values_${project.value!.id}`) || "[]");
    const material = materialList.value.find(item => item.id === MP.materialId);
    const obj = { material_ID: MP.materialId, material_Name: material?.materialName, PCFvalue: data };
    const existingIndex = pcfList.findIndex(
      item => item.material_ID === obj.material_ID && item.material_Name === obj.material_Name
    );

    if (existingIndex !== -1) {
      // 如果找到相同的项，则更新其 PCFvalue
      pcfList[existingIndex].PCFvalue = obj.PCFvalue;
    } else {
      // 如果未找到，则插入新数据
      pcfList.push(obj);
    }
    localStorage.setItem(`PCF_values_${project.value!.id}`, JSON.stringify(pcfList));
    setPCFrequestListData(fetchedPCFrequestList.value);
    setProjectData(fetchedProjectList.value);
    ElMessage({
      type: "success",
      message: "提交成功!"
    });
  } catch (error) {
    console.error("提交失败:", error);
  }
}

//拒绝
const deleteRequest = (row: any) => {
  ElMessageBox.confirm("是否拒绝请求?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
    draggable: true
  }).then(() => {
    try {
      // 删除PCFrequest内容
      let MP = MPpairList.value.find(node => node.id === row.MPpairId)!;
      fetchedPCFrequestList.value = fetchedPCFrequestList.value.filter(
        item => !(item.projectId === row.projectId && item.MPpairId === MP.id)
      );
      // 修改project内部信息
      const project = computed(() => fetchedProjectList.value.find(item => item.id === row.projectId));
      let PCF = project.value!.outPCFs!.find(item => item.outMaterialID === MP.materialId)!;
      PCF.status = 3;
      setPCFrequestListData(fetchedPCFrequestList.value);
      setProjectData(fetchedProjectList.value);
      ElMessage({
        type: "success",
        message: "操作成功!"
      });
    } catch (error) {
      console.error("提交失败:", error);
    }
  });
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof ProductDrawer> | null>(null);
</script>
<style scoped>
/* 隐藏数字输入框右侧的调整按钮 */
.el-input[type="number"]::-webkit-outer-spin-button,
.el-input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.el-input[type="number"] {
  -moz-appearance: textfield;
}
</style>
