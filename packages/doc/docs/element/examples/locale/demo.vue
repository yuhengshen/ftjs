<script setup lang="ts">
import { ref } from "vue";
import { ElButton, ElConfigProvider } from "element-plus";
import elZhCn from "element-plus/es/locale/lang/zh-cn";
import elEn from "element-plus/es/locale/lang/en";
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

const elLocale = ref(elZhCn);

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

const switchToZhCN = () => {
  setLocale(zhCN);
  elLocale.value = elZhCn;
};

const switchToEnUS = () => {
  setLocale(enUS);
  elLocale.value = elEn;
};

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <ElButton @click="switchToZhCN">中文</ElButton>
      <ElButton @click="switchToEnUS">English</ElButton>
    </div>
    <ElConfigProvider :locale="elLocale">
      <FtEleForm
        v-model:formData="formData"
        :columns="columns"
        @submit="onSubmit"
      />
    </ElConfigProvider>
  </div>
</template>
