# 字段联动与监听

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示了 `control` 联动、函数条件判断与 `watch` 监听的组合用法。

::: tabs

== 示例

<ClientOnly>
  <Demo />
</ClientOnly>

== 代码

<<< ./demo.vue

:::

## 说明

- 切换「类型」可控制身份证号、企业名称、所在城市、发票抬头的显示/隐藏
- 「类型」与「是否开票」分别控制「发票抬头」，通过多条件 AND 实现组合判断
- 城市字段使用函数条件判断，仅依赖当前控制列的值；`watch` 可监听字段值变化并执行副作用
- 更完整的规则说明见 [字段联动与监听](/guide/core/form/control)
