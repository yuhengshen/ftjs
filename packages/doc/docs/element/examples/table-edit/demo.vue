<script setup lang="tsx">
import { ref, useTemplateRef } from "vue";
import { ElButton, ElButtonGroup, ElMessage, ElTag } from "element-plus";
import { FtEleVxeTable, FtEleVxeTableProps } from "@ftjs/element/vxe-table";

interface Row {
  id: number;
  name: string;
  age: number;
  status: number;
  tags: string[];
}

const tableData = ref<Row[]>([
  { id: 1, name: "张三", age: 28, status: 1, tags: ["管理"] },
  { id: 2, name: "李四", age: 35, status: 0, tags: ["设计", "研发"] },
]);

const tableRef = useTemplateRef("table");

const columns: FtEleVxeTableProps<Row, any>["columns"] = [
  {
    field: "name",
    title: "姓名",
    minWidth: 140,
    edit: {
      type: "input",
      rules: [{ required: true, content: "请输入姓名" }],
    },
  },
  {
    field: "age",
    title: "年龄",
    minWidth: 120,
    edit: {
      type: "input-number",
      rules: [
        {
          validator: ({ cellValue }) => {
            if (cellValue != null && cellValue > 100) {
              return new Error("年龄不能大于 100");
            }
          },
        },
      ],
    },
  },
  {
    field: "status",
    title: "状态",
    minWidth: 120,
    edit: {
      type: "select",
      props: {
        options: [
          { label: "正常", value: 1 },
          { label: "禁用", value: 0 },
        ],
      },
    },
    slots: {
      default: ({ row }) => (
        <ElTag type={row.status === 1 ? "success" : "danger"}>
          {row.status === 1 ? "正常" : "禁用"}
        </ElTag>
      ),
    },
  },
  {
    field: "tags",
    title: "标签",
    minWidth: 180,
    slots: {
      default: ({ row }) =>
        row.tags.map(tag => <ElTag style={{ marginRight: 4 }}>{tag}</ElTag>),
      edit: ({ row }) => (
        <input
          class="el-input__inner"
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
    field: "_action",
    title: "操作",
    minWidth: 150,
    fixed: "right",
    slots: {
      default: ({ row }) => (
        <ElButtonGroup>
          <ElButton type="primary" link onClick={() => handleEdit(row)}>
            编辑
          </ElButton>
        </ElButtonGroup>
      ),
      edit: ({ row }) => (
        <ElButtonGroup>
          <ElButton type="primary" link onClick={() => handleSave(row)}>
            保存
          </ElButton>
          <ElButton type="danger" link onClick={() => handleCancel(row)}>
            取消
          </ElButton>
        </ElButtonGroup>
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
  const errors = await grid.validate(row);
  if (errors) {
    ElMessage.error("请先修正校验错误");
    return;
  }
  await grid.clearEdit();
  await grid.reloadRow(row);
  ElMessage.success("已保存");
}

async function handleCancel(row: Row) {
  const grid = tableRef.value?.gridRef;
  if (!grid) return;
  await grid.clearEdit();
  await grid.revertData(row);
}
</script>

<template>
  <div style="height: 420px; display: flex; flex-direction: column">
    <FtEleVxeTable
      ref="table"
      v-model:tableData="tableData"
      :columns="columns"
      hide-pagination
    />
  </div>
</template>
