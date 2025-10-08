<template>
  <el-dialog v-model="dialogVisible" title="从数据库导入" width="50%">
    <div class="search-bar">
      <el-input v-model="searchKeyword" placeholder="请输入关键词" style="width: 300px; margin-right: 10px" />
      <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
    </div>
    <el-table v-loading="loading" :data="tableData" style="width: 100%; margin-top: 20px" border max-height="400">
      <el-table-column prop="name" label="名称" />
      <el-table-column prop="classific" label="类型" />
      <el-table-column prop="refYear" label="参考年份" />
      <el-table-column label="详情" width="100">
        <template #default="scope">
          <el-button type="primary" link @click="handleSelect(scope.row)">查看详情</el-button>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100">
        <template #default="scope">
          <el-button type="primary" link @click="handleAdd(scope.row)">添加流</el-button>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
      </span>
    </template>
  </el-dialog>
  <XmlDetailDialog ref="xmlDetailDialogRef" />
</template>

<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import axios from "axios";
import XmlDetailDialog from "./XmlDetailDialog.vue";

const dialogVisible = ref(false);
const searchKeyword = ref("");
const tableData = ref<any[]>([]);
const loading = ref(false);
const baseUrl = import.meta.env.VITE_BASE_URL;
const xmlDetailDialogRef = ref<InstanceType<typeof XmlDetailDialog> | null>(null);
// 选择了某张图第几个节点
const selectedNodeIdRef = ref<string | null>(null);
// 材料id，也即flow_chart中的object_id
const materialIdRef = ref<string | null>(null);
const projectIdRef = ref<string | null>(null);

const emit = defineEmits<{
  (e: "insert-success", payload: any): void
}>();

const openDialog = (id:string, materialId:string, projectId:string) => {
  dialogVisible.value = true;
  searchKeyword.value = "";
  tableData.value = [];
  selectedNodeIdRef.value = id;
  materialIdRef.value = materialId;
  projectIdRef.value = projectId;
};

const handleSearch = async () => {
  if (!searchKeyword.value) {
    ElMessage.warning("请输入搜索关键词");
    return;
  }
  loading.value = true;
  try {
    const response = await axios.get(baseUrl + "/api/carbon/getLCIProcessByName?name=" + searchKeyword.value);
    if (response.data && response.data.code === 200) {
      ElMessage.success("搜索成功");
      tableData.value = response.data.data;
    } else {
      // 处理后端返回的错误信息
      const errorMsg = response.data.msg || "获取碳排因子列表失败";
      console.error("获取碳排因子列表错误:", errorMsg);
      ElMessage.error(errorMsg);
    }
  } catch (error) {
    console.error("搜索失败:", error);
    ElMessage.error("搜索失败");
  } finally {
    loading.value = false;
  }
};

const handleSelect = async (row: any) => {
  if (!row.uuid) {
    ElMessage.warning("行数据缺少 UUID，无法查询详情");
    return;
  }
  xmlDetailDialogRef.value.openDialog(row.uuid);
};

const handleAdd = async (row: any) => {
  if (!row?.uuid) {
    ElMessage.warning("行数据缺少 UUID，无法获取输出流");
    return;
  }
  try {
    const resp = await axios.get(
      `${baseUrl}/api/carbon/getLCIFlow?uuid=${encodeURIComponent(row.uuid)}&nodeId=${selectedNodeIdRef.value}&materialId=${materialIdRef.value}&projectId=${projectIdRef.value}`
    );
    // 后端成功：HTTP 200 且业务 code === 200
    if (resp.status === 200 && resp.data?.code === 200) {
      ElMessage.success("查找成功");
      console.log(resp.data);
      dialogVisible.value = false; // 关闭弹窗
      emit("insert-success", {
        api: "getLCIFlow",
        params: {
          uuid: row.uuid,
          nodeId: selectedNodeIdRef.value,
          materialId: materialIdRef.value,
          projectId: projectIdRef.value
        },
        data: resp.data // 业务返回
      });
    } else {
      ElMessage.error(resp.data?.msg || "查找失败");
    }
  } catch (err) {
    console.error("获取输出流失败:", err);
    ElMessage.error("查找失败");
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
}
</style>
