/**
 * CONSTANT_ROUTES
 * a base page that does not have permission requirements
 * all roles can be accessed
 */
interface RouteType {
  path: string
  component?: any
  name?: string
  hidden?: boolean
  redirect?: string
  children?: Route[]
  meta?: {
    title: string
    icon?: string
    roles?: string[]
    keepAlive?: boolean
    breadcrumb?: boolean
  }
}
const CONSTANT_ROUTES = []
// 获取上下文
const modules: Record<string, any> = import.meta.glob('./otherManage/*.manage.js', {
  eager: true,
  import: 'default',
})
// const modules = import.meta.globEager('./otherManage/*.routes.js')
// console.log('modules', modules)
for (const path in modules) {
  // CONSTANT_ROUTES.push(...modules[path].default)
  CONSTANT_ROUTES.push(...modules[path])
}
// console.log('CONSTANT_ROUTES', CONSTANT_ROUTES)

/**
 * asyncRoutes
 * the routes that need to be dynamically loaded based on user roles
 */
const ASYNC_ROUTES = []
// 获取上下文
// const modules2 = import.meta.glob('./**/*.manage.js')
const modules2: Record<string, any> = import.meta.glob('./**/*.manage.js', {
  eager: true,
  import: 'default',
})
// 获取es module
console.log('modules2', modules2)
for (const path in modules2) {
  // ASYNC_ROUTES.push(...modules2[path].default)
  ASYNC_ROUTES.push(...modules2[path])
}
console.log('ASYNC_ROUTES', ASYNC_ROUTES)
/*
获取所有的路由,包含顶部的导航路由, 根据sort排序
*
*/
const ALL_ROUTE_MAP = []
// const modules3 = import.meta.glob('./**/*.all.js')
const modules3: Record<string, any> = import.meta.glob('./**/*.all.js', {
  eager: true,
  import: 'default',
})
for (const path in modules3) {
  // ALL_ROUTE_MAP.push(modules3[path].default)
  ALL_ROUTE_MAP.push(modules3[path])
}

ALL_ROUTE_MAP.sort((prev, next) => (prev.sort - next.sort <= 0 ? -1 : 1))
export { CONSTANT_ROUTES, ASYNC_ROUTES, ALL_ROUTE_MAP }
/**
 * @Description:  该函数用于将所有分区路由中的路由添加到路由数组
 * @params1: routerArr 路由arr
 * @returns: constantRouterMap 拼接完成的路由组件
 */
export function importAll(modules) {
  const constantRouterMap = []
  for (const path in modules) {
    // constantRouterMap.push(modules[path].default)
    constantRouterMap.push(modules[path])
  }
  console.log('path', constantRouterMap)
  // 将路由按照sort大小从小到大升序排序
  return constantRouterMap.sort((prev, next) => (prev.sort - next.sort <= 0 ? -1 : 1))
}
