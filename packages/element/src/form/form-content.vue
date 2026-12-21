<script setup lang="ts" generic="F extends Record<string, any>">
import { FtEleFormColumn } from "./register";
import FormContentItem from "./form-content-item.vue";
import { getField, unrefs } from "@ftjs/core";
import { toValue } from "vue";

defineOptions({
  name: "FtEleFormContent",
  inheritAttrs: false,
});

const props = defineProps<{
  columns: FtEleFormColumn<F>[];
  isView?: boolean;
  isSearch?: boolean;
  floating?: boolean;
}>();

const RANGE_TYPES = ["daterange", "datetimerange", "monthrange"];

/**
 * 没有输入框承载标签的控件类型
 *
 * 浮动布局下这些控件的标签固定在控件上方，不需要缺口遮罩
 */
const STACKED_LABEL_TYPES = new Set([
  "checkbox",
  "color-picker",
  "radio",
  "rate",
  "slider",
  "switch",
]);

const isSpan2Column = (column: FtEleFormColumn<F>) => {
  if (column.type === "date-picker") {
    const rangeType = unrefs((column as any).props)?.type;
    // 浮动布局下 datetimerange 需要完整显示日期 + 时间，仍占两列
    if (props.floating) return rangeType === "datetimerange";
    return RANGE_TYPES.includes(rangeType);
  }
  if (column.type === "time-picker") {
    if (props.floating) return false;
    return unrefs((column as any).props)?.isRange === true;
  }
  return false;
};

const getDefaultStyle = (column: FtEleFormColumn<F>) => {
  if (!props.isSearch) return;
  if (isSpan2Column(column)) {
    return {
      gridColumn: `span 2 / span 2`,
    };
  }
};
</script>

<template>
  <FormContentItem
    v-for="column in columns"
    :key="getField(column)"
    :column="column"
    :is-view="isView"
    :style="[getDefaultStyle(column), toValue(column.style)]"
    :class="[
      toValue(column.class),
      { 'ftjs-form-is-view': isView },
      `ft-ele-form-item--${column.type}`,
      { 'is-stacked-label': STACKED_LABEL_TYPES.has(column.type as string) },
    ]"
  />
</template>
