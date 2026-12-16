<script lang="ts">
export interface ColumnsSettingNode {
  field: string;
  title?: string;
}
</script>

<script setup lang="ts">
import { useLocale } from "@ftjs/core";
import { Menu, Refresh } from "@element-plus/icons-vue";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

const props = defineProps<{
  /**
   * 浮层是否可见
   */
  visible: boolean;
  /**
   * 搜索字段列表
   */
  columns: ColumnsSettingNode[];
  /**
   * 显示的字段
   */
  checked: string[];
  /**
   * 字段排序
   */
  sort: Record<string, number>;
  /**
   * 触发按钮，用于浮层定位
   */
  anchorEl?: HTMLElement | null;
  /**
   * 层级
   */
  zIndex?: number;
}>();

const emit = defineEmits<{
  (e: "update:visible", v: boolean): void;
  (e: "save", v: { checked: string[]; sort: Record<string, number> }): void;
  (e: "reset"): void;
}>();

const locale = useLocale();

interface Row {
  key: string;
  label?: string;
}

const rows = ref<Row[]>([]);
const checkedKeys = ref<Set<string>>(new Set());
let originChecked: string[] = [];

/**
 * 按当前排序配置生成扁平行
 */
const buildRows = () => {
  const sortValue = (field: string, fallback: number) =>
    props.sort[field] ?? fallback;

  rows.value = props.columns
    .map((column, index) => ({
      key: column.field,
      label: column.title,
      order: sortValue(column.field, index),
    }))
    .sort((a, b) => a.order - b.order)
    .map(({ key, label }) => ({ key, label }));
};

const allChecked = computed(() => {
  return (
    rows.value.length > 0 &&
    rows.value.every(row => checkedKeys.value.has(row.key))
  );
});

const someChecked = computed(() => {
  return checkedKeys.value.size > 0 && !allChecked.value;
});

const toggleAll = () => {
  if (allChecked.value) {
    checkedKeys.value = new Set();
    return;
  }
  checkedKeys.value = new Set(rows.value.map(row => row.key));
};

const toggleOne = (key: string) => {
  const next = new Set(checkedKeys.value);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  checkedKeys.value = next;
};

/* ------------------------------ 拖拽排序 ------------------------------ */

const dragKey = ref<string | null>(null);
const dragOverKey = ref<string | null>(null);
const dragPosition = ref<"top" | "bottom" | null>(null);

const isDraggable = computed(() => rows.value.length > 1);

const onDragStart = (row: Row, event: DragEvent) => {
  if (!isDraggable.value) return;
  dragKey.value = row.key;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", row.key);
  }
};

const onDragOver = (row: Row, event: DragEvent) => {
  if (!dragKey.value || row.key === dragKey.value) return;
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  dragOverKey.value = row.key;
  dragPosition.value =
    event.clientY - rect.top < rect.height / 2 ? "top" : "bottom";
};

const onDrop = (row: Row) => {
  const fromKey = dragKey.value;
  const position = dragPosition.value;

  if (fromKey && position && fromKey !== row.key) {
    const list = [...rows.value];
    const fromIndex = list.findIndex(item => item.key === fromKey);
    if (fromIndex >= 0) {
      const [moved] = list.splice(fromIndex, 1);
      const targetIndex = list.findIndex(item => item.key === row.key);
      if (targetIndex >= 0) {
        list.splice(
          position === "bottom" ? targetIndex + 1 : targetIndex,
          0,
          moved,
        );
        rows.value = list;
      }
    }
  }

  onDragEnd();
};

const onDragEnd = () => {
  dragKey.value = null;
  dragOverKey.value = null;
  dragPosition.value = null;
};

/* ------------------------------ 弹层定位 ------------------------------ */

const panelRef = ref<HTMLElement>();
const panelStyle = ref<Record<string, string>>({});

