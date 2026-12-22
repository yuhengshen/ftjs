<script setup lang="ts">
import { computed, ref } from "vue";
import { FtAntdForm, FtAntdFormProps } from "@ftjs/antd";

interface FormData {
  type: string;
  idCard?: string;
  companyName?: string;
  invoiceTitle?: string;
  hasInvoice: boolean;
  city?: string;
}

const formData = ref<FormData>({
  type: "person",
  hasInvoice: false,
});

const cityOptions = computed(() =>
  formData.value.type === "company"
    ? [
        { label: "北京", value: "beijing" },
        { label: "上海", value: "shanghai" },
      ]
    : [],
);

const columns: FtAntdFormProps<FormData>["columns"] = [
  {
    field: "type",
    title: "类型",
    type: "radio",
    props: {
      options: [
        { label: "个人", value: "person" },
        { label: "企业", value: "company" },
      ],
    },
    control: [
      { field: "idCard", value: "person" },
      { field: "companyName", value: "company" },
      // 函数条件只依赖当前控制列的值
      { field: "city", value: ({ val }) => val === "company" },
      // 多字段控制同一目标字段：type 为 company 且 hasInvoice 为 true 才显示
      { field: "invoiceTitle", value: "company" },
    ],
  },
  {
    field: "idCard",
    title: "身份证号",
    type: "input",
    rules: [{ required: true, message: "请输入身份证号" }],
  },
  {
    field: "companyName",
    title: "企业名称",
    type: "input",
    rules: [{ required: true, message: "请输入企业名称" }],
  },
  {
    field: "city",
    title: "所在城市",
    type: "select",
    props: {
      options: cityOptions,
    },
    watch({ val }) {
      console.log("城市变化", val);
    },
  },
  {
    field: "hasInvoice",
    title: "是否开票",
    type: "switch",
    props: {
      checkedChildren: "是",
      unCheckedChildren: "否",
    },
    control: [{ field: "invoiceTitle", value: true }],
  },
  {
    field: "invoiceTitle",
    title: "发票抬头",
    type: "input",
  },
];

const onSubmit = async (data: FormData) => {
  console.log("提交", data);
};
</script>

<template>
  <div>
    <FtAntdForm
      v-model:formData="formData"
      :columns="columns"
      @submit="onSubmit"
    />
    <p>当前值：</p>
    <pre>{{ JSON.stringify(formData, null, 2) }}</pre>
  </div>
</template>
