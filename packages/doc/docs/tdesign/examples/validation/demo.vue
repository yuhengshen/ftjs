<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { Button, MessagePlugin } from "tdesign-vue-next";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  name: string;
  email: string;
  age?: number;
}

const formData = ref<Data>({
  name: "",
  email: "",
});

const formRef = useTemplateRef("form");

const columns: FtTdFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [
      { required: true, message: "请输入姓名" },
      { min: 2, max: 10, message: "姓名长度为 2-10 个字符" },
    ],
  },
  {
    field: "email",
    title: "邮箱",
    type: "input",
    rules: [
      { required: true, message: "请输入邮箱" },
      {
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: "邮箱格式不正确",
      },
    ],
  },
  {
    field: "age",
    title: "年龄",
    type: "input-number",
  },
];

const onSubmit = async (data: Data) => {
  MessagePlugin.success("校验通过，已提交");
  console.log("提交", data);
};

async function handleValidate() {
  const result = await formRef.value?.validate();
  if (result === "valid") MessagePlugin.success("校验通过");
  else if (result === "invalid") MessagePlugin.error("校验失败，请检查表单");
}

async function handleSubmit() {
  await formRef.value?.submit();
}
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <Button @click="handleValidate">仅校验</Button>
      <Button @click="handleSubmit">手动提交</Button>
    </div>
    <FtTdForm
      ref="form"
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
