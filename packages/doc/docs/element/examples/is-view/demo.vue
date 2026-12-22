<script setup lang="ts">
import { ref } from "vue";
import { ElSwitch } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";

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

const columns: FtEleFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
  },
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
    props: {
      type: "daterange",
      valueFormat: "YYYY-MM-DD",
    },
  },
  {
    field: "enabled",
    title: "是否启用",
    type: "switch",
  },
  {
    field: "remark",
    title: "备注",
    type: "input",
    // 单独指定该列不随表单切换查看态
    isView: false,
  },
];

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <ElSwitch
      v-model="isView"
      active-text="查看"
      inactive-text="编辑"
      style="margin-bottom: 12px"
    />
    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      :is-view="isView"
      @submit="onSubmit"
    />
  </div>
</template>
