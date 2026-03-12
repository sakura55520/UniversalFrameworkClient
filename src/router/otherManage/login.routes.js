/**
 * 登录
 *
 */
export default {
  path: '/login',
  name: 'login',
  component: () => import('@/views/login/indexPage.vue'),
  sort: 0,
  hidden: true,
}
