import { get, set, unrefs } from "@ftjs/core";
import { ElTooltip } from "element-plus";
import { computed, defineComponent, type PropType } from "vue";
import { getEditor, type EditConfig } from "./column-edit";
import type { FtEleTableColumn } from "./types";

/**
 * 行内编辑的单元格
 *
 * 只负责渲染编辑组件与双向绑定，校验由表格的隐藏表单统一处理，
 * 这样虚拟滚动卸载单元格时不会丢失校验能力。
 */
export default defineComponent({
  name: "FtEleTableEditCell",
  props: {
    row: {
      type: Object as PropType<Record<string, any>>,
      required: true,
    },
    column: {
      type: Object as PropType<FtEleTableColumn<any, any>>,
      required: true,
    },
    /**
     * 当前字段的校验错误信息
     */
    error: {
      type: String,
      default: undefined,
    },
    /**
     * 清除当前字段的错误
     */
    clearError: Function as PropType<(field: string) => void>,
    /**
     * 数据变更通知，用于让进行中的异步校验失效
     */
    onChange: Function as PropType<() => void>,
  },
  setup(props) {
    const editConfig = computed<EditConfig>(() => {
      const edit = props.column.edit as EditConfig | string;

      if (typeof edit === "string") {
        return { type: edit, props: {} };
      }
      return edit;
    });

    const field = computed(() => {
      return (editConfig.value.field ?? props.column.field) as string;
    });

    const value = computed<any>({
      get() {
        let v = get(props.row, field.value);
        const getter = editConfig.value.valueGetter;
        if (getter) v = getter(v);
        return v;
      },
      set(v) {
        const setter = editConfig.value.valueSetter;
        if (setter) v = setter(v);
        set(props.row, field.value, v);
        props.clearError?.(field.value);
        props.onChange?.();
      },
    });

    const renderEditor = () => {
      // edit.slots.default 优先于内置编辑组件
      const slot = editConfig.value.slots?.default;
      if (slot) {
        return slot({
          value: value.value,
          row: props.row,
          column: props.column,
          setValue: (v: any) => {
            value.value = v;
          },
        });
      }

      const editor = getEditor(editConfig.value.type);
      if (!editor) {
        return (
          <span style={{ color: "var(--el-color-danger)" }}>
            不支持的编辑类型: {editConfig.value.type}
          </span>
        );
      }

      const { component, model } = editor;

      return (
        <component
          is={component}
          {...unrefs(editConfig.value.props)}
          {...{
            [model]: value.value,
            [`onUpdate:${model}`]: (v: any) => (value.value = v),
          }}
          style="width: 100%"
        />
      );
    };

    return () => (
      <span
        class="ft-ele-table-edit"
        style={{
          display: "block",
          width: "100%",
          borderRadius: "4px",
          outline: props.error ? "1px solid var(--el-color-danger)" : undefined,
        }}
      >
        <ElTooltip
          content={props.error}
          placement="top"
          visible={!!props.error}
          effect="light"
        >
          {renderEditor()}
        </ElTooltip>
      </span>
    );
  },
});
