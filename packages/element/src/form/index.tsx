import type {
  FtBaseFormProps,
  FtFormValidateResult,
  GetFormData,
  ResetToDefault,
  SetAsDefault,
  SetFormData,
} from "@ftjs/core";
import type { FormInstance, FormProps } from "element-plus";
import type { FtEleFormColumn } from "./register";
import type { FormLabelMode } from "./composables";

export type { FormLabelMode } from "./composables";

interface FtFormProps<F extends Record<string, any>>
  extends FtBaseFormProps<F> {
  columns: FtEleFormColumn<F>[];
  /**
   * 表单标签布局模式
   *
   * @default 'default'（FtEleFormSearch 默认为 'floating'）
   */
  labelMode?: FormLabelMode;
  /**
   * 内部 form 属性
   *
   * 存在一些默认值
   *
   * | 属性 | 默认值 | 说明 |
   * | --- | --- | --- |
   * | labelWidth | 100 | 表单项标签宽度 |
   */
  internalFormProps?: Partial<FormProps>;
}

export interface FtEleFormProps<F extends Record<string, any>>
  extends FtFormProps<F> {
  /**
   * 表单宽度
   */
  width?: string;
  /**
   * 隐藏底部按钮
   * @default false
   */
  hideFooter?: boolean;
  /**
   * 隐藏确认按钮
   * @default false
   */
  hideConfirm?: boolean;
  /**
   * 隐藏重置按钮
   * @default false
   */
  hideReset?: boolean;
  /**
   * 提交按钮文本
   * @default '确认'
   */
  confirmText?: string;
  /**
   * 重置按钮文本
   * @default '重置'
   */
  resetText?: string;
}

export interface FtEleFormSearchProps<F extends Record<string, any>>
  extends FtFormProps<F> {
  /**
   * 每一项的宽度，用于对齐搜索框
   *
   * 默认标签布局下日期范围输入框宽度为 2 倍；
   * 浮动标签布局下除 `datetimerange` 外都占一列
   *
   * @default 'floating' 模式下为 '240px'，'default' 模式下为 '280px'
   */
  width?: string;
  /**
   * 每一项的间距
   *
   * @default '15px 20px'
   */
  gap?: string;
  /**
   * 查询按钮 loading 状态
   */
  loading?: boolean;
  /**
   * 配置浮层的 z-index
   */
  modalZIndex?: number;
}

/**
 * 搜索表单实例
 *
 * `FtEleFormSearch` 通过 `defineExpose` 暴露的方法与属性。
 */
export interface FtEleFormInstance<
  F extends Record<string, any> = Record<string, any>,
> {
  formInstance: FormInstance | undefined;
  resetToDefault: ResetToDefault;
  getFormData: GetFormData<F>;
  setFormData: SetFormData<F>;
  setAsDefault: SetAsDefault<F>;
  /** 表单是否存在进行中的异步任务（如文件上传） */
  isPending: boolean;
  /** 校验表单：返回 valid / invalid / pending（pending 时已提示） */
  validate: () => Promise<FtFormValidateResult>;
  /** 校验通过后执行 onSubmit */
  submit: () => Promise<void>;
}

export interface FtEleFormSearchInstance<
  F extends Record<string, any> = Record<string, any>,
> {
  formInstance: FormInstance | undefined;
  formData: F;
  resetToDefault: ResetToDefault;
  getFormData: GetFormData<F>;
  setFormData: SetFormData<F>;
  setAsDefault: SetAsDefault<F>;
  /** 表单是否存在进行中的异步任务（如文件上传） */
  isPending: boolean;
  /** 校验表单：返回 valid / invalid / pending（pending 时已提示） */
  validate: () => Promise<FtFormValidateResult>;
  /** 校验通过后执行 onSubmit */
  submit: () => Promise<void>;
}

export { default as FtEleForm } from "./ft-ele-form.vue";
export { default as FtEleFormSearch } from "./ft-ele-form-search.vue";
export { default as FtEleFormItem } from "./form-item";
export { defineFormItem } from "./define";
export type { EleColumnBase, FormItemProps } from "./define";
export { registerForm } from "./register";
export type { FtEleFormColumn, RegisterColumnMap } from "./register";
export { useFormItemProps, useRules } from "./composables";
