<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="600px"
    class="help-dialog"
    append-to-body
    :close-on-click-modal="false"
  >
    <div class="help-content-container">
      <template v-if="step === 0">
        <HelpStep0 />
      </template>

      <template v-else-if="step === 1">
        <HelpStep1 />
      </template>

      <template v-else-if="step === 2">
        <HelpStep2 />
      </template>

      <template v-else-if="step === 3">
        <HelpStep3 />
      </template>

      <template v-else-if="step === 4">
        <HelpStep4 />
      </template>

      <template v-else>
        <div class="help-section">
          <p>暂无相关帮助说明。</p>
        </div>
      </template>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button type="primary" @click="visible = false">知道了</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from "vue";
import HelpStep0 from "./HelpStep0.vue";
import HelpStep1 from "./HelpStep1.vue";
import HelpStep2 from "./HelpStep2.vue";
import HelpStep3 from "./HelpStep3.vue";
import HelpStep4 from "./HelpStep4.vue";

const props = defineProps<{
  modelValue: boolean;
  step: number;
}>();

const emit = defineEmits(["update:modelValue"]);

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val)
});

const title = computed(() => {
  const titles = [
    "基础信息帮助",
    "组织层配置帮助",
    "直接生产层配置帮助",
    "产线层配置帮助",
    "设备层配置帮助"
  ];
  return titles[props.step] || "帮助说明";
});
</script>

<style scoped lang="scss">
.help-content-container {
  padding: 10px 20px;
  line-height: 1.6;
  color: #606266;
  max-height: 400px;
  overflow-y: auto;
}

.help-section {
  h3 {
    margin-top: 0;
    margin-bottom: 15px;
    color: #303133;
    font-size: 18px;
    border-bottom: 1px solid #ebeef5;
    padding-bottom: 10px;
  }
  
  p {
    margin-bottom: 15px;
    text-align: justify;
  }

  .note {
    background-color: #fdf6ec;
    color: #e6a23c;
    padding: 10px;
    border-radius: 4px;
    font-size: 13px;
    border: 1px solid #faecd8;
  }
}

.image-placeholder {
  width: 100%;
  margin: 20px 0;
  display: flex;
  justify-content: center;
  background-color: #f5f7fa;
  border-radius: 4px;
  overflow: hidden;
  border: 1px dashed #dcdfe6;

  img {
    max-width: 100%;
    max-height: 200px;
    object-fit: contain;
  }
}
</style>
