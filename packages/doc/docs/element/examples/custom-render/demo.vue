<script setup lang="tsx">
import { ref } from "vue";
import { ElButton, ElFormItem, ElInput, ElTag } from "element-plus";
import { FtEleForm, FtEleFormProps } from "@ftjs/element";

interface Data {
  name: string;
  age: number;
}

const isView = ref(false);

const formData = ref<Data>({
  name: "张三",
  age: 20,
});

const columns: FtEleFormProps<Data>["columns"] = [
  {
    field: "name",
    title: "姓名",
    type: "input",
    viewRender: ({ formData }) => (
      <div>
        <span>姓名：{formData.name}</span>
        <span style={{ marginLeft: 12, color: "gray" }}>
          年龄：{formData.age}
        </span>
      </div>
    ),
    editRender: ({ formData }) => (
      <ElFormItem label="姓名">
        <ElInput v-model={formData.name}>
          {{
            suffix: () => (
              <ElTag size="small" type="primary">
                年龄：{formData.age}
              </ElTag>
            ),
          }}
        </ElInput>
      </ElFormItem>
    ),
  },
  {
    field: "age",
    title: "年龄",
    type: "input-number",
  },
];

const onSubmit = async (data: Data) => {
  console.log(data);
};
</script>

<template>
  <div>
    <ElButton style="margin-bottom: 12px" @click="isView = !isView">
      切换{{ isView ? "编辑" : "查看" }}视图
    </ElButton>
    <FtEleForm
      v-model:formData="formData"
      :columns="columns"
      :is-view="isView"
      @submit="onSubmit"
    />
  </div>
</template>
