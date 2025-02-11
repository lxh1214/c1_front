<template>
  <el-dialog v-model="dialogVisible" title="输入PCF值" :width="'400px'">
    <el-form>
      <el-form-item label="输入PCF值" class="input-item">
        <el-input v-model="inputValue" placeholder="请输入PCF值" type="number">
          <template #suffix>
            <span>CO₂e</span>
            <!-- 这里添加单位 -->
          </template>
        </el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="confirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineEmits } from "vue";

const dialogVisible = ref(false);
const inputValue = ref("");
const emits = defineEmits(["submit"]); // 声明事件，父组件监听
const currentRow = ref();

// 打开弹窗的方法
const openDialog = (row: any) => {
  dialogVisible.value = true;
  currentRow.value = row;
};

// 确定按钮逻辑
const confirm = () => {
  if (!inputValue.value || inputValue.value === "") {
    // 如果输入框为空，提示用户
    alert("输入框不能为空！");
  } else {
    emits("submit", inputValue.value, currentRow.value); // 将数据传给父组件
    inputValue.value = ""; // 清空输入框
    dialogVisible.value = false;
  }
};

// 取消按钮逻辑
const cancel = () => {
  inputValue.value = ""; // 清空输入框
  dialogVisible.value = false;
};

// 暴露方法供父组件调用
defineExpose({ openDialog });
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: right;
}
.input-item {
  margin-top: 20px; /* 使输入框向下移动 */
}
</style>
