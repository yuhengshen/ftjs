<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { ElButton, ElMessage } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";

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

const columns: FtEleFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    rules: [
      { required: true, message: "请输入姓名", trigger: "blur" },
      { min: 2, max: 10, message: "姓名长度为 2-10 个字符", trigger: "blur" },
    ],
  },
  {
    field: "email",
    title: "邮箱",
    type: "input",
    rules: [
      { required: true, message: "请输入邮箱", trigger: "blur" },
      { type: "email", message: "邮箱格式不正确", trigger: "blur" },
    ],
  },
  {
    field: "age",
    title: "年龄",
    type: "input-number",
    rules: [
      {
        validator: (_rule, value, callback) => {
          if (value != null && value < 18) {
            callback(new Error("年龄不能小于 18"));
          } else {
            callback();
          }
        },
        trigger: "change",
      },
    ],
  },
];

const onSubmit = async (data: Data) => {
  ElMessage.success("校验通过，已提交");
  console.log("提交", data);
};

async function handleValidate() {
  const result = await formRef.value?.validate();
  if (result === "valid") ElMessage.success("校验通过");
  else if (result === "invalid") ElMessage.error("校验失败，请检查表单");
}

async function handleSubmit() {
  await formRef.value?.submit();
}
</script>

<template>
  <div>
    <div style="margin-bottom: 12px; display: flex; gap: 8px">
      <ElButton @click="handleValidate">仅校验</ElButton>
      <ElButton @click="handleSubmit">手动提交</ElButton>
    </div>
    <FtEleForm
      ref="form"
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
