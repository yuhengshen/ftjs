import { ElFormItem } from "element-plus";
import { defineComponent, type PropType, type VNodeChild } from "vue";
import { useFilledState } from "./composables";

/**
 * Element Plus FormItem 的包装组件
 *
 * 在原生 FormItem 的基础上支持 `extra` 说明文字，
 * 以及浮动标签布局需要的 `is-filled` 状态 class。
 */
export default defineComponent({
  name: "FtEleFormItem",
  inheritAttrs: false,
  props: {
    prop: {
      type: [String, Array] as PropType<string | string[]>,
      default: undefined,
    },
    label: {
      type: String,
      default: undefined,
    },
    extra: {
      type: [String, Number, Boolean, Object, Array] as PropType<VNodeChild>,
      default: undefined,
    },
    /**
     * 是否已有值（优先使用字段组件基于 valueGetter / fields 计算后的值）
     */
    filled: {
      type: Boolean,
      default: undefined,
    },
  },
  setup(props, { slots, attrs }) {
    const isFilled = useFilledState(props);

    return () => {
      const hasExtra = props.extra != null && props.extra !== "";
      const { class: attrsClass, ...restAttrs } = attrs;

      return (
        <ElFormItem
          {...restAttrs}
          class={[attrsClass, { "is-filled": isFilled.value }]}
          prop={props.prop}
          label={props.label}
          v-slots={{
            default: () =>
              hasExtra ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                  }}
                >
                  {slots.default?.()}
                  <div
                    class="ft-ele-form-item-extra"
                    style={{
                      color: "var(--el-text-color-secondary)",
                      fontSize: "12px",
                      lineHeight: 1.4,
                      marginTop: "4px",
                    }}
                  >
                    {props.extra}
                  </div>
                </div>
              ) : (
                slots.default?.()
              ),
            // 缺口遮罩用独立元素渲染，避免占用 ::before / ::after，
            // 否则会覆盖 Element Plus 的必填星号
            ...(props.label
              ? {
                  label: ({ label }: { label?: string }) => (
                    <>
                      {label}
                      <span class="ft-ele-floating-notch" aria-hidden="true" />
                    </>
                  ),
                }
              : {}),
          }}
        />
      );
    };
  },
});
