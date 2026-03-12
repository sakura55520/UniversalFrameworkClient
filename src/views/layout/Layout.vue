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

<script lang="ts" setup>
import { Navbar, Sidebar, AppMain, TagsView } from './components'
import ResizeMixin from './mixin/ResizeHandlerV3'
import { onMounted, nextTick, computed } from 'vue'
import { useStore } from 'vuex'
const store = useStore()

// mixins: [ResizeMixin],
const sidebar = computed(() => store.state.app.sidebar)
const device = computed(() => store.state.app.device)
const classObj = computed(() => {
  return {
    hideSidebar: !sidebar.value.opened,
    openSidebar: sidebar.value.opened,
    withoutAnimation: sidebar.value.withoutAnimation,
    mobile: device.value === 'mobile',
  }
})
// },
onMounted(() => {
  nextTick(() => {
    window.addEventListener('resize', changeWindowSize)
    changeWindowSize()
  })
})
function changeWindowSize() {
  const width = document.documentElement.clientWidth
  const height = document.documentElement.clientHeight
  const mainContainerPadding = 20
  const navBarHeight = document.querySelector('.navbar').clientHeight
  store.dispatch('ChangeWindowSize', {
    width,
    height,
    navBarHeight,
    mainContainerPadding,
  })
}
function handleClickOutside() {
  store.dispatch('CloseSideBar', { withoutAnimation: false })
  changeWindowSize()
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
