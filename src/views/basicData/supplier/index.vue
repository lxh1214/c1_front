<template>
  <div class="table-box">
    <ProTable ref="proTable" title="供应商列表" :columns="columns" :data="supplierList">
      <!-- 表格 header 按钮 -->
      <template #tableHeader="scope">
        <el-button type="primary" :icon="CirclePlus" @click="openDrawerStatic('新增')">新增供应商</el-button>
        <el-button type="danger" :icon="Delete" plain @click="batchDelete(scope.selectedListIds)" :disabled="!scope.isSelected">
          批量删除供应商
        </el-button>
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
    <supplierDrawer ref="drawerRef" />
    <ImportExcel ref="dialogRef" />
  </div>
</template>

<script setup lang="tsx" name="useProTable">
import { ref, onMounted } from "vue";
import { Supplier } from "@/api/interface";
import ProTable from "@/components/ProTable/index.vue";
import ImportExcel from "@/components/ImportExcel/index.vue";
import { ProTableInstance, ColumnProps } from "@/components/ProTable/interface";
import { CirclePlus, Delete, EditPen, View } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import SupplierDrawer from "@/views/proTable/components/SupplierDrawer.vue";
import axios from "axios";
const supplierList = ref();
const baseUrl = import.meta.env.VITE_BASE_URL;
// const router = useRouter();

// 跳转详情页
// const toDetail = () => {
//   router.push(`/proTable/useProTable/detail/${Math.random().toFixed(3)}?params=detail-page`);
// };

// 获取 ProTable 元素，调用其获取刷新数据方法（还能获取到当前查询参数，方便导出携带参数）
const proTable = ref<ProTableInstance>();

// 如果表格需要初始化请求参数，直接定义传给 ProTable(之后每次请求都会自动带上该参数，此参数更改之后也会一直带上，改变此参数会自动刷新表格数据)
// const initParam = reactive({ type: 1 });

// dataCallback 是对于返回的表格数据做处理，如果你后台返回的数据不是 list && total && pageNum && pageSize 这些字段，那么你可以在这里进行处理成这些字段
// 或者直接去 hooks/useTable.ts 文件中把字段改为你后端对应的就行
// const dataCallback = (data: any) => {
//   console.log("表格回调数据：", data); // 调试返回的数据
//   return {
//     list: data.list,
//     total: data.total,
//     pageNum: data.pageNum,
//     pageSize: data.pageSize
//   };
// };

// 如果你想在请求之前对当前请求参数做一些操作，可以自定义如下函数：params 为当前所有的请求参数（包括分页），最后返回请求列表接口
// 默认不做操作就直接在 ProTable 组件上绑定	:requestApi="getUserList"
// const getTableList = (params: any) => {
//   let newParams = JSON.parse(JSON.stringify(params));
//   newParams.createTime && (newParams.startTime = newParams.createTime[0]);
//   newParams.createTime && (newParams.endTime = newParams.createTime[1]);
//   delete newParams.createTime;
//   return getUserList(newParams);
// };

// 页面按钮权限（按钮权限既可以使用 hooks，也可以直接使用 v-auth 指令，指令适合直接绑定在按钮上，hooks 适合根据按钮权限显示不同的内容）

// 自定义渲染表头（使用tsx语法）
// const headerRender = (scope: HeaderRenderScope<User.ResUserList>) => {
//   return (
//     <el-button type="primary" onClick={() => ElMessage.success("我是通过 tsx 语法渲染的表头")}>
//       {scope.column.label}
//     </el-button>
//   );
// };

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

// 删除信息后端api
// const deleteAccount = async (params: User.ResUserList) => {
//   await useHandleData(deleteUser, { id: [params.id] }, `删除【${params.username}】用户`);
//   proTable.value?.getTableList();
// };

//删除静态数组
const deleteAccount = async (params: Supplier.ResSupplier) => {
  ElMessageBox.confirm("是否删除该项?", "温馨提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning", // 使用字符串形式的类型
    draggable: true
  })
    .then(() => {
      // 行索引
      const index = supplierList.value.findIndex(item => item.id === params.id);
      if (index !== -1) {
        // 删除指定的行
        supplierList.value.splice(index, 1);
        ElMessage({
          type: "success",
          message: "删除供应商成功!"
        });
      }
    })
    .catch(() => {
      // 如果用户取消了操作，则不做任何处理
    });
};

// 批量删除信息api
// const batchDelete = async (id: string[]) => {
//   await useHandleData(deleteUser, { id }, "删除所选用户信息");
//   proTable.value?.clearSelection();
//   proTable.value?.getTableList();
// };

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
        const index = supplierList.value.findIndex(item => item.id === id);
        if (index !== -1) {
          supplierList.value.splice(index, 1);
        }
      });
      ElMessage({
        type: "success",
        message: "批量删除供应商成功!"
      });
      proTable.value?.clearSelection();
    })
    .catch(() => {});
};

// 打开 drawer(新增、查看、编辑)
const drawerRef = ref<InstanceType<typeof SupplierDrawer> | null>(null);
// const openDrawer = (title: string, row: Partial<User.ResUserList> = {}) => {
//   const params = {
//     title,
//     isView: title === "查看",
//     row: { ...row },
//     api: title === "新增" ? addUser : title === "编辑" ? editUser : undefined,
//     getTableList: proTable.value?.getTableList
//   };
//   drawerRef.value?.acceptParams(params);
// };

// 静态方法（操作静态数组）
const openDrawerStatic = (title: string, row: Partial<Supplier.ResSupplier> = {}) => {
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

/**初始化数据 */
const initFormData = async () => {
  try {
    //数据库
    const response = await axios.get(baseUrl + "/api/carbon/getAllSuppliers");
    console.log("响应数据_读取供应商列表:", response.data);
    if (response.data && response.data.code === 200) {
      supplierList.value = response.data.data;
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取供应商列表失败";
      console.error("获取供应商列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("获取供应商列表出错:", error);
    ElMessage.error("获取供应商列表失败，可能是因为参数错误或网络问题");
  }
};
</script>
