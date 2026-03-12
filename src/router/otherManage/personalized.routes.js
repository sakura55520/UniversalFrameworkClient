export default {
  path: '/personalized',
  name: 'personalized',
  component: () => import('@/views/whiteList/indexPage.vue'),
  hidden: true,
  children: [
    {
      path: 'loginPortal',
      name: 'loginPortal',
      hidden: true,
      component: () => import('@/views/IntegratedLogin/loginPage/views/index.vue'),
      meta: {
        title: '登录平台',
      },
    },
    {
      path: 'systemEntry',
      name: 'systemEntry',
      hidden: true,
      component: () => import('@/views/IntegratedLogin/systemDashboard/views/index.vue'),
      meta: {
        title: '登录平台',
      },
    },
  ],
}
