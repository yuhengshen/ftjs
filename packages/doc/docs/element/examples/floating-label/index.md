# 浮动标签布局

<script setup lang="ts">
import Demo from "./demo.vue";
</script>

本示例展示 `FtEleForm` 的 `labelMode="floating"` 浮动标签布局，并对比默认标签布局。

::: tabs

== 示例

<Demo />

== 代码

<<< ./demo.vue

:::

## 说明

- `labelMode="floating"`：标签未聚焦且无值时显示在输入框内充当 placeholder，聚焦或有值后浮到左上角
- 没有输入框承载标签的控件（`checkbox`、`radio`、`switch`、`slider`、`rate`、`color-picker`）标签固定在左上角
- 查看态自动回退为普通标签展示
- 非白色背景下可通过 `--ft-ele-floating-label-bg` 调整缺口遮罩颜色
- 搜索表单 `FtEleFormSearch` 默认使用浮动标签布局
- 更多说明见 [FtEleForm](/element/components/form/#浮动标签布局)
