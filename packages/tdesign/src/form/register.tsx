import { FtFormColumnBase, Unrefs, ValueOf } from "@ftjs/core";
import type { FormRule } from "tdesign-vue-next";
import {
  defineComponent,
  SetupContext,
  type Component,
  type MaybeRefOrGetter,
} from "vue";
import AutoComplete, {
  FtFormColumnAutoComplete,
} from "./components/auto-complete";
import Cascader, { FtFormColumnCascader } from "./components/cascader";
import Checkbox, { FtFormColumnCheckbox } from "./components/checkbox";
import ColorPicker, {
  FtFormColumnColorPicker,
} from "./components/color-picker";
import DatePicker, { FtFormColumnDatePicker } from "./components/date-picker";
import DateRangePicker, {
  FtFormColumnDateRangePicker,
} from "./components/date-range-picker";
import Input, { FtFormColumnInput } from "./components/input";
import InputNumber, {
  FtFormColumnInputNumber,
} from "./components/input-number";
import TagInput, { FtFormColumnTagInput } from "./components/tag-input";
import Radio, { FtFormColumnRadio } from "./components/radio";
import RangeInput, { FtFormColumnRangeInput } from "./components/range-input";
import Select, { FtFormColumnSelect } from "./components/select";
import Slider, { FtFormColumnSlider } from "./components/slider";
import Switch, { FtFormColumnSwitch } from "./components/switch";
import Textarea, { FtFormColumnTextarea } from "./components/textarea";
import TimePicker, { FtFormColumnTimePicker } from "./components/time-picker";
import TreeSelect, { FtFormColumnTreeSelect } from "./components/tree-select";
type ClassValue = string | Record<string, boolean> | ClassValue[];

export interface TdColumnBase<FormData extends Record<string, any>>
  extends FtFormColumnBase<FormData> {
  /** 表单项根节点的类名，编辑态和查看态均生效 */
  class?: MaybeRefOrGetter<ClassValue>;
  rules?: FormRule[];
}

/**
 * 允许外部注册类型
 */
export interface RegisterColumnMap<FormData extends Record<string, any>> {
  "auto-complete": FtFormColumnAutoComplete<FormData>;
  cascader: FtFormColumnCascader<FormData>;
  checkbox: FtFormColumnCheckbox<FormData>;
  "color-picker": FtFormColumnColorPicker<FormData>;
  "date-picker": FtFormColumnDatePicker<FormData>;
  "date-range-picker": FtFormColumnDateRangePicker<FormData>;
  input: FtFormColumnInput<FormData>;
  "input-number": FtFormColumnInputNumber<FormData>;
  "tag-input": FtFormColumnTagInput<FormData>;
  radio: FtFormColumnRadio<FormData>;
  "range-input": FtFormColumnRangeInput<FormData>;
  select: FtFormColumnSelect<FormData>;
  slider: FtFormColumnSlider<FormData>;
  switch: FtFormColumnSwitch<FormData>;
  textarea: FtFormColumnTextarea<FormData>;
  "time-picker": FtFormColumnTimePicker<FormData>;
  "tree-select": FtFormColumnTreeSelect<FormData>;
}

export interface FormItemProps<Column extends TdColumnBase<any>> {
  column: Column;
  isView: boolean;
  unrefsProps: Unrefs<Column["props"]>;
}

export function defineFormItem<Column extends TdColumnBase<any>>(
  setup: (props: FormItemProps<Column>, ctx: SetupContext) => any,
) {
  return defineComponent(setup, {
    props: {
      column: Object,
      isView: Boolean,
      unrefsProps: Object,
    } as any,
  });
}

/**
 * 全部的 antd column 集合
 */
export type FtTdFormColumn<FormData extends Record<string, any>> =
  // 外部自定义的部分
  ValueOf<RegisterColumnMap<FormData>>;

export const formRenderMap = new Map<string, Component>([
  ["auto-complete", AutoComplete],
  ["cascader", Cascader],
  ["checkbox", Checkbox],
  ["color-picker", ColorPicker],
  ["date-picker", DatePicker],
  ["date-range-picker", DateRangePicker],
  ["input", Input],
  ["input-number", InputNumber],
  ["tag-input", TagInput],
  ["radio", Radio],
  ["range-input", RangeInput],
  ["select", Select],
  ["slider", Slider],
  ["switch", Switch],
  ["textarea", Textarea],
  ["time-picker", TimePicker],
  ["tree-select", TreeSelect],
]);

export function registerForm<T extends keyof RegisterColumnMap<any>>(
  type: T,
  Component: any,
) {
  formRenderMap.set(type, Component);
}
