<script setup lang="ts" generic="F extends Record<string, any>">
import { useForm, useLocale } from "@ftjs/core";
import { FtTdFormProps } from "./index";
import {
  FormProps,
  Form,
  FormItem,
  Button,
  MessagePlugin,
} from "tdesign-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";
import FormContent from "./form-content.vue";
import { useRules } from "./composables";

defineOptions({
  name: "FtTdForm",
  inheritAttrs: false,
});

const props = defineProps<FtTdFormProps<F>>();

const locale = useLocale();

const {
  getFormData,
  visibleColumns,
  form,
  resetToDefault,
  setAsDefault,
  setFormData,
  isPending,
} = useForm<FtTdFormProps<F>>(props);

const formRef = ref<InstanceType<typeof Form>>();

const { rules } = useRules(props);

const blockIfPending = () => {
  if (!isPending?.value) return false;
  MessagePlugin.warning(
    locale.value.form.pending ?? "有操作正在进行，请等待完成后再提交",
  );
  return true;
};

/**
 * 包装 TDesign Form 实例的编程式 submit：
 * pending 时在进入 TDesign 内部前直接拦截，避免原生 submit 被捕获阶段阻止后
 * 残留内部 submitParams（showErrorMessage 等参数污染下一次提交）。
 */
const formInstance = computed(() => {
  const instance = formRef.value;
  if (!instance) return undefined;
  return new Proxy(instance, {
    get(target, prop) {
      if (prop === "submit") {
        return (params?: { showErrorMessage?: boolean }) => {
          if (blockIfPending()) return;
          return (
            target as unknown as {
              submit: (p?: typeof params) => unknown;
            }
          ).submit(params);
        };
      }
      const value = Reflect.get(target, prop, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
});

let formEl: HTMLElement | null = null;

/**
 * 在表单元素的捕获阶段拦截原生 submit：
 * 捕获监听先于 TDesign 内部注册的冒泡监听执行，pending 时直接阻止校验与提交。
 * 直接绑定在 formEl 上，兼容 Shadow DOM 与未挂载到 document 的场景。
 * （TDesign 的 Form 把 onSubmit 声明为校验回调，无法在模板上直接绑定 @submit.capture）
 */
const handleSubmitCapture = (event: Event) => {
  if (!formEl || event.target !== formEl) return;
  if (!blockIfPending()) return;
  event.preventDefault();
  event.stopImmediatePropagation();
};

onMounted(() => {
  const instance = formRef.value as unknown as { $el?: Element } | undefined;
  const el = instance?.$el;
  if (!(el instanceof HTMLElement)) return;
  formEl = el;
  formEl.addEventListener("submit", handleSubmitCapture, true);
});

onBeforeUnmount(() => {
  formEl?.removeEventListener("submit", handleSubmitCapture, true);
  formEl = null;
});

const formProps = computed<FormProps>(() => {
  return {
    data: form.value,
    onSubmit: async context => {
      if (blockIfPending()) return;
      if (context.firstError) return;
      const formData = getFormData();
      props.onSubmit?.(formData);
    },
    ...props.internalFormProps,
  };
});

const id = useId();

defineExpose({
  formInstance,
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
    :rules="rules"
    v-bind="{ ...$attrs, ...formProps }"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" />

    <slot name="footer"></slot>

    <FormItem
      v-if="!hideFooter && !$slots.footer && !isView"
      label=" "
      :colon="false"
    >
      <Button v-if="!hideConfirm" theme="primary" type="submit">
        {{ locale.form.submit }}
      </Button>
      <Button
        v-if="!hideReset"
        style="margin-left: 10px"
        theme="danger"
        @click="() => resetToDefault()"
      >
        {{ locale.form.reset }}
      </Button>
    </FormItem>
  </Form>
</template>
