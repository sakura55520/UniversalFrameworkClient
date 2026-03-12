// export const LayoutPlugin = {
exports.install = function(Vue, options) {
  Vue.prototype.getTableHeight = function(...restElementHeight) {
    const windowHeight = this.$store.state.app.windowSize.height
    const mainHeaderHeight = this.$store.state.app.windowSize.mainHeaderHeight
    const navBarHeight = this.$store.state.app.windowSize.navBarHeight
    const mainContainerPadding = this.$store.state.app.windowSize.mainContainerPadding

    var pagerHeight = 50

    var restHeight = 0

    for (var i in restElementHeight) {
      restHeight = restHeight + restElementHeight[i]
    }

    var h = (windowHeight - mainHeaderHeight - navBarHeight - pagerHeight - restHeight - mainContainerPadding * 2) - restHeight

    if (isNaN(h)) {
      h = 0
    }
    console.log('h' + h)
    return h
  }
}
// }
