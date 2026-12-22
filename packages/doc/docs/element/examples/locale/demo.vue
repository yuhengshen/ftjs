<script setup lang="ts">
import { ref } from "vue";
import { ElButton } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";
import { setLocale, zhCN, enUS } from "@ftjs/core";

interface Data {
  name: string;
  status: string;
}

const formData = ref<Data>({
  name: "",
  status: "",
});

const columns: FtEleFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名 / Name",
    type: "input",
  },
  {
    field: "status",
    title: "状态 / Status",
    type: "select",
    props: {
      options: [
        { label: "启用 / Enabled", value: "1" },
        { label: "禁用 / Disabled", value: "0" },
      ],
    },
  },
];

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <ElButton @click="setLocale(zhCN)">中文</ElButton>
      <ElButton @click="setLocale(enUS)">English</ElButton>
    </div>
    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
  </div>
</template>
