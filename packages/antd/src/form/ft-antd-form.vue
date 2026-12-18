<script setup lang="ts" generic="F extends Record<string, any>">
import { useForm, useLocale } from "@ftjs/core";
import { FtAntdFormProps, useRules } from "./index";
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

const formProps = computed<FormProps>(() => {
  return {
    layout: "horizontal",
    model: form.value,
    onFinish: async () => {
      if (blockIfPending()) return;
      const formData = getFormData();
      props.onSubmit?.(formData);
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
