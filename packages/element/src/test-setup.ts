/**
 * happy-dom 在给 SVG 元素设置带命名空间的属性（如 `xmlns:xlink`）时会抛出
 * `NamespaceError`，而 Element Plus 的图标组件会用到它，这里做一层兼容。
 */
const originalSetAttribute = Element.prototype.setAttribute;

Element.prototype.setAttribute = function (
  this: Element,
  qualifiedName: string,
  value: string,
) {
  if (qualifiedName.includes(":")) {
    const attr = this.ownerDocument.createAttribute(qualifiedName);
    attr.value = value;
    this.setAttributeNode(attr);
    return;
  }
  return originalSetAttribute.call(this, qualifiedName, value);
} as typeof Element.prototype.setAttribute;
