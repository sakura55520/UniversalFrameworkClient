/**
 * 主页
 *
 */
import Layout from '@/views/layout/Layout.vue'

export default {
  path: '/',
  component: Layout,
  // redirect: '/dashboard',
  redirect: '/homeLayout/dashboard',
  text: 'homePage_menu',
  parentShowFlag: true,
  sort: 0,
  meta: {
    title: '首页',
    icon: 'dashboard',
  },
  // children: [
  //   {
  //     path: 'dashboard',
  //     name: 'dashboard',
  //     text: 'homePage_menu',
  //     // hidden: true,
  //     component: () => import('@/views/dashboard/index.vue'),
  //     meta: { title: '首页', icon: 'dashboard', noCache: true, parentHidden: true },
  //   },
  // ],
}
