import { getField, set } from "@ftjs/core";
import {
  computed,
  ref,
  toValue,
  type MaybeRefOrGetter,
  type VNodeChild,
} from "vue";
import type {
  FormInstance,
  FormItemRule,
  FormProps,
  FormPropsPublic,
} from "element-plus";
import type { EleColumnBase } from "./define";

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
}

export const useFormItemProps = <T extends Record<string, any>>(
  column: EleColumnBase<T>,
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
}

export interface UseEleFormApi<F extends Record<string, any>> {
  getFormData: () => F;
  resetToDefault: () => Promise<void> | void;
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

  const { rules } = useRules(props);

  const formProps = computed<FormPropsPublic>(() => {
    return {
      labelWidth: 100,
      rules: rules.value,
      ...props.internalFormProps,
    };
  });

  const handleSubmit = async () => {
    if (!formRef.value) return;
    try {
      await formRef.value.validate();
    } catch {
      return;
    }
    await props.onSubmit?.(api.getFormData());
  };

  const handleReset = async () => {
    await api.resetToDefault();
    formRef.value?.clearValidate();
  };

  return {
    formRef,
    rules,
    formProps,
    handleSubmit,
    handleReset,
  };
};
