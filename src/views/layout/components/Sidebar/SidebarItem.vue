<template>
  <div v-if="!item.hidden" class="menu-wrapper">
    <!-- <template
      v-if="hasOneShowingChild(item.children) && !onlyOneChild.children && !isAlwaysShow(item)"
    >
      <a :href="onlyOneChild.path" target="_blank" @click="clickLink(onlyOneChild, $event)"> -->
    <template v-if="hasOneShowingChild(item.children) && !isAlwaysShow(item)">
      <a :href="onlyOneChild.path" target="_blank" @click="clickLink(onlyOneChild, $event)">
        <el-menu-item
          :index="resolvePath(onlyOneChild.path)"
          :class="{ 'submenu-title-noDropdown': !isNest }"
        >
          <item :title="$t(`messages.${onlyOneChild.text}`)" />
        </el-menu-item>
      </a>
    </template>

    <el-sub-menu v-else :index="item.name || item.path">
      <template v-slot:title>
        <!-- <div :style="{ paddingLeft: !item.meta.icon ? '8px' : 0,  }">
          <item v-if="item.meta" :icon="item.meta.icon" :title="item.meta.title" />
        </div> -->
        <div>
          <!-- <item :title="item.name" /> -->
          <item :title="$t(`messages.${item.text}`)" />
        </div>
      </template>

      <!-- <template v-for="child in item.children" v-if="!child.hidden && !child.meta.hidden "> -->
      <template v-for="child in item.children">
        <!-- :key="child.path" -->
        <sidebar-item
          v-if="child.children && child.children.length > 0"
          :is-nest="true"
          :item="child"
          :key="child.id"
          :base-path="resolvePath(child.path)"
          class="nest-menu"
        />

        <a
          v-else
          :href="child.path"
          :key="child.name"
          target="_blank"
          @click="clickLink(child, $event)"
        >
          <el-menu-item :index="resolvePath(child.path)">
            <!-- <item v-if="child.meta" :icon="child.meta.icon" :title="child.meta.title" /> -->
            <!-- <item :title="child.name" /> -->
            <item :title="$t(`messages.${child.text}`)" />
          </el-menu-item>
        </a>
      </template>
    </el-sub-menu>
  </div>
</template>

<script>
import path from 'path-browserify'
import { validateURL } from '@/utils/validate'
import Item from './Item.vue'

export default {
  name: 'SidebarItem',
  components: { Item },
  props: {
    // route配置json
    item: {
      type: Object,
      required: true,
    },
    isNest: {
      type: Boolean,
      default: false,
    },
    basePath: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      onlyOneChild: null,
    }
  },
  mounted() {},
  methods: {
    isAlwaysShow(item) {
      return item.extra && Boolean(item.extra.alwaysShow)
    },
    hasOneShowingChild(children) {
      if (!Array.isArray(children)) return false
      const showingChildren = children.filter((item) => {
        if (item.hidden) {
          return false
        } else {
          this.onlyOneChild = item
          return true
        }
      })
      if (showingChildren.length === 1) {
        return true
      }
      return false
    },
    resolvePath(routePath) {
      // return path.resolve(this.basePath, routePath)
      return this.basePath + '/' + routePath
    },
    isExternalLink(routePath) {
      return validateURL(routePath)
    },
    clickLink(routeParam, e) {
      if (!this.isExternalLink(routeParam.path)) {
        e.preventDefault()
        const path = this.resolvePath(routeParam.path)
        // this.$router.push(path)
        console.log('routeParamcode', routeParam.code)
        this.$router.push({
          path: path,
          name: routeParam.name,
          meta: {
            code: routeParam.code,
          },
        })
      }
    },
  },
}
</script>
