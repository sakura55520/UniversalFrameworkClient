export default {
  path: '/WhiteList',
  name: 'WhiteList',
  component: () => import('@/views/whiteList/indexPage.vue'),
  hidden: true,
  children: [
    // {
    //   path: 'workPlatform',
    //   name: 'testPage',
    //   hidden: true,
    //   component: () => import('@/views/dataConfig/workPlatform/index.vue'),
    //   meta: {
    //     title: '工作平台',
    //   },
    // },
  ],
}
