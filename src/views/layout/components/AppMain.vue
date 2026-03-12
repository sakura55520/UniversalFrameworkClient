<template>
  <!-- <section
    class="app-main"
    id="app-main"
    :style="{ height: $route.name === 'dashboard' ? 'calc(100vh - 50px)' : 'calc(100vh - 84px)' }"
  >
    <keep-alive exclude="stock">
      <router-view v-if="$route.meta.keepAlive == null" :key="key"> </router-view>
    </keep-alive>
  </section> -->
  <div
    class="app-main"
    id="app-main"
    :style="{ height: $route.name === 'dashboard' ? 'calc(100vh - 50px)' : 'calc(100vh - 84px)' }"
  >
    <router-view v-slot="{ Component }">
      <keep-alive exclude="stock">
        <component v-if="!$route.meta.system" :is="Component" :key="key"/>
      </keep-alive>
    </router-view>
    <div 
      v-for="iframe in loadedIframes" 
      :key="iframe.fullPath"
      class="iframe-wrapper"
      :style="{ display: isCurrentRouteIframe(iframe) ? 'block' : 'none' }"
    >
      <Iframe :meta="iframe.meta" />
    </div>
  </div>
</template>

<script>
import warterMark from '@/utils/warterMark.js'
import Iframe from '@/views/iframe/index.vue'

export default {
  name: 'AppMain',
  components: { Iframe },
  data() {
    return {
      loadedIframes: [],
    }
  },
  computed: {
    cachedViews() {
      console.log('cachedViews', this.$store.state.tagsView.cachedViews)
      return this.$store.state.tagsView.cachedViews
    },
    key() {
      // console.log('this.$route.fullPath',this.$route.fullPath);
      return this.$route.fullPath
    },
  },
  watch: {
    $route: {
      handler(to, from) {
        this.handleIframeRoute(to);
        this.$nextTick(() => {
          this.$store.commit('WINDOW_SIZE_APPMAIN', this.getSearchFormHeight())
          // console.log(this.$store.getters.windowSizeAppMain)
        })
      },
      deep: true,
      immediate: true,
    }
  },
  methods: {
    getSearchFormHeight() {
      const appMainHeight = document.getElementById('app-main').offsetHeight
      const documentContent = document.getElementsByClassName('ExclusionHeight')
      // console.log(documentContent)
      let SearchFormHeight = 20
      for (let i = 0; i < documentContent.length; i++) {
        SearchFormHeight += documentContent[i].offsetHeight
      }
      return appMainHeight - SearchFormHeight
    },
    handleIframeRoute(route) {
      if (route.meta.system) {
        const { fullPath, meta } = route;
        const existingIframe = this.loadedIframes.find(iframe => iframe.fullPath === fullPath);
        
        if (!existingIframe) {
          this.loadedIframes.push({
            fullPath,
            meta,
          });
        }
      }
    },
    isCurrentRouteIframe(iframe) {
      return this.$route.fullPath === iframe.fullPath;
    }
  },
  mounted() {
    warterMark.set(this.$store.state.user.realName)
    const _this = this
    this.$nextTick(() => {
      _this.$store.commit('WINDOW_SIZE_APPMAIN', _this.getSearchFormHeight())
      window.onresize = function () {
        // 定义窗口大小变更通知事件
        _this.$store.commit('WINDOW_SIZE_APPMAIN', _this.getSearchFormHeight())

        //resize 时，改变右侧内容距离左边的距离
        const contentEle = document.querySelector('#app .main-container')
        const appWrapperEle = document.querySelector('.app-wrapper')

        // 是首页，侧边栏包裹样式包含 mobile，左侧主体内容marginLeft = 0
        if (
          appWrapperEle.classList.contains('mobile') ||
          (_this.key === '/dashboard' && appWrapperEle.classList.contains('hideSidebar'))
        ) {
          contentEle.style.marginLeft = 0
        }

        // 是首页，侧边栏包裹样式包含 mobile，左侧主体内容marginLeft = 0
        // if(appWrapperEle.classList.contains('mobile') || (_this.key === '/dashboard')) {
        //   // console.log(232,_this)
        //   contentEle.style.marginLeft = 0;
        // }

        // 侧边栏包裹样式不包含 mobile且非主页且侧边栏 类名有sidebar,左侧主体内容marginLeft = 36px
        if (
          !appWrapperEle.classList.contains('mobile') &&
          _this.key !== '/dashboard' &&
          appWrapperEle.classList.contains('hideSidebar')
        ) {
          contentEle.style.marginLeft = '36px'
        }
      }
    })
  },
}
</script>

<style scoped>
.app-main {
  /*84 = navbar + tags-view = 50 +34 */
  min-height: 100%;
  background: #eaedf4;
  width: 100%;
  position: relative;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  padding: 0 10px;
  overflow-x: hidden;
}

.global-iframes {
  height: 100%;
}

.iframe-wrapper {
  height: 100%;
}
</style>
