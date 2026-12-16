import { Refs, useFormItem } from "@ftjs/core";
import { ElSelectV2 } from "element-plus";
import FtEleFormItem from "../form-item";
import { EleColumnBase, defineFormItem } from "../define";
import { useFormItemProps } from "../composables";
import { ComponentProps } from "vue-component-type-helpers";
import { ExtractEventsFromProps } from "../../type";
import { renderCascaderText } from "../utils/cascader";

type SelectProps = ComponentProps<typeof ElSelectV2>;
export interface FtFormColumnSelect<T extends Record<string, any>>
  extends EleColumnBase<T> {
  /**
   * 选择器
   */
  type: "select";
  props: Refs<SelectProps> & ExtractEventsFromProps<SelectProps>;
}

export default defineFormItem<FtFormColumnSelect<any>>(props => {
  const { valueComputed } = useFormItem({ props });

  const formItemProps = useFormItemProps(props.column, valueComputed);

  const renderText = () => {
    return renderCascaderText({
      modelValue: valueComputed.value,
      showAllLevels: false,
      options: props.unrefsProps.options,
      props: {
        emitPath: false,
        multiple: props.unrefsProps.multiple,
      },
    });
  };

  return () => {
    return (
      <FtEleFormItem {...formItemProps.value}>
        {props.isView ? (
          renderText()
        ) : (
          <ElSelectV2 v-model={valueComputed.value} {...props.unrefsProps} />
        )}
      </FtEleFormItem>
    );
  };
});