const updatePosition = async () => {
  const anchor = props.anchorEl;
  if (!anchor) return;
  await nextTick();

  const rect = anchor.getBoundingClientRect();
  const panel = panelRef.value;
  const panelHeight = panel?.offsetHeight ?? 360;
  const panelWidth = panel?.offsetWidth ?? 260;

  const spaceBelow = window.innerHeight - rect.bottom;
  const top =
    spaceBelow < panelHeight + 12
      ? Math.max(8, rect.top - panelHeight - 6)
      : rect.bottom + 6;

  const left = Math.min(
    Math.max(8, rect.right - panelWidth),
    window.innerWidth - panelWidth - 8,
  );

  panelStyle.value = {
    position: "fixed",
    top: `${top}px`,
    left: `${left}px`,
    zIndex: String(props.zIndex ?? 2000),
  };
};

watch(
  () => props.visible,
  visible => {
    if (!visible) return;
    buildRows();
    originChecked = [...props.checked];
    checkedKeys.value = new Set(props.checked);
    updatePosition();
  },
  { immediate: true },
);

/* ------------------------------ 操作 ------------------------------ */

const close = () => emit("update:visible", false);

const onSave = () => {
  const sort: Record<string, number> = {};
  const checked: string[] = [];
  rows.value.forEach((row, index) => {
    sort[row.key] = index;
    if (checkedKeys.value.has(row.key)) checked.push(row.key);
  });
  emit("save", { checked, sort });
  close();
};

const onReset = () => {
  emit("reset");
  close();
};

const onCancel = () => {
  checkedKeys.value = new Set(originChecked);
  close();
};

const onDocumentClick = (event: MouseEvent) => {
  if (!props.visible) return;
  const target = event.target as Node;
  if (panelRef.value?.contains(target)) return;
  if (props.anchorEl?.contains(target)) return;
  close();
};

watch(
  () => props.visible,
  visible => {
    if (visible) {
      document.addEventListener("mousedown", onDocumentClick);
    } else {
      document.removeEventListener("mousedown", onDocumentClick);
    }
  },
);

onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onDocumentClick);
});

const title = computed(() => locale.value.searchSettings.title);
</script>

