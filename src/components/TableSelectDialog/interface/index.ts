/**
 * 枚举选项接口
 */
export interface EnumProps {
  label?: string; // 选项框显示的文字
  value?: string | number | boolean | any[]; // 选项框值
  disabled?: boolean; // 是否禁用此选项
  tagType?: string; // 当 tag 为 true 时，此选择会指定 tag 显示类型
  children?: EnumProps[]; // 为树形选择时，可以通过 children 属性指定子选项
  [key: string]: any;
}

/**
 * 字段名称映射接口
 */
export interface FieldNamesProps {
  label: string;
  value: string;
  children?: string;
}

/**
 * 表格列配置接口
 */
export interface TableColumn {
  /** 字段名 */
  prop: string;
  /** 列标题 */
  label: string;
  /** 列宽度 */
  width?: number | string;
  /** 最小列宽 */
  minWidth?: number | string;
  /** 对齐方式 */
  align?: "left" | "center" | "right";
  /** 是否显示 tooltip */
  tooltip?: boolean;
  /** 自定义渲染函数 */
  render?: any;
  /** 是否使用插槽 */
  slot?: boolean;
  /** 表头是否使用插槽 */
  headerSlot?: boolean;
  /** 枚举类型（字典） */
  enum?: EnumProps[];
  /** 指定 label && value && children 的 key 值 */
  fieldNames?: FieldNamesProps;
}

/**
 * TableSelectDialog 组件的属性接口
 */
export interface TableSelectDialogProps {
  /** 是否显示对话框 */
  visible: boolean;
  /** 对话框标题 */
  title: string;
  /** 表格数据 */
  data: any[];
  /** 表格列配置 */
  columns: TableColumn[];
  /** 行数据的唯一标识字段名 */
  rowKey?: string;
  /** 是否支持搜索 */
  searchable?: boolean;
  /** 搜索字段数组 */
  searchFields?: string[];
  /** 搜索框占位符 */
  searchPlaceholder?: string;
  /** 是否多选 */
  multiple?: boolean;
  /** 是否隐藏选择列 */
  hideSelection?: boolean;
  /** 初始选中值 */
  initialSelected?: string | string[] | null;
  /** 对话框宽度 */
  width?: string;
  /** 表格最大高度 */
  maxHeight?: string;
  /** 是否显示边框 */
  border?: boolean;
  /** 点击遮罩层是否关闭 */
  closeOnClickModal?: boolean;
  /** 按下 ESC 是否关闭 */
  closeOnPressEscape?: boolean;
  /** 对话框类名 */
  dialogClass?: string;
  /** 取消按钮文字 */
  cancelText?: string;
  /** 确认按钮文字 */
  confirmText?: string;
  /** 是否显示操作列 */
  showOperationColumn?: boolean;
  /** 操作列标题 */
  operationLabel?: string;
  /** 操作列宽度 */
  operationWidth?: number | string;
  /** 操作列表头是否使用插槽 */
  operationHeaderSlot?: boolean;
  /** 表头单元格样式 */
  headerCellStyle?: Record<string, any>;
  /** 单元格样式 */
  cellStyle?: Record<string, any>;
}

/**
 * TableSelectDialog 组件的事件接口
 */
export interface TableSelectDialogEmits {
  /** 更新 visible 状态 */
  (e: "update:visible", value: boolean): void;
  /** 确认选择 */
  (e: "confirm", selected: any | any[]): void;
  /** 取消 */
  (e: "cancel"): void;
}

/**
 * TableSelectDialog 组件暴露的方法接口
 */
export interface TableSelectDialogExpose {
  /** 表格实例 */
  tableRef: any;
  /** 清空选择 */
  clearSelection: () => void;
}

