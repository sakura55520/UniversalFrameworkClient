// import Vue from 'vue'

// 获取所有以 .vue结尾的文件,注册全局组件
const modules = import.meta.glob('./*.vue')
// 遍历所有组件并处理它们
function resignComponent(app) {
  for (const path in modules) {
    const match = path.match(/\/([^.]+)\./)
    if (match && match[1]) {
      const componentName = match[1] // 提取组件名称
      modules[path]().then((module) => {
        // 注册全局组件
        app.component(componentName, module.default)
      })
    }
  }
}
export default resignComponent
