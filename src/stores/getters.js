const getters = {
  sidebar: state => state.app.sidebar,
  device: state => state.app.device,
  currentLang: state => state.app.currentLang,
  windowSize: state => state.app.windowSize,
  windowSizeAppMain: state => state.app.windowSizeAppMain,
  token: state => state.user.token,
  userId: state => state.user.id,
  componentAppMap: state => state.user.componentAppMap,
  avatar: state => state.user.avatar,
  visitedViews: state => state.tagsView.visitedViews,
  cachedViews: state => state.tagsView.cachedViews,
  realName: state => state.user.realName,
  roles: state => state.user.roles,
  NowServerDate: state => state.window.NowServerDate,
  permission_routes: state => state.permission.routes,
  electron: state => state.user.electron,
}
export default getters
