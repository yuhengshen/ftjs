<script setup lang="tsx">
import { ref } from "vue";
import { Button, FormItem, Input, Tag } from "tdesign-vue-next";
import { FtTdForm, FtTdFormProps } from "@ftjs/tdesign";

interface Data {
  name: string;
  age: number;
}

const isView = ref(false);

const formData = ref<Data>({
  name: "张三",
  age: 20,
});

const columns: FtTdFormProps<Data>["columns"] = [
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
      <FormItem label="姓名" name="name">
        <Input v-model:value={formData.name}>
          {{
            suffix: () => (
              <Tag style={{ height: "100%" }} theme="primary">
                年龄：{formData.age}
              </Tag>
            ),
          }}
        </Input>
      </FormItem>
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
    <Button style="margin-bottom: 12px" @click="isView = !isView">
      切换{{ isView ? "编辑" : "查看" }}视图
    </Button>
    <FtTdForm
      v-model:formData="formData"
      :columns="columns"
      :is-view="isView"
      @submit="onSubmit"
    />
  </div>
</template>
