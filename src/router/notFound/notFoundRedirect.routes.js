/**
 * 找不到的都重定向到404
 */
export default {
  path: '*',
  redirect: '/404',
  sort: 9999,
  hidden: true
}
