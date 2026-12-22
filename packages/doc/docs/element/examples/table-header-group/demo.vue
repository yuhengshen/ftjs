<script setup lang="ts">
import { ref } from "vue";
import { FtEleVxeTable, FtEleVxeTableProps } from "@ftjs/element/vxe-table";

interface Row {
  id: number;
  name: string;
  age: number;
  address: string;
  status: number;
  phone: string;
}

const tableData = ref<Row[]>([
  {
    id: 1,
    name: "张三",
    age: 28,
    address: "北京市朝阳区",
    status: 1,
    phone: "13800000001",
  },
  {
    id: 2,
    name: "李四",
    age: 32,
    address: "上海市浦东新区",
    status: 0,
    phone: "13800000002",
  },
]);

const columns: FtEleVxeTableProps<Row, any>["columns"] = [
  { field: "name", title: "姓名", minWidth: 100, fixed: "left" },
  {
    field: "_base",
    title: "基本信息",
    children: [
      { field: "age", title: "年龄", minWidth: 80, sortable: true },
      { field: "address", title: "地址", minWidth: 180 },
    ],
  },
  {
    field: "_contact",
    title: "联系方式",
    children: [
      { field: "phone", title: "手机号", minWidth: 140 },
      {
        field: "status",
        title: "状态",
        minWidth: 100,
        search: {
          type: "select",
          props: {
            options: [
              { label: "正常", value: 1 },
              { label: "禁用", value: 0 },
            ],
          },
        },
      },
    ],
  },
];

const onSubmit = async () => {};
</script>

<template>
  <div style="height: 380px; display: flex; flex-direction: column">
    <FtEleVxeTable
      v-model:tableData="tableData"
      :columns="columns"
      hide-pagination
    />
  </div>
</template>
