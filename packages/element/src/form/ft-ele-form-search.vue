<script setup lang="ts" generic="F extends Record<string, any>">
import { getField, useForm, useLocale } from "@ftjs/core";
import { FtEleFormSearchProps } from "./index";
import { ElForm, ElFormItem, ElButton, ElBadge } from "element-plus";
import { computed, ref, toValue } from "vue";
import FormContent from "./form-content.vue";
import { useEleForm } from "./composables";
import ColumnsSetting, {
  type ColumnsSettingNode,
} from "../components/columns-setting.vue";

defineOptions({
  name: "FtEleFormSearch",
  inheritAttrs: false,
});

const props = withDefaults(defineProps<FtEleFormSearchProps<F>>(), {
  width: "280px",
  gap: "15px 20px",
});

const locale = useLocale();

const {
  visibleColumns,
  form,
  resetToDefault,
  getFormData,
  setFormData,
  columnsSort,
  columnsChecked,
  resetColumnsChecked,
  resetColumnsSort,
  setAsDefault,
} = useForm<FtEleFormSearchProps<F>>(props);

const { formRef, formProps, handleSubmit, handleReset } = useEleForm(props, {
  getFormData,
  resetToDefault,
});

const settingModal = ref(false);

const settingColumns = computed<ColumnsSettingNode[]>(() => {
  return props.columns.map(column => ({
    field: getField(column) as string,
    title: toValue(column.title),
  }));
});

const hideCountNum = computed<number>(() => {
  if (!props.cache) return 0;
  return props.columns.length - columnsChecked.value.length;
});

const onSettingSave = (v: {
  checked: string[];
  sort: Record<string, number>;
}) => {
  columnsChecked.value = v.checked as any;
  columnsSort.value = v.sort;
};

defineExpose({
  formInstance: formRef,
  formData: form,
  resetToDefault,
  getFormData,
  setFormData,
  setAsDefault,
});
</script>

<template>
  <ColumnsSetting
    v-model:visible="settingModal"
    :columns="settingColumns"
    :checked="columnsChecked"
    :sort="columnsSort"
    :z-index="modalZIndex"
    @save="onSettingSave"
    @reset="
      () => {
        resetColumnsChecked();
        resetColumnsSort();
      }
    "
  />

  <ElForm
    ref="formRef"
    :style="{
      gap,
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fill, ${width})`,
    }"
    v-bind="{ ...$attrs, ...formProps }"
    :model="form"
    @submit.prevent="handleSubmit"
  >
    <FormContent :columns="visibleColumns" :is-view="isView" is-search />

    <ElFormItem>
      <div style="display: flex; gap: 10px">
        <ElBadge v-if="cache" :value="hideCountNum">
          <ElButton @click="settingModal = true">
            {{ locale.form.settings }}
          </ElButton>
        </ElBadge>
        <ElButton type="primary" :loading @click="handleSubmit">
          {{ locale.form.search }}
        </ElButton>
        <ElButton type="danger" @click="handleReset">
          {{ locale.form.reset }}
        </ElButton>
      </div>
    </ElFormItem>
  </ElForm>
</template>
