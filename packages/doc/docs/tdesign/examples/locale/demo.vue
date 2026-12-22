<script setup lang="ts">
import { ref } from "vue";
import { Button } from "tdesign-vue-next";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";
import { setLocale, zhCN, enUS } from "@ftjs/core";

interface Data {
  name: string;
  status: string;
}

const formData = ref<Data>({
  name: "",
  status: "",
});

const columns: FtTdFormProps<Data>["columns"] = [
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
      <Button @click="setLocale(zhCN)">中文</Button>
      <Button @click="setLocale(enUS)">English</Button>
    </div>
    <FtTdForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
  </div>
</template>
