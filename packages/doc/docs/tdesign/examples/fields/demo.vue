<script setup lang="ts">
import { ref } from "vue";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  startTime: string;
  endTime: string;
  monthStart?: string;
  monthEnd?: string;
  onlyStart?: string;
}

const formData = ref<Data>({
  startTime: "2024-01-01",
  endTime: "2024-01-31",
});

const columns: FtTdFormProps<Data>["columns"] = [
  {
    title: "时间范围",
    type: "date-range-picker",
    fields: ["startTime", "endTime"],
    props: {
      valueType: "YYYY-MM-DD",
    },
    defaultValue: ["2024-01-01", "2024-01-31"],
  },
  {
    title: "月份范围",
    type: "date-range-picker",
    fields: ["monthStart", "monthEnd"],
    props: {
      mode: "month",
      valueType: "YYYY-MM",
    },
    defaultValue: ["2024-01", "2024-03"],
  },
  {
    title: "只保留开始日期",
    type: "date-range-picker",
    fields: ["onlyStart", "-"],
    props: {
      valueType: "YYYY-MM-DD",
    },
  },
];

const onSubmit = async (data: Data) => {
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
    <p>当前值（fields 拆分后的结构）：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
