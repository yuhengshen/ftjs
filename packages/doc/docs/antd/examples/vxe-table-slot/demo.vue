<script setup lang="tsx">
import { ref, useTemplateRef } from "vue";
import {
  message,
  Tag,
  ButtonGroup,
  Button,
  Input,
  Select,
} from "ant-design-vue";
import { FtVxeTable, FtVxeTableProps } from "@ftjs/antd";

interface Row {
  id: number;
  name: string;
  tags: string[];
  status: number;
}

const tableData = ref<Row[]>([
  { id: 1, name: "张三", tags: ["管理", "研发"], status: 1 },
  { id: 2, name: "李四", tags: ["设计"], status: 0 },
  { id: 3, name: "王五", tags: ["运营", "市场"], status: 1 },
]);

const tableRef = useTemplateRef("tableRef");

const columns: FtVxeTableProps<Row, any>["columns"] = [
  {
    field: "name",
    title: "姓名",
    minWidth: 120,
    edit: "input",
  },
  {
    field: "tags",
    title: "标签",
    minWidth: 180,
    slots: {
      default: ({ row }) => (
        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
          {row.tags?.map(tag => <Tag color="blue">{tag}</Tag>)}
        </div>
      ),
      edit: ({ row }) => (
        <Input
          value={row.tags.join(",")}
          onChange={(e: Event) => {
            row.tags = (e.target as HTMLInputElement).value
              .split(",")
              .map(v => v.trim())
              .filter(Boolean);
          }}
        />
      ),
    },
  },
  {
    field: "status",
    title: "状态",
    minWidth: 100,
    formatter: ({ cellValue }) => (cellValue === 1 ? "正常" : "禁用"),
    slots: {
      default: ({ row }) => (
        <Tag color={row.status === 1 ? "green" : "red"}>
          {row.status === 1 ? "正常" : "禁用"}
        </Tag>
      ),
      edit: ({ row }) => (
        <Select
          style={{ width: "100%" }}
          value={row.status}
          options={[
            { label: "正常", value: 1 },
            { label: "禁用", value: 0 },
          ]}
          onChange={(v: number) => {
            row.status = v;
          }}
        />
      ),
    },
  },
  {
    field: "_action",
    title: "操作",
    minWidth: 160,
    fixed: "right",
    slots: {
      default: ({ row }) => (
        <ButtonGroup>
          <Button type="link" size="small" onClick={() => handleEdit(row)}>
            编辑
          </Button>
        </ButtonGroup>
      ),
      edit: ({ row }) => (
        <ButtonGroup>
          <Button type="link" size="small" onClick={() => handleSave(row)}>
            保存
          </Button>
          <Button type="link" size="small" onClick={() => handleCancel(row)}>
            取消
          </Button>
        </ButtonGroup>
      ),
    },
  },
];

function handleEdit(row: Row) {
  tableRef.value?.gridRef?.setEditRow(row);
}

async function handleSave(row: Row) {
  const grid = tableRef.value?.gridRef;
  if (!grid) return;
  await grid.clearEdit();
  // 同步到 vxe 的原始快照，否则再次取消会回退到最初的值
  await grid.reloadRow(row);
  message.success("已保存");
}

async function handleCancel(row: Row) {
  const grid = tableRef.value?.gridRef;
  if (!grid) return;
  await grid.clearEdit();
  await grid.revertData(row);
}
</script>

<template>
  <div style="height: 380px; display: flex; flex-direction: column">
    <FtVxeTable
      ref="tableRef"
      v-model:tableData="tableData"
      :columns="columns"
      hide-pagination
    />
  </div>
</template>
