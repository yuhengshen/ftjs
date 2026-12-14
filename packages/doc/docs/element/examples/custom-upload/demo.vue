<template>
  <div>
    <ElSwitch
      v-model="isView"
      active-text="查看"
      inactive-text="编辑"
      style="margin-bottom: 10px"
    />

    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      :is-view="isView"
    />
    <div>
      <p>当前表单数据：</p>
      <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { FtEleForm, FtEleFormProps } from "@ftjs/element";
import { ref } from "vue";
import { ElSwitch, type UploadUserFile } from "element-plus";
import registerUpload from "../../register-upload";

const isView = ref(false);

// 注册自定义上传组件
registerUpload();

interface FormData {
  files?: UploadUserFile[];
  description?: string;
}

const formData = ref<FormData>({
  files: [],
});

const columns: FtEleFormProps<FormData>["columns"] = [
  {
    field: "files",
    title: "附件",
    type: "custom-upload",
    defaultValue: [],
    props: {
      multiple: true,
      limit: 5,
    },
  },
  {
    field: "description",
    title: "备注",
    type: "input",
    extra: "填写文件的用途说明",
  },
];
</script>
