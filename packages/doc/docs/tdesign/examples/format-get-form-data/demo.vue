<script setup lang="ts">
import { ref } from "vue";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  name: string;
  price: number;
  startDate: string;
  endDate: string;
}

const formData = ref<Data>({
  name: "ftjs",
  price: 12.5,
  startDate: "2024-01-01",
  endDate: "2024-01-31",
});

const columns: FtTdFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "名称",
    type: "input",
    formatGetFormData(val: string) {
      return val?.toUpperCase();
    },
  },
  {
    field: "price",
    title: "价格",
    type: "input-number",
    formatGetFormData(val: number) {
      return val == null ? val : Number(val.toFixed(2));
    },
  },
  {
    title: "日期范围",
    type: "date-range-picker",
    fields: ["startDate", "endDate"],
    formatGetFormData(val: string, ctx) {
      return ctx.index === 0 ? `${val} 00:00:00` : `${val} 23:59:59`;
    },
  },
];

const submitted = ref<Data>();

const onSubmit = async (data: Data) => {
  submitted.value = data;
  console.log("提交", data);
};
</script>

<template>
  <div>
    <FtTdForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>表单内部值（未格式化）：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
    <p v-if="submitted">提交结果（已格式化）：</p>
    <pre v-if="submitted">{{ JSON.stringify(submitted, null, 2) }}</pre>
  </div>
</template>
