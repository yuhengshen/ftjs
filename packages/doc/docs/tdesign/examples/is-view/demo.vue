<script setup lang="ts">
import { ref } from "vue";
import { Switch } from "tdesign-vue-next";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  name: string;
  status: string;
  date: string[];
  enabled: boolean;
  remark?: string;
}

const isView = ref(false);

const formData = ref<Data>({
  name: "张三",
  status: "1",
  date: ["2024-01-01", "2024-01-31"],
  enabled: true,
  remark: "查看模式下展示为普通文本",
});

const columns: FtTdFormProps<Data>["columns"] = [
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
    type: "date-range-picker",
  },
  { field: "enabled", title: "是否启用", type: "switch" },
  {
    field: "remark",
    title: "备注",
    type: "textarea",
    isView: false,
  },
];

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <Switch
      v-model:value="isView"
      :label="['查看', '编辑']"
      style="margin-bottom: 12px"
    />
    <FtTdForm
      v-model:formData="formData"
      :columns="columns"
      :is-view="isView"
      @submit="onSubmit"
    />
  </div>
</template>
