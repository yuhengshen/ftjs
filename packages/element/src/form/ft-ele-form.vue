<script setup lang="ts" generic="F extends Record<string, any>">
import { useForm, useLocale } from "@ftjs/core";
import { FtEleFormProps } from "./index";
import { ElForm, ElFormItem, ElButton } from "element-plus";
import FormContent from "./form-content.vue";
import { useEleForm } from "./composables";

defineOptions({
  name: "FtEleForm",
  inheritAttrs: false,
});

const props = defineProps<FtEleFormProps<F>>();

const locale = useLocale();

const {
  getFormData,
  visibleColumns,
  form,
  resetToDefault,
  setAsDefault,
  setFormData,
} = useForm<FtEleFormProps<F>>(props);

const { formRef, formProps, handleSubmit, handleReset } = useEleForm(props, {
  getFormData,
  resetToDefault,
});

defineExpose({
  formInstance: formRef,
  resetToDefault,
  getFormData,
  setFormData,
  setAsDefault,
});
</script>

<template>
  <ElForm
    ref="formRef"
    :style="{ width }"
    v-bind="{ ...$attrs, ...formProps }"
    :model="form"
    @submit.prevent="handleSubmit"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" />

    <slot name="footer"></slot>

    <ElFormItem
      v-if="!hideFooter && !$slots.footer && !isView"
      label=" "
      :colon="false"
    >
      <ElButton v-if="!hideConfirm" type="primary" @click="handleSubmit">
        {{ confirmText ?? locale.form.submit }}
      </ElButton>
      <ElButton v-if="!hideReset" type="danger" @click="handleReset">
        {{ resetText ?? locale.form.reset }}
      </ElButton>
    </ElFormItem>
  </ElForm>
</template>
