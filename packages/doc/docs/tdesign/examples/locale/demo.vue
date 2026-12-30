<script setup lang="ts">
import { ref } from "vue";
import { Button, ConfigProvider } from "tdesign-vue-next";
import tdesignZhCN from "tdesign-vue-next/es/locale/zh_CN";
import tdesignEnUS from "tdesign-vue-next/es/locale/en_US";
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

const tdesignLocale = ref(tdesignZhCN);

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

const switchToZhCN = () => {
  setLocale(zhCN);
  tdesignLocale.value = tdesignZhCN;
};

const switchToEnUS = () => {
  setLocale(enUS);
  tdesignLocale.value = tdesignEnUS;
};

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <Button @click="switchToZhCN">中文</Button>
      <Button @click="switchToEnUS">English</Button>
    </div>
    <ConfigProvider :global-config="tdesignLocale">
      <FtTdForm
        v-model:formData="formData"
        :columns="columns"
        @submit="onSubmit"
      />
    </ConfigProvider>
  </div>
</template>
