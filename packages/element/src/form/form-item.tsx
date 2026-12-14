import { ElFormItem } from "element-plus";
import { defineComponent, type PropType, type VNodeChild } from "vue";

/**
 * Element Plus FormItem 的包装组件
 *
 * 在原生 FormItem 的基础上支持 `extra` 说明文字。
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
  },
  setup(props, { slots, attrs }) {
    return () => {
      const hasExtra = props.extra != null && props.extra !== "";

      return (
        <ElFormItem {...attrs} prop={props.prop} label={props.label}>
          {hasExtra ? (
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
          )}
        </ElFormItem>
      );
    };
  },
});
