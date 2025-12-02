import { Component } from "vue";

/**
 * 选项配置接口
 */
export interface OptionItem {
  label: string; // 选项名称
  value: string | number; // 选项值，用于标识选择的选项
  icon?: Component; // Element Plus 图标组件（可选）
  description?: string; // 选项描述信息（可选）
}

/**
 * OptionSelectDialog 组件 Props
 */
export interface OptionSelectDialogProps {
  modelValue: boolean; // 对话框显示/隐藏状态，支持 v-model
  title?: string; // 对话框标题
  width?: string; // 对话框宽度，默认为"500px"
  options: OptionItem[]; // 选项列表
}

/**
 * OptionSelectDialog 组件 Emits
 */
export interface OptionSelectDialogEmits {
  (e: "update:modelValue", value: boolean): void; // v-model 更新事件
  (e: "select", value: string | number): void; // 选择某个选项时触发，传递选中的 value
}

