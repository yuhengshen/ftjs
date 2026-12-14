<script setup lang="ts" generic="F extends Record<string, any>">
import { FtEleFormColumn } from "./register";
import FormContentItem from "./form-content-item.vue";
import { getField, unrefs } from "@ftjs/core";

defineOptions({
  name: "FtEleFormContent",
  inheritAttrs: false,
});

const props = defineProps<{
  columns: FtEleFormColumn<F>[];
  isView?: boolean;
  isSearch?: boolean;
}>();

const RANGE_TYPES = ["daterange", "datetimerange", "monthrange"];

const isSpan2Column = (column: FtEleFormColumn<F>) => {
  if (column.type === "date-picker") {
    const rangeType = unrefs((column as any).props)?.type;
    return RANGE_TYPES.includes(rangeType);
  }
  if (column.type === "time-picker") {
    return unrefs((column as any).props)?.isRange === true;
  }
  return false;
};

const getStyle = (column: FtEleFormColumn<F>) => {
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
    :style="getStyle(column)"
    :class="{
      'ftjs-form-is-view': isView,
    }"
  />
</template>
