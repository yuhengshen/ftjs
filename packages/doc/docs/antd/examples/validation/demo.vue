<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { message } from "ant-design-vue";
import { FtAntdForm, FtAntdFormProps } from "@ftjs/antd";

interface FormData {
  name: string;
  email: string;
  age?: number;
}

const formData = ref<FormData>({
  name: "",
  email: "",
});

const formRef = useTemplateRef("form");

const columns: FtAntdFormProps<FormData>["columns"] = [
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
      { type: "email", message: "邮箱格式不正确" },
    ],
  },
  {
    field: "age",
    title: "年龄",
    type: "input-number",
    rules: [
      {
        validator: async (_, value) => {
          if (value != null && value < 18) {
            return Promise.reject(new Error("年龄不能小于 18"));
          }
        },
      },
    ],
  },
];

const onSubmit = async (data: FormData) => {
  message.success("校验通过，已提交");
  console.log("提交", data);
};

async function handleValidate() {
  const result = await formRef.value?.validate();
  if (result === "valid") {
    message.success("校验通过");
  } else if (result === "invalid") {
    message.error("校验失败，请检查表单");
  }
}

async function handleSubmit() {
  await formRef.value?.submit();
}
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <a-button @click="handleValidate">仅校验</a-button>
      <a-button @click="handleSubmit">手动提交</a-button>
    </div>
    <FtAntdForm
      ref="form"
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
