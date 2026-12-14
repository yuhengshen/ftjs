<script setup lang="ts" generic="T extends Record<string, any>">
import { useLocale } from "@ftjs/core";
import { ElButton, ElDialog, ElTree } from "element-plus";
import { computed, ref, watch } from "vue";

export interface ColumnsSettingNode {
  field: string;
  title?: string;
  children?: ColumnsSettingNode[];
}

interface TreeNode {
  label?: string;
  key: string;
  children?: TreeNode[];
}

const props = defineProps<{
  /**
   * 弹窗是否可见
   */
  visible: boolean;
  /**
   * 列定义
   */
  columns: ColumnsSettingNode[];
  /**
   * 显示的列
   */
  checked: string[];
  /**
   * 列的排序
   */
  sort: Record<string, number>;
  /**
   * 弹窗层级
   */
  zIndex?: number;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "save", v: { checked: string[]; sort: Record<string, number> }): void;
  (e: "reset"): void;
}>();

const locale = useLocale();

const SETTING_ALL_KEY = "__all";

const treeData = ref<TreeNode[]>([]);
const checkedKeys = ref<string[]>([]);
let oldLeaves: ColumnsSettingNode[] = [];

const flatten = (nodes: ColumnsSettingNode[]): ColumnsSettingNode[] => {
  const result: ColumnsSettingNode[] = [];
  for (const node of nodes) {
    if (node.children?.length) {
      result.push(...flatten(node.children));
    } else {
      result.push(node);
    }
  }
  return result;
};

const buildTree = () => {
  const sortValue = (field: string, fallback: number) =>
    props.sort[field] ?? fallback;

  const buildNodes = (nodes: ColumnsSettingNode[]): TreeNode[] => {
    const children = nodes.map((node, idx) => {
      return {
        label: node.title,
        key: node.field,
        children: node.children?.length ? buildNodes(node.children) : undefined,
        _sort: sortValue(node.field, idx),
      } as TreeNode;
    });
    children.sort((a: any, b: any) => a._sort - b._sort);
    return children;
  };

  treeData.value = [
    {
      label: locale.value.searchSettings.selectAll,
      key: SETTING_ALL_KEY,
      children: buildNodes(props.columns),
    },
  ];
  oldLeaves = flatten(props.columns).sort(
    (a, b) => sortValue(a.field, 0) - sortValue(b.field, 0),
  );
};

/**
 * 获取树上的叶子节点顺序
 */
const getLeaves = (nodes: TreeNode[]): TreeNode[] => {
  return nodes.flatMap(node => {
    if (node.children?.length) {
      return getLeaves(node.children);
    }
    return node.key === SETTING_ALL_KEY ? [] : [node];
  });
};

watch(
  () => props.visible,
  visible => {
    if (!visible) return;
    buildTree();
    checkedKeys.value = props.checked.filter(
      field => field !== SETTING_ALL_KEY,
    );
  },
  { immediate: true },
);

const close = () => emit("update:visible", false);

const treeRef = ref<InstanceType<typeof ElTree>>();

const onCheck = () => {
  // 通过 tree 实例读取，保证父节点联动结果准确
  checkedKeys.value = (treeRef.value?.getCheckedKeys(true) ?? []) as string[];
};

const onSave = () => {
  const leaves = getLeaves(treeData.value[0].children ?? []);
  const leafFields = new Set(leaves.map(leaf => leaf.key));
  const checked = (
    (treeRef.value?.getCheckedKeys(true) ?? checkedKeys.value) as string[]
  ).filter(key => key !== SETTING_ALL_KEY && leafFields.has(key));

  // 按位置重新分配旧的排序值，实现拖拽后的顺序
  const sort: Record<string, number> = {};
  leaves.forEach((leaf, idx) => {
    const oldLeaf = oldLeaves[idx];
    sort[leaf.key] = oldLeaf ? (props.sort[oldLeaf.field] ?? idx) : idx;
  });

  emit("save", { checked, sort });
  close();
};

const onReset = () => {
  emit("reset");
  close();
};

const allowDrop = (
  draggingNode: any,
  dropNode: any,
  type: "prev" | "inner" | "next",
) => {
  if (dropNode?.data?.key === SETTING_ALL_KEY) return false;
  // 只允许同级拖拽排序，避免破坏分组表头结构
  if (type === "inner") return false;
  return draggingNode?.parent === dropNode?.parent;
};

const title = computed(() => locale.value.searchSettings.title);
const dragHint = computed(() => locale.value.searchSettings.dragHint);
</script>

<template>
  <ElDialog
    :model-value="visible"
    :width="280"
    :z-index="zIndex"
    :destroy-on-close="true"
    append-to-body
    @update:model-value="v => emit('update:visible', v)"
  >
    <template #header>
      <span>
        {{ title }}
        <span style="font-size: 12px; color: gray">{{ dragHint }}</span>
      </span>
    </template>

    <ElTree
      ref="treeRef"
      :data="treeData"
      node-key="key"
      show-checkbox
      draggable
      default-expand-all
      :default-checked-keys="checkedKeys"
      :props="{ label: 'label', children: 'children' }"
      :allow-drop="allowDrop"
      @check="onCheck"
    >
      <template #default="{ data }">
        <span style="display: flex; align-items: center; width: 100%">
          <span>{{ data.label }}</span>
          <span
            v-if="data.key !== '__all'"
            style="margin-left: auto; color: gray"
          >
            ☰
          </span>
        </span>
      </template>
    </ElTree>

    <template #footer>
      <div style="text-align: center">
        <ElButton type="danger" @click="onReset">
          {{ locale.searchSettings.reset }}
        </ElButton>
        <ElButton type="primary" @click="onSave">
          {{ locale.searchSettings.save }}
        </ElButton>
      </div>
    </template>
  </ElDialog>
</template>
