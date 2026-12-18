import {
  get,
  getField,
  set,
  useFormInject,
  useLocale,
  type FtFormValidateResult,
} from "@ftjs/core";
import {
  computed,
  ref,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
  type VNodeChild,
} from "vue";
import { ElMessage } from "element-plus";
import type {
  FormInstance,
  FormItemRule,
  FormProps,
  FormPropsPublic,
} from "element-plus";
import type { EleColumnBase } from "./define";
import "./floating-label.css";

/**
 * 表单标签布局模式
 *
 * - `default`：标签在输入框左侧（Element Plus 默认布局）
 * - `floating`：标签浮动在输入框内部，空值时充当 placeholder，聚焦或有值时移动到左上角
 */
export type FormLabelMode = "default" | "floating";

/**
 * 空值判断（0、false 都算有值）
 */
export const isEmptyFormValue = (value: any): boolean => {
  if (value == null || value === "") return true;
  if (Array.isArray(value)) return value.every(isEmptyFormValue);
  return false;
};

/**
 * 判断表单项是否已有值
 *
 * 字段组件会传入基于 valueComputed（含 valueGetter / fields）计算的 filled；
 * 直接使用 FtEleFormItem 时按 prop 从表单数据兜底
 */
export const useFilledState = (props: {
  prop?: string | string[];
  filled?: boolean;
}) => {
  const form = useFormInject()?.form;
  return computed(() => {
    if (props.filled != null) return props.filled;
    if (!props.prop || !form) return false;
    const path = Array.isArray(props.prop) ? props.prop.join(".") : props.prop;
    return Boolean(path) && !isEmptyFormValue(get(form.value, path));
  });
};

export interface FtEleFormItemProps {
  /**
   * Element Plus FormItem 的校验字段
   */
  prop?: string;
  /**
   * 表单项标签
   */
  label: string;
  /**
   * 表单项下方的说明文字
   */
  extra?: VNodeChild;
  /**
   * 是否已有值，用于浮动标签布局把标签固定在左上角
   */
  filled?: boolean;
}

export const useFormItemProps = <T extends Record<string, any>>(
  column: EleColumnBase<T>,
  value?: Ref<any>,
) => {
  return computed<FtEleFormItemProps>(() => {
    const field = getField(column);
    // Element Plus 使用 prop 关联校验字段，fields 拆分的场景取第一个字段
    const prop = field && field !== "-" ? field : undefined;
    const label = toValue(column.title) ?? "";
    const extra = toValue(column.extra);

    return {
      prop,
      label,
      extra,
      filled: value ? !isEmptyFormValue(value.value) : undefined,
    };
  });
};

export interface RulesProps {
  columns: EleColumnBase<any>[];
}

/**
 * 收集表单列的校验规则
 *
 * 支持响应式的 rules，校验规则变化时会自动更新
 */
export const useRules = (props: RulesProps) => {
  const rules = computed(() => {
    const rulesObj: Record<string, MaybeRefOrGetter<FormItemRule> | any> = {};
    for (const column of props.columns) {
      if (column.rules) {
        const field = getField(column);
        if (!field || field === "-") continue;
        set(rulesObj, field, toValue(column.rules));
      }
    }

    return rulesObj;
  });

  return { rules };
};

/**
 * 表单组件需要提供的响应式 props 子集
 */
export interface UseEleFormProps<F extends Record<string, any>> {
  columns: EleColumnBase<F>[];
  onSubmit?: (formData: F) => Promise<void> | void;
  internalFormProps?: Partial<FormProps>;
  labelMode?: FormLabelMode;
  isView?: boolean;
}

export interface UseEleFormApi<F extends Record<string, any>> {
  getFormData: () => F;
  resetToDefault: () => Promise<void> | void;
  /** 表单是否存在进行中的异步任务（如文件上传） */
  isPending?: ComputedRef<boolean>;
}

/**
 * Element Plus 表单的通用逻辑
 *
 * 普通表单与搜索表单共享：校验、提交、重置、回车提交阻止默认行为。
 * 两个组件只负责各自的布局与按钮。
 *
 * props 必须传组件的响应式 props 对象，保证 columns / onSubmit /
 * internalFormProps 被父组件替换后能立即生效。
 */
export const useEleForm = <F extends Record<string, any>>(
  props: UseEleFormProps<F>,
  api: UseEleFormApi<F>,
) => {
  const formRef = ref<FormInstance>();
  const locale = useLocale();

  const { rules } = useRules(props);

  // 查看态使用普通的 label 展示，不启用浮动标签
  const isFloating = computed(
    () => props.labelMode === "floating" && !props.isView,
  );

  const formProps = computed<FormPropsPublic>(() => {
    return {
      labelWidth: 100,
      rules: rules.value,
      ...props.internalFormProps,
      // 标签改为绝对定位在输入框内部，
      // 使用 top 布局让 ElFormItem 不输出 labelWidth 的宽度与 content 偏移
      ...(isFloating.value ? { labelPosition: "top" as const } : {}),
    };
  });

  /**
   * 表单存在进行中的异步任务（如上传）时提示并拦截提交。
   * 校验前、校验通过后各检查一次，覆盖校验期间才开始的任务。
   */
  const blockIfPending = () => {
    if (!api.isPending?.value) return false;
    ElMessage.warning(
      locale.value.form.pending ?? "有操作正在进行，请等待完成后再提交",
    );
    return true;
  };

  /**
   * 校验表单并返回结果：
   * - pending：存在进行中的异步任务（如上传），已提示并拦截
   * - invalid：字段校验失败
   * - valid：校验通过（未挂载表单实例时也视为通过）
   */
  const validate = async (): Promise<FtFormValidateResult> => {
    if (blockIfPending()) return "pending";
    if (!formRef.value) return "valid";
    try {
      await formRef.value.validate();
    } catch {
      return "invalid";
    }
    if (blockIfPending()) return "pending";
    return "valid";
  };

  /** 校验通过后执行 onSubmit；pending / invalid 时静默返回 */
  const submit = async () => {
    const result = await validate();
    if (result !== "valid" || !formRef.value) return;
    await props.onSubmit?.(api.getFormData());
  };

  const handleSubmit = submit;

  const handleReset = async () => {
    await api.resetToDefault();
    formRef.value?.clearValidate();
  };

  return {
    formRef,
    rules,
    formProps,
    isFloating,
    validate,
    submit,
    handleSubmit,
    handleReset,
  };
};
