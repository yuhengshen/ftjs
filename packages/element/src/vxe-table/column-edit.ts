import type { Refs } from "@ftjs/core";
import type { ComponentProps } from "vue-component-type-helpers";
import type { MaybeRefOrGetter } from "vue";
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
} from "element-plus";
import type { VxeTableDefines } from "vxe-table";
import type { Component } from "vue";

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
   * 校验规则（vxe-table 规则）
   *
   * 与表单不同：行内编辑由 vxe-table 校验，规则格式为
   * `VxeTableDefines.ValidatorRule<Row>[]`（`validator` 接收
   * `{ cellValue, row, column, ... }` 并返回 `Error` 或 Promise）。
   */
  rules?: MaybeRefOrGetter<VxeTableDefines.ValidatorRule<Row>[]>;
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

export type ValueOfEditMap<T extends Record<string, any>> =
  EditMap<T>[keyof EditMap<T>];

/**
 * 编辑器注册项
 */
export interface EditorEntry {
  component: Component;
  /**
   * 双向绑定的 prop 名，如 `modelValue` / `checked`
   */
  model: string;
}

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

const editMap = new Map<string, EditorEntry>(
  Object.entries(builtInEditors).map(([type, component]) => [
    type,
    {
      component: component as Component,
      model: "modelValue",
    },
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
  component: Component,
  model = "modelValue",
) => {
  editMap.set(type, { component, model });
};
