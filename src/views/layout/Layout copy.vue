<template>
  <div :class="classObj" class="app-wrapper">
    <div
      v-if="device === 'mobile' && sidebar.opened"
      class="drawer-bg"
      @click="handleClickOutside"
    />
    <div class="content-container">
      <Sidebar class="sidebar-container" />
      <div class="main-container">
        <Navbar />
        <TagsView />
        <AppMain />
      </div>
    </div>
  </div>
</template>

<script>
import { Navbar, Sidebar, AppMain, TagsView } from './components'
import ResizeMixin from './mixin/ResizeHandler'

export default {
  name: 'Layout',
  components: {
    Navbar,
    Sidebar,
    AppMain,
    TagsView,
  },
  mixins: [ResizeMixin],
  computed: {
    sidebar() {
      return this.$store.state.app.sidebar
    },
    device() {
      return this.$store.state.app.device
    },
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile',
      }
    },
  },
  mounted() {
    this.$nextTick(function () {
      window.addEventListener('resize', this.changeWindowSize)
      this.changeWindowSize()
    })
  },
  methods: {
    changeWindowSize() {
      const width = document.documentElement.clientWidth
      const height = document.documentElement.clientHeight
      const mainContainerPadding = 20
      const navBarHeight = document.querySelector('.navbar').clientHeight
      this.$store.dispatch('ChangeWindowSize', {
        width,
        height,
        navBarHeight,
        mainContainerPadding,
      })
    },
    handleClickOutside() {
      this.$store.dispatch('CloseSideBar', { withoutAnimation: false })
      this.changeWindowSize()
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="less" scoped>
@import 'src/styles/mixin.scss';
.app-wrapper {
  @include clearfix;
  position: relative;
  height: 100%;
  width: 100%;
  overflow-y: hidden;
  &.mobile.openSidebar {
    position: fixed;
    top: 0;
  }
}
.drawer-bg {
  background: #000;
  opacity: 0.3;
  width: 100%;
  top: 0;
  height: 100%;
  position: absolute;
  z-index: 999;
}
</style>
