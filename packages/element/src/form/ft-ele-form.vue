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
  isPending,
} = useForm<FtEleFormProps<F>>(props);

const {
  formRef,
  formProps,
  isFloating,
  validate,
  submit,
  handleSubmit,
  handleReset,
} = useEleForm(props, {
  getFormData,
  resetToDefault,
  isPending,
});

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
  <ElForm
    ref="formRef"
    :style="{ width }"
    :class="{ 'ft-ele-form--floating': isFloating }"
    v-bind="{ ...$attrs, ...formProps }"
    :model="form"
    @submit.prevent="handleSubmit"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" />

    <slot name="footer"></slot>

    <ElFormItem
      v-if="!hideFooter && !$slots.footer && !isView"
      :label="isFloating ? undefined : ' '"
      :colon="false"
    >
      <ElButton
        v-if="!hideConfirm"
        type="primary"
        native-type="submit"
        @click.prevent="handleSubmit"
      >
        {{ confirmText ?? locale.form.submit }}
      </ElButton>
      <ElButton v-if="!hideReset" type="danger" @click="handleReset">
        {{ resetText ?? locale.form.reset }}
      </ElButton>
    </ElFormItem>
  </ElForm>
</template>
