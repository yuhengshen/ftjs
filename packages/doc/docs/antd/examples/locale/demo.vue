<script setup lang="ts">
import { ref } from "vue";
import { FtAntdForm, FtAntdFormProps } from "@ftjs/antd";
import { setLocale, zhCN, enUS } from "@ftjs/core";
import { Button, ButtonGroup, ConfigProvider, Space } from "ant-design-vue";
import antdZhCN from "ant-design-vue/lib/locale/zh_CN";
import antdEnUS from "ant-design-vue/lib/locale/en_US";

interface FormData {
  name: string;
  email: string;
}

const antdLocale = ref(antdZhCN);

const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    type: "input",
    title: "姓名 / Name",
    field: "name",
  },
  {
    type: "input",
    title: "邮箱 / Email",
    field: "email",
  },
];

const onSubmit = async (data: FormData) => {
  console.log(data);
};

const switchToZhCN = () => {
  setLocale(zhCN);
  antdLocale.value = antdZhCN;
};

const switchToEnUS = () => {
  setLocale(enUS);
  antdLocale.value = antdEnUS;
};
</script>

<template>
  <div>
    <Space direction="vertical" :size="16" style="width: 100%">
      <ButtonGroup>
        <Button @click="switchToZhCN">中文</Button>
        <Button @click="switchToEnUS">English</Button>
      </ButtonGroup>

      <ConfigProvider :locale="antdLocale">
        <FtAntdForm :columns @submit="onSubmit" />
      </ConfigProvider>
    </Space>
  </div>
</template>
