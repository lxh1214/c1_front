/**
 * 字典数据类型（与 serviceDict 保持一致）
 */
export type DictItem = { label: string; value: any };

/**
 * 表单字段类型
 */
export type FormFieldType = "input" | "select" | "textarea" | "date" | "number";

/**
 * 表单字段配置
 */
export interface FormFieldConfig {
  /** 字段名（对应 formData 的 key） */
  prop: string;
  /** 字段标签 */
  label: string;
  /** 字段类型 */
  type: FormFieldType;
  /** 占位符 */
  placeholder?: string;
  /** 是否必填 */
  required?: boolean;
  /** 验证规则消息 */
  requiredMessage?: string;
  /** 字段宽度（label-width） */
  labelWidth?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否清除 */
  clearable?: boolean;
  /** 自定义验证函数 */
  validator?: (rule: any, value: any, callback: any) => void;
  /** 输入事件处理（用于特殊处理，如数字验证） */
  onInput?: (value: any, formData: any) => void;
  /** Select 选项数据（已转换的选项数组） */
  options?: Array<{ label: string; value: any }>;
  /** Select 字典数据（原始字典，抽象层会自动转换） */
  dict?: DictItem[];
  /** Select 远程搜索方法 */
  remoteMethod?: (query: string) => void;
  /** Select 是否可搜索 */
  filterable?: boolean;
  /** Textarea 行数 */
  rows?: number;
  /** 是否启用数字验证（仅对 number 类型有效） */
  numberValidation?: boolean;
}

/**
 * 表单对话框配置
 */
export interface FormDialogProps {
  /** 对话框标题 */
  title: string;
  /** 对话框宽度 */
  width?: string;
  /** 表单字段配置数组 */
  fields: FormFieldConfig[];
  /** 表单数据（响应式对象） */
  formData: Record<string, any>;
  /** 表单验证规则 */
  rules?: Record<string, any[]>;
  /** 是否显示对话框 */
  visible: boolean;
  /** 是否只读模式 */
  isView?: boolean;
  /** 标签宽度 */
  labelWidth?: string;
}

/**
 * 表单对话框事件
 */
export interface FormDialogEmits {
  /** 更新 visible 状态 */
  (e: "update:visible", value: boolean): void;
  /** 提交表单 */
  (e: "submit", formData: Record<string, any>): void;
  /** 取消 */
  (e: "cancel"): void;
}

