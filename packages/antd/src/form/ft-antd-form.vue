<script setup lang="ts" generic="F extends Record<string, any>">
import { useForm, useLocale, type FtFormValidateResult } from "@ftjs/core";
import { FtAntdFormProps, useRules } from "./index";
import type { ValidateErrorEntity } from "ant-design-vue/es/form/interface";
import {
  FormInstance,
  FormProps,
  Form,
  FormItem,
  Button,
  message,
} from "ant-design-vue";
import { computed, ref, useId } from "vue";
import FormContent from "./form-content.vue";

defineOptions({
  name: "FtAntdForm",
  inheritAttrs: false,
});

const props = defineProps<FtAntdFormProps<F>>();

const locale = useLocale();

const {
  getFormData,
  visibleColumns,
  form,
  resetToDefault,
  setAsDefault,
  setFormData,
  isPending,
} = useForm<FtAntdFormProps<F>>(props);

// 获取表单值
const { rules } = useRules(props);

const formRef = ref<FormInstance>();

/**
 * 存在进行中的异步任务时提示并返回 true。
 * 兼容旧版 @ftjs/core（未返回 isPending）：缺失时视为没有进行中任务。
 */
const blockIfPending = () => {
  if (!isPending?.value) return false;
  message.warning(
    locale.value.form.pending ?? "有操作正在进行，请等待完成后再提交",
  );
  return true;
};

/**
 * 在原生 submit 捕获阶段拦截：任务进行中直接阻止校验和执行，
 * 避免“点击提交时任务还在进行、校验结束前已完成”导致提交旧值。
 */
const handleSubmitCapture = (event: Event) => {
  if (!blockIfPending()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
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

/**
 * 与内置提交按钮保持同一路径：
 * 触发 onSubmit 回调 → 校验字段 → 通过时 onFinish / 失败时 onFinishFailed + scrollToFirstError。
 * 默认 onFinish 会调用 ftjs 的 onSubmit(getFormData())；internalFormProps 可覆盖各回调。
 */
const submit = async () => {
  if (blockIfPending()) return;
  const form = formRef.value;
  if (!form) return;
  const merged = formProps.value;
  const submitEvent = new Event("submit", { bubbles: true, cancelable: true });
  merged.onSubmit?.(submitEvent);
  let values: Record<string, unknown>;
  try {
    values = await form.validate();
  } catch (errorInfo) {
    const info = errorInfo as ValidateErrorEntity;
    await merged.onFinishFailed?.(info);
    if (merged.scrollToFirstError && info?.errorFields?.length) {
      const options =
        typeof merged.scrollToFirstError === "object"
          ? merged.scrollToFirstError
          : {};
      form.scrollToField(info.errorFields[0].name, options);
    }
    return;
  }
  if (blockIfPending()) return;
  await merged.onFinish?.(values);
};

const formProps = computed<FormProps>(() => {
  return {
    layout: "horizontal",
    model: form.value,
    onFinish: async () => {
      if (blockIfPending()) return;
      const formData = getFormData();
      await props.onSubmit?.(formData);
    },
    labelCol: {
      style: {
        width: "100px",
      },
    },
    rules: rules.value,
    ...props.internalFormProps,
  };
});

const id = useId();

defineExpose({
  formInstance: formRef,
  resetToDefault,
  getFormData,
  setFormData,
  setAsDefault,
  isPending,
  validate,
  submit,
});
</script>

<template>
  <Form
    ref="formRef"
    :name="id"
    :style="{ width }"
    v-bind="{ ...$attrs, ...formProps }"
    @submit.capture="handleSubmitCapture"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" />

    <slot name="footer"></slot>

    <FormItem
      v-if="!hideFooter && !$slots.footer && !isView"
      label=" "
      :colon="false"
    >
      <Button v-if="!hideConfirm" type="primary" htmlType="submit">
        {{ confirmText ?? locale.form.submit }}
      </Button>
      <Button
        v-if="!hideReset"
        style="margin-left: 10px"
        type="primary"
        danger
        @click="() => resetToDefault()"
      >
        {{ resetText ?? locale.form.reset }}
      </Button>
    </FormItem>
  </Form>
</template>
