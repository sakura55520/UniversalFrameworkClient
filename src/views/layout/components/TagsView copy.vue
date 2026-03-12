<template>
  <div class="tags-view-container">
    <div style="width: calc(100% - 88px); height: 33.99px; border-right: 1px #ddd solid">
      <scroll-pane ref="scrollPane" class="tags-view-wrapper">
        <router-link
          v-for="tag in Array.from(visitedViews)"
          ref="tag"
          :class="isActive(tag) ? 'active' : ''"
          :to="tag"
          :key="tag.path"
          class="tags-view-item"
        >
          <!-- {{ tag.title }} -->
          {{ $t(`messages.${tag.meta.code}`) }}
          <!-- <span class="el-icon-close" @click.prevent.stop="closeSelectedTag(tag)" /> -->
          <span class="closeIcon" @click.stop="closeSelectedTag(tag)">
            <el-icon><Close /></el-icon>
          </span>
        </router-link>
      </scroll-pane>
    </div>
    <ul v-show="visible" :style="{ right: right + 'px', top: top + 'px' }" class="contextmenu">
      <!--<li @click="refreshSelectedTag(selectedTag)">refreshSelectedTag</li>
      <li @click="closeSelectedTag(selectedTag)">closeSelectedTag</li>
      <li @click="closeOthersTags">关闭其他</li>-->
      <li @click="closeAllTags"><span>Close all</span></li>
    </ul>
  </div>
</template>

<script>
import ScrollPane from '@/components/ScrollPane/index.vue'
import { Close } from '@element-plus/icons-vue'
// import { generateTitle } from '@/utils/i18n'

export default {
  components: { ScrollPane, Close },
  data() {
    return {
      visible: true,
      top: 54,
      right: 5,
      selectedTag: {},
    }
  },
  computed: {
    visitedViews() {
      return this.$store.state.tagsView.visitedViews
    },
  },
  watch: {
    $route() {
      this.addViewTags()
      this.moveToCurrentTag()
    },
    visible(value) {
      if (value) {
        document.body.addEventListener('click', this.closeMenu)
      } else {
        document.body.removeEventListener('click', this.closeMenu)
      }
    },
  },
  mounted() {
    this.addViewTags()
  },
  methods: {
    // generateTitle, // generateTitle by vue-i18n
    generateRoute() {
      if (this.$route.name) {
        return this.$route
      }
      return false
    },
    isActive(route) {
      return route.path === this.$route.path
    },
    addViewTags() {
      const route = this.generateRoute()
      if (!route) {
        return false
      }
      this.$store.dispatch('addView', route)
    },
    moveToCurrentTag() {
      const tags = this.$refs.tag
      this.$nextTick(() => {
        for (const tag of tags) {
          if (tag.to.path === this.$route.path) {
            this.$refs.scrollPane.moveToTarget(tag.$el)

            // when query is different then update
            if (tag.to.fullPath !== this.$route.fullPath) {
              this.$store.dispatch('updateVisitedView', this.$route)
            }

            break
          }
        }
      })
    },
    refreshSelectedTag(view) {
      this.$store.dispatch('delCachedView', view).then(() => {
        const { fullPath } = view
        this.$nextTick(() => {
          this.$router.replace({
            path: '/redirect' + fullPath,
          })
        })
      })
    },
    closeSelectedTag(view) {
      this.$store.dispatch('delView', view).then(({ visitedViews }) => {
        if (this.isActive(view)) {
          const latestView = visitedViews.slice(-1)[0]
          if (latestView) {
            this.$router.push(latestView)
          } else {
            // this.$router.push('/')
            this.$router.push({ path: '/homeLayout/dashboard' })
          }
        }
      })
    },
    closeOthersTags() {
      this.$router.push(this.selectedTag)
      this.$store.dispatch('delOthersViews', this.selectedTag).then(() => {
        this.moveToCurrentTag()
      })
    },
    closeAllTags() {
      this.$store.dispatch('delAllViews')
      // this.$router.push('/')
      this.$router.push({ path: '/homeLayout/dashboard' })
    },
    closeMenu() {
      this.visible = false
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="less" scoped>
.tags-view-container {
  height: 35px;
  width: 100%;
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.12),
    0 0 3px 0 rgba(0, 0, 0, 0.04);
  .tags-view-wrapper {
    .tags-view-item {
      display: inline-block;
      position: relative;
      height: 26px;
      line-height: 26px;
      border: 1px solid #d8dce5;
      color: #495060;
      background: #fff;
      padding: 0 24px 0 8px;
      font-size: 12px;
      margin-left: 5px;
      margin-top: 4px;
      &:first-of-type {
        margin-left: 10px;
      }
      &:last-of-type {
        margin-right: 15px;
      }
      &.active {
        /* background-color: #42b983; */
        background: #409eff;
        color: #fff;
        /* border-color: #42b983; */
        border-color: #409eff;
        &::before {
          // border-radius: 3px;
          content: '';
          background: #fff;
          display: inline-block;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: relative;
          margin-right: 2px;
        }
      }
    }
  }
  .contextmenu {
    border-radius: 3px;
    margin: 0;
    background: #fff;
    height: 29px;
    z-index: 100;
    position: absolute;
    list-style-type: none;
    font-size: 14px;
    text-align: center;
    font-weight: 400;
    color: #fff;
    background: #409eff;
    width: 80px;
    padding: 5px;
    // box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, .3);
    li {
      margin: 0;
      cursor: pointer;
      &:hover {
      }
    }
  }
}
</style>

<style rel="stylesheet/scss" lang="less">
//reset element css of el-icon-close
.tags-view-wrapper {
  .tags-view-item {
    .closeIcon {
      display: inline-block;
      width: 16px;
      height: 16px;
      // vertical-align: 2px;
      // text-align: center;
      padding: 0 0 8px 2px;
      border-radius: 50%;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      transform-origin: 100% 50%;
      position: absolute;
      top: 4px;
      right: 4px;
      & > .el-icon {
        margin-top: -2px;
      }
      &:before {
        transform: scale(0.6);
        display: inline-block;
        // vertical-align: -3px;
      }
      &:hover {
        background-color: #b4bccc;
        color: #fff;
      }
    }
  }
}
</style>
