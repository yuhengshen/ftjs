import type {
  CommonSlots,
  ExtractColumnType,
  FtTableColumn,
  Refs,
} from "@ftjs/core";
import type { ComponentProps } from "vue-component-type-helpers";
import type { MaybeRefOrGetter, VNodeChild } from "vue";
import {
  ElAutocomplete,
  ElCascader,
  ElCheckbox,
  ElColorPicker,
  ElDatePicker,
  ElInput,
  ElInputNumber,
  ElInputTag,
  ElMention,
  ElRadioGroup,
  ElRate,
  ElSelectV2,
  ElSlider,
  ElSwitch,
  ElTimePicker,
  ElTimeSelect,
  ElTreeSelect,
  type FormItemRule,
} from "element-plus";
import type { Column as TableV2Column } from "element-plus";
import type { FtEleFormColumn } from "../form/register";

/**
 * 内置编辑组件类型
 *
 * 显式声明，避免 dts 推导时引用 element-plus 的私有类型名（不可移植）。
 */
export interface BuiltInEditorComponents {
  "auto-complete": typeof ElAutocomplete;
  cascader: typeof ElCascader;
  checkbox: typeof ElCheckbox;
  "color-picker": typeof ElColorPicker;
  "date-picker": typeof ElDatePicker;
  input: typeof ElInput;
  "input-number": typeof ElInputNumber;
  "input-tag": typeof ElInputTag;
  mention: typeof ElMention;
  radio: typeof ElRadioGroup;
  rate: typeof ElRate;
  select: typeof ElSelectV2;
  slider: typeof ElSlider;
  switch: typeof ElSwitch;
  "time-picker": typeof ElTimePicker;
  "time-select": typeof ElTimeSelect;
  "tree-select": typeof ElTreeSelect;
}

export type BuiltInEditType = keyof BuiltInEditorComponents;

/**
 * 内置编辑组件
 *
 * 用上面的接口标注，新增编辑器时类型与实现会互相校验。
 */
const builtInEditors: BuiltInEditorComponents = {
  "auto-complete": ElAutocomplete,
  cascader: ElCascader,
  checkbox: ElCheckbox,
  "color-picker": ElColorPicker,
  "date-picker": ElDatePicker,
  input: ElInput,
  "input-number": ElInputNumber,
  "input-tag": ElInputTag,
  mention: ElMention,
  radio: ElRadioGroup,
  rate: ElRate,
  select: ElSelectV2,
  slider: ElSlider,
  switch: ElSwitch,
  "time-picker": ElTimePicker,
  "time-select": ElTimeSelect,
  "tree-select": ElTreeSelect,
};

/**
 * 行内编辑配置
 */
export interface EditConfig<
  Type extends string = string,
  Props = any,
  Row extends Record<string, any> = Record<string, any>,
> {
  /**
   * 编辑组件类型
   */
  type: Type;
  /**
   * 编辑字段，默认使用列的 field
   */
  field?: string;
  /**
   * 编辑组件的 props
   */
  props?: Props;
  /**
   * 获取值转化
   */
  valueGetter?: (value: any) => any;
  /**
   * 设置值转化
   */
  valueSetter?: (value: any) => any;
  /**
   * 校验规则，与 Element Plus FormItem rules 一致
   */
  rules?: MaybeRefOrGetter<FormItemRule[]>;
  /**
   * 自定义编辑渲染，设置后完全接管内置编辑组件
   */
  slots?: {
    default?: (props: {
      value: any;
      row: Row;
      column: FtEleTableColumn<Row, any>;
      setValue: (value: any) => void;
    }) => VNodeChild;
  };
}

/**
 * 内置编辑类型的配置映射
 */
export type BuiltInEditMap<T extends Record<string, any>> = {
  [K in BuiltInEditType]: EditConfig<
    K,
    Refs<ComponentProps<BuiltInEditorComponents[K]>>,
    T
  >;
};

/**
 * 允许外部通过声明合并注册编辑类型
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface RegisterEditMap<T extends Record<string, any>> {}

export type EditMap<T extends Record<string, any>> = BuiltInEditMap<T> &
  RegisterEditMap<T>;

export type EditType = keyof EditMap<any>;

type ValueOfEditMap<T extends Record<string, any>> =
  EditMap<T>[keyof EditMap<T>];

interface EditorEntry {
  component: any;
  model: string;
}

const editMap = new Map<string, EditorEntry>(
  Object.entries(builtInEditors).map(([type, component]) => [
    type,
    { component, model: "modelValue" },
  ]),
);

/**
 * 获取编辑组件
 */
export const getEditor = (type: string) => editMap.get(type);

/**
 * 注册自定义编辑组件
 */
export const registerEdit = (
  type: string,
  component: any,
  model = "modelValue",
) => {
  editMap.set(type, { component, model });
};

/**
 * 单元格渲染插槽
 */
export interface TableColumnSlots<T extends Record<string, any>> {
  /**
   * 查看态自定义渲染
   */
  default?: (props: {
    row: T;
    rowIndex: number;
    column: FtEleTableColumn<T, any>;
    cellValue: any;
  }) => VNodeChild;
  /**
   * 表头自定义渲染
   */
  header?: (props: {
    column: FtEleTableColumn<T, any>;
    headerIndex: number;
  }) => VNodeChild;
  /**
   * 编辑态自定义渲染，用于操作列（保存 / 取消等）
   */
  edit?: (props: {
    row: T;
    rowIndex: number;
    column: FtEleTableColumn<T, any>;
    cellValue: any;
  }) => VNodeChild;
}

/**
 * 透传给 TableV2 的原生列属性
 *
 * 用 Pick 而不是 Omit：TableV2Column 带字符串索引签名，Omit 会丢失属性约束。
 * `fixed` 单独声明，额外接受 `"left" | "right"` 字符串写法，与文档示例保持一致。
 */
export type NativeColumnProps<T extends Record<string, any> = any> = Pick<
  TableV2Column<T>,
  "align" | "minWidth" | "maxWidth" | "flexGrow" | "flexShrink" | "sortable"
> & {
  fixed?: true | "left" | "right";
};

/**
 * 表格列定义
 *
 * 同时描述 TableV2 的原生列属性与 ftjs 的声明式配置。
 */
export type FtEleTableColumn<
  T extends Record<string, any>,
  S extends Record<string, any>,
> = Omit<
  FtTableColumn<T, FtEleFormColumn<S> | ExtractColumnType<FtEleFormColumn<S>>>,
  "children"
> &
  NativeColumnProps & {
    /**
     * 列宽
     *
     * @default 120
     */
    width?: number;
    /**
     * 子列，用于分组表头
     */
    children?: FtEleTableColumn<T, S>[];
    /**
     * 行内编辑
     */
    edit?: EditType | ValueOfEditMap<T>;
    /**
     * 单元格渲染插槽
     */
    slots?: TableColumnSlots<T>;
    /**
     * 单元格格式化，返回渲染内容
     */
    formatter?: (params: {
      cellValue: any;
      rowData: T;
      rowIndex: number;
      column: FtEleTableColumn<T, S>;
    }) => VNodeChild;
    /**
     * 默认是否隐藏（配合 columnSettings 使用）
     */
    hidden?: boolean;
    /**
     * 默认排序
     *
     * @default index
     */
    sort?: number;
  };

export type { CommonSlots };
