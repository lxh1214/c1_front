<template>
  <el-dialog v-model="dialogVisible" title="数据详情" width="80%" top="5vh" @close="clearIframe" :close-on-click-modal="false">
    <!-- 使用 iframe 来渲染外部 URL 页面 -->
    <iframe :src="iframeSrc" class="render-frame" frameborder="0"></iframe>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">关闭</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref } from "vue";
const database_Url = import.meta.env.VITE_LCIdatabase_URL;

const dialogVisible = ref(false);
const iframeSrc = ref("");

/**
 * 打开对话框并渲染详情页面
 * @param uuid - 要查询详情的 UUID (之前叫 xmlString)
 */
const openDialog = (uuid: string) => {
  // 直接将目标 URL 设置为 iframe 的源
  console.log(database_Url);
  iframeSrc.value = `http://192.168.220.130:9080/datasetdetail/process.xhtml?uuid=${uuid}&lang=zh`;
  console.log(iframeSrc.value);
  dialogVisible.value = true;
};

/**
 * 关闭弹窗时清空 iframe，避免潜在的内存泄漏
 */
const clearIframe = () => {
  iframeSrc.value = "";
};

// 暴露 openDialog 方法给父组件
defineExpose({
  openDialog
});
</script>

<style scoped>
.render-frame {
  width: 100%;
  height: 70vh; /* 给 iframe 一个足够的高度 */
  border: 1px solid #e3e3e3;
}

/* 覆盖 el-dialog 的一些样式以提供更多空间 */
:deep(.el-dialog__body) {
  padding: 10px 20px;
}
</style>