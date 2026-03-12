// 计算字体的宽度大小
export function getTextWith(text) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  return Math.ceil(context.measureText(text).width)
}
