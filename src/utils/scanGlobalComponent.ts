const modules = import.meta.glob('@/CoreComponent/componentFolder/*.vue')
export const scanComponent = (app) => {
  for (const path in modules) {
    // const match = path.match(/\/([^.]+)\./)
    const match = path.match(/\/([^/]+)\.vue$/)
    if (match && match[1]) {
      const componentName = match[1] // 提取组件名称
      modules[path]().then((module) => {
        // 注册全局组件
        app.component(componentName, module.default)
      })
    }
  }
}
