<script setup lang="ts">
import { FtEleForm, FtEleFormProps, type FormLabelMode } from "@ftjs/element";
import { ref } from "vue";
import { columns, type Data } from "./config";
import { ElMessage, ElSwitch } from "element-plus";

const formData = ref<Data>();
const isView = ref(false);
const labelMode = ref<FormLabelMode>("default");

const handleSubmit = (data: Data) => {
  console.log(data);
  ElMessage.success("提交成功，请查看控制台");
};
</script>

<template>
  <div>
    <ElSwitch
      v-model="isView"
      active-text="查看"
      inactive-text="编辑"
      style="margin-bottom: 10px"
    />
    <ElSwitch
      v-model="labelMode"
      active-value="floating"
      inactive-value="default"
      active-text="浮动标签"
      inactive-text="默认标签"
      style="margin-bottom: 10px; margin-left: 16px"
    />
    <FtEleForm
      v-model:formData="formData"
      :is-view
      :label-mode="labelMode"
      :columns
      @submit="handleSubmit"
    />
  </div>
</template>