<template>
  <Teleport to="body">
    <Transition name="ft-colset-fade">
      <div
        v-if="visible"
        ref="panelRef"
        class="ft-colset"
        :style="panelStyle"
        @mousedown.stop
      >
        <div class="ft-colset__header">
          <button
            type="button"
            class="ft-colset__checkbox"
            :class="{
              'is-checked': allChecked,
              'is-indeterminate': someChecked,
            }"
            :title="title"
            @click="toggleAll"
          >
            <span class="ft-colset__checkbox-inner" />
          </button>
          <span class="ft-colset__all" @click="toggleAll">
            {{ locale.searchSettings.selectAll }}
          </span>
        </div>

        <div class="ft-colset__body">
          <div
            v-for="row in rows"
            :key="row.key"
            class="ft-colset__row"
            :class="{
              'is-drag-origin': dragKey === row.key,
              'is-drag-over-top':
                dragOverKey === row.key && dragPosition === 'top',
              'is-drag-over-bottom':
                dragOverKey === row.key && dragPosition === 'bottom',
            }"
            :draggable="isDraggable"
            @dragstart="onDragStart(row, $event)"
            @dragover="onDragOver(row, $event)"
            @drop="onDrop(row)"
            @dragend="onDragEnd"
          >
            <span
              class="ft-colset__checkbox"
              :class="{ 'is-checked': checkedKeys.has(row.key) }"
              :title="checkedKeys.has(row.key) ? '隐藏该字段' : '显示该字段'"
              @click.prevent="toggleOne(row.key)"
            >
              <span class="ft-colset__checkbox-inner" />
            </span>

            <span
              class="ft-colset__grip"
              :class="{ 'is-disabled': !isDraggable }"
            >
              <Menu />
            </span>

            <span class="ft-colset__name" :title="row.label">
              {{ row.label }}
            </span>
          </div>
        </div>

        <div class="ft-colset__footer">
          <button type="button" class="ft-colset__btn" @click="onReset">
            <Refresh class="ft-colset__btn-icon" />
            {{ locale.searchSettings.reset }}
          </button>
          <button type="button" class="ft-colset__btn" @click="onCancel">
            {{ locale.searchSettings.cancel ?? "取消" }}
          </button>
          <button
            type="button"
            class="ft-colset__btn is-primary"
            @click="onSave"
          >
            {{ locale.searchSettings.save }}
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ft-colset {
  width: 260px;
  background: var(--el-bg-color-overlay, #fff);
  border: 1px solid var(--el-border-color-light, #e4e7ed);
  border-radius: 6px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 12%);
  font-size: 13px;
  color: var(--el-text-color-regular, #606266);
  display: flex;
  flex-direction: column;
  max-height: 70vh;
  user-select: none;
}

.ft-colset__header,
.ft-colset__row {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 8px;
  gap: 6px;
}

.ft-colset__header {
  border-bottom: 1px solid var(--el-border-color-lighter, #ebeef5);
  flex-shrink: 0;
  font-weight: 600;
}

.ft-colset__all {
  cursor: pointer;
}

.ft-colset__body {
  overflow-y: auto;
  flex: 1;
  padding: 2px 0;
}

.ft-colset__row {
  position: relative;
  cursor: default;
}

.ft-colset__row:hover {
  background: var(--el-fill-color-light, #f5f7fa);
}

.ft-colset__row.is-drag-origin {
  opacity: 0.4;
}

.ft-colset__row.is-drag-over-top::after,
.ft-colset__row.is-drag-over-bottom::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  height: 2px;
  background: var(--el-color-primary, #409eff);
  border-radius: 1px;
}

.ft-colset__row.is-drag-over-top::after {
  top: 0;
}

.ft-colset__row.is-drag-over-bottom::after {
  bottom: 0;
}

.ft-colset__checkbox {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  padding: 0;
  border: 1px solid var(--el-border-color, #dcdfe6);
  border-radius: 3px;
  background: var(--el-fill-color-blank, #fff);
  cursor: pointer;
  position: relative;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.ft-colset__checkbox:hover {
  border-color: var(--el-color-primary, #409eff);
}

.ft-colset__checkbox.is-checked,
.ft-colset__checkbox.is-indeterminate {
  background: var(--el-color-primary, #409eff);
  border-color: var(--el-color-primary, #409eff);
}

.ft-colset__checkbox-inner {
  position: absolute;
  inset: 0;
}

.ft-colset__checkbox.is-checked .ft-colset__checkbox-inner::after {
  content: "";
  position: absolute;
  left: 4.5px;
  top: 1.5px;
  width: 3px;
  height: 7px;
  border: 2px solid #fff;
  border-top: 0;
  border-left: 0;
  transform: rotate(45deg);
}

.ft-colset__checkbox.is-indeterminate .ft-colset__checkbox-inner::after {
  content: "";
  position: absolute;
  left: 3px;
  top: 5.5px;
  width: 6px;
  height: 2px;
  background: #fff;
  border-radius: 1px;
}

.ft-colset__grip {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  color: var(--el-text-color-placeholder, #c0c4cc);
  cursor: grab;
  display: flex;
  align-items: center;
}

.ft-colset__grip:active {
  cursor: grabbing;
}

.ft-colset__grip.is-disabled {
  cursor: not-allowed;
  opacity: 0.35;
}

.ft-colset__grip svg {
  width: 12px;
  height: 12px;
}

.ft-colset__name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ft-colset__footer {
  display: flex;
  border-top: 1px solid var(--el-border-color-lighter, #ebeef5);
  flex-shrink: 0;
}

.ft-colset__btn {
  flex: 1;
  height: 34px;
  border: 0;
  background: transparent;
  cursor: pointer;
  font-size: 13px;
  color: var(--el-text-color-regular, #606266);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition: color 0.15s;
}

.ft-colset__btn + .ft-colset__btn {
  border-left: 1px solid var(--el-border-color-lighter, #ebeef5);
}

.ft-colset__btn:hover {
  color: var(--el-color-primary, #409eff);
}

.ft-colset__btn.is-primary {
  color: var(--el-color-primary, #409eff);
}

.ft-colset__btn-icon {
  width: 12px;
  height: 12px;
}

.ft-colset-fade-enter-active,
.ft-colset-fade-leave-active {
  transition: opacity 0.12s ease;
}

.ft-colset-fade-enter-from,
.ft-colset-fade-leave-to {
  opacity: 0;
}
</style>
