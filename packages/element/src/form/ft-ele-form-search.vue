<script setup lang="ts" generic="F extends Record<string, any>">
import { getField, useForm, useLocale } from "@ftjs/core";
import { FtEleFormSearchProps } from "./index";
import { ElForm, ElFormItem, ElButton, ElBadge } from "element-plus";
import { Setting } from "@element-plus/icons-vue";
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
  gap: "15px 20px",
  labelMode: "floating",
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
  isPending,
} = useForm<FtEleFormSearchProps<F>>(props);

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

/**
 * 每一项的宽度
 *
 * 浮动标签布局没有左侧 label 占位，默认宽度比传统布局窄一些
 */
const columnWidth = computed(
  () => props.width ?? (isFloating.value ? "240px" : "280px"),
);

const settingModal = ref(false);
const settingBtnRef = ref<{ $el: HTMLElement }>();
const settingAnchor = computed(() => settingBtnRef.value?.$el ?? null);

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
  isPending,
  validate,
  submit,
});
</script>

<template>
  <ColumnsSetting
    v-model:visible="settingModal"
    :columns="settingColumns"
    :checked="columnsChecked"
    :sort="columnsSort"
    :anchor-el="settingAnchor"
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
      gridTemplateColumns: `repeat(auto-fill, ${columnWidth})`,
    }"
    :class="{
      'ft-ele-form--floating': isFloating,
      'ft-ele-form--grid': true,
    }"
    v-bind="{ ...$attrs, ...formProps }"
    :model="form"
    @submit.prevent="handleSubmit"
  >
    <FormContent
      :columns="visibleColumns"
      :is-view="isView"
      :floating="isFloating"
      is-search
    />

    <ElFormItem>
      <div class="ft-ele-search-actions">
        <ElBadge
          v-if="cache"
          :value="hideCountNum"
          :hidden="hideCountNum === 0"
          class="ft-ele-search-badge"
        >
          <ElButton
            ref="settingBtnRef"
            :icon="Setting"
            @click="settingModal = true"
          >
            {{ locale.form.settings }}
          </ElButton>
        </ElBadge>
        <ElButton
          type="primary"
          :loading
          native-type="submit"
          @click.prevent="handleSubmit"
        >
          {{ locale.form.search }}
        </ElButton>
        <ElButton type="danger" @click="handleReset">
          {{ locale.form.reset }}
        </ElButton>
      </div>
    </ElFormItem>
  </ElForm>
</template>

<style scoped>
.ft-ele-search-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

/*
 * 浮动标签布局默认列宽较窄（240px），
 * 收紧按钮间距与内边距，让三个按钮能放进一列
 */
.ft-ele-form--floating .ft-ele-search-actions {
  gap: 8px;
}

.ft-ele-form--floating .ft-ele-search-actions :deep(.el-button) {
  padding-right: 12px;
  padding-left: 12px;
}

.ft-ele-search-badge {
  display: flex;
  align-items: center;
}

/*
 * 按钮间距统一由容器 gap 控制。
 * Element Plus 对相邻按钮还有 `.el-button + .el-button { margin-left: 12px }`，
 * 会让紧挨着的按钮比带 Badge 包裹的按钮多出 12px 间距。
 */
.ft-ele-search-actions :deep(.el-button + .el-button) {
  margin-left: 0;
}
</style>
