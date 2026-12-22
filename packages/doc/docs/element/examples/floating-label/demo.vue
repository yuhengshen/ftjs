<script setup lang="ts">
import { ref } from "vue";
import { ElSwitch } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";

interface Data {
  name: string;
  status: string;
  date: string[];
  amount?: number;
  enabled: boolean;
  remark?: string;
}

const labelMode = ref<"default" | "floating">("floating");

const formData = ref<Data>({
  name: "张三",
  status: "1",
  date: [],
  amount: 100,
  enabled: true,
  remark: "",
});

const columns: FtEleFormProps<Data>["columns"] = [
  { field: "name", title: "姓名", type: "input" },
  {
    field: "status",
    title: "状态",
    type: "select",
    props: {
      options: [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ],
    },
  },
  {
    field: "date",
    title: "日期范围",
    type: "date-picker",
    props: { type: "daterange", valueFormat: "YYYY-MM-DD" },
  },
  { field: "amount", title: "金额", type: "input-number" },
  { field: "enabled", title: "启用", type: "switch" },
  {
    field: "remark",
    title: "备注",
    type: "input",
    props: { type: "textarea", rows: 2 },
  },
];

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <ElSwitch
      v-model="labelMode"
      active-value="floating"
      inactive-value="default"
      active-text="浮动标签"
      inactive-text="默认标签"
      style="margin-bottom: 16px"
    />
    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      :label-mode="labelMode"
      @submit="onSubmit"
    />
  </div>
</template>
