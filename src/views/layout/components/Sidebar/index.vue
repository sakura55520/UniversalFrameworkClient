<template>
  <el-scrollbar wrap-class="scrollbar-wrapper">
    <!--顶部logo-->
    <div class="logoWrap">
      <div
        v-show="isCollapse"
        class="logo-mini"
        :style="{ backgroundImage: `url(${App.appLogoMini})` }"
      ></div>
      <div
        v-show="!isCollapse"
        style="width: 100%; display: flex; justify-content: space-between; align-items: center"
      >
        <div class="logo-large" :style="{ backgroundImage: `url(${App.appLogo})` }"></div>
        <div class="logo-title"></div>
        <div style="text-align: center">
          <div style="font-size: 23px; height: 20px; line-height: 20px; padding-right: 12px">
            MES
          </div>
          <div v-if="appName" style="font-size: 12px; height: 20px; line-height: 20px; padding-right: 12px">
            {{ appName }}
          </div>
        </div>
      </div>
    </div>

    <el-menu
      :unique-opened="true"
      :show-timeout="200"
      :collapse="isCollapse"
      mode="vertical"
      class="sideBarMenuStyle"
      :default-active="$route.path"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
    >
      <sidebar-item
        v-for="route in routerPerm"
        :key="route.name"
        :item="route"
        :base-path="route.path"
      />
    </el-menu>
    <table
      v-if="isHomePage"
      style="
        width: 100%;
        font-size: 12px;
        position: absolute;
        bottom: 5px;
        padding: 0 15px;
        color: #bfcbd9;
      "
      height="82"
    >
    <tbody>
      <!-- <tr v-for="item in systemVersionMap" :key="item.id"> -->
      <tr>
        <td>{{ $t('messages.MesPcV_i18') }}</td>
        <td>{{ systemVersionMap.find(item => item.name === '前端版本号')?.value }}</td>
      </tr>
      <tr>
        <td>{{ $t('messages.MesReleaseDate_i18') }}</td>
        <td>{{ systemVersionMap.find(item => item.name === '前端发布日期')?.value }}</td>
      </tr>
      <tr>
        <td>{{ $t('messages.MesServerV_i18') }}</td>
        <td>{{ systemVersionMap.find(item => item.name === '后端版本号')?.value }}</td>
      </tr>
      <tr>
        <td>{{ $t('messages.MesServerReleaseDate_i18') }}</td>
        <td>{{ systemVersionMap.find(item => item.name === '后端发布日期')?.value }}</td>
      </tr>
      </tbody>
    </table>
    <!-- <el-descriptions :column="1" class="system-version">
      <el-descriptions-item v-for="item in systemVersionMap" :key="item.id" :label="item.name">
        {{ item.value }}
      </el-descriptions-item>
    </el-descriptions> -->
  </el-scrollbar>
</template>

<script>
import { useStore } from 'vuex'
// <!--:default-openeds="defaultOpeneds"-->
import * as App from '@/utils/app'
import { mapGetters, mapState } from 'vuex'
import SidebarItem from './SidebarItem.vue'
import { getSelecteDatas } from '@/utils/select'
import { ALL_ROUTE_MAP } from '@/router/constants'
const store = useStore()
export default {
  components: { SidebarItem },
  data() {
    return {
      App,
      routerPerm: [],
      systemVersionMap: [],
      // defaultOpeneds: [],
    }
  },
  computed: {
    ...mapGetters(['sidebar']),
    ...mapState({
      arrMenu: (state) => state.permission.arrMenu,
      currentRoute: (state) => state.app.currentRoute,
    }),
    routes() {
      return this.$router.options.routes
    },
    isCollapse() {
      return !this.sidebar.opened
    },
    isHomePage() {
      return this.$store.state.app.currentRoute === 'home_menu'
    },
    appName() {
      return import.meta.env.VITE_ENV_NAME
    },
  },
  watch: {
    '$store.state.app.currentRoute': function (val) {
      this.handleMenuOpen(val)
    },
    // 'isCollapse': function (val) {
    //   if(!val) { // 展示时，默认展开菜单
    //     this.getDefaultOpeneds()
    //   }
    // }
  },
  mounted() {
    getSelecteDatas('systemVersion', this.systemVersionMap)
    this.handleMenuOpen(this.currentRoute)
  },
  methods: {
    handleMenuOpen(value) {
      // this.routerPerm = ALL_ROUTE_MAP.filter(item => item.text === value)[0].children;
      // this.routerPerm = this.$store.state.permission.allRoutesMap.filter(item => item.text === value)[0].children;
      this.routerPerm = this.$store.state.permission.allMenuAndDirPermissionTree.filter(
        (item) => item.text === value
      )[0].children
      this.handleMenus(this.routerPerm)
      // this.getDefaultOpeneds()
    },
    handleMenus(routes) {
      routes &&
        routes.map((item) => {
          if (this.arrMenu.indexOf(item.text) > -1) {
            item.hidden = false
            item.children && this.handleMenus(item.children)
          }
          return item
        })
    },
    // getDefaultOpeneds() { // 默认展开menu
    //   this.defaultOpeneds = [] // 每次置空，防止数组里的数据越来越多
    //   this.routerPerm.forEach(item => {
    //       this.defaultOpeneds.push(item.name)
    //       item.children && this.getDefaultChildrenOpeneds(item.children)
    //   })
    // },
    // getDefaultChildrenOpeneds(list) {
    //   list.forEach(item => {
    //     this.defaultOpeneds.push(item.name)
    //     item.children && this.getDefaultChildrenOpeneds(item.children)
    //   })
    // },
  },
}
</script>
<style>
.sideBarMenuStyle .el-sub-menu .el-menu {
  background-color: #1f2d3d;
}
.sideBarMenuStyle .el-sub-menu .el-menu a:focus,
a:hover {
  background: #304156;
}
</style>
<style lang="less" scoped>
// .left-warp {
//   .scrollbar-wrapper {
//     overflow-x: hidden;
//   }
// }
.logoWrap {
  background: #304156;
  height: 50px;
  line-height: 50px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  display: flex;
  justify-content: center;
  position: sticky;
  top: 0;
  z-index: 22;
}
.logo-mini,
.logo-large {
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
}
.logo-mini {
  width: 100%;
  // background-image: url("~@/assets/logo/mkgfLogo-mini.png");
}
.logo-large {
  width: 50%;
  height: 100%;
  // background-image: url("~@/assets/logo/mkgfLogo.png");
}

// .el-scrollbar {
//   height: calc(100vh - 50px);
// }

.wrap {
  cursor: pointer;
}

.parent {
  padding-top: 8px !important;
  font-size: 16px;
  display: flex;
  justify-content: space-around;
}

.popStyle {
  width: 150px !important;
  background-color: #304156;
  text-align: center;
  border: none;
  color: #fff;
  cursor: pointer;
  padding: 0;
}

.onlyParent {
  padding: 3px 0;
  line-height: 30px;
}

.hoverRow {
  padding: 3px 0;
}
.hoverRow:hover {
  background: #3b526e;
}

.popStyle .popper__arrow:after {
  border-right-color: #304156 !important;
}

.childStyle {
  line-height: 30px;
}

.collapseWrap {
  background-color: #304156;
  height: 100%;
  .svg-icon {
    margin: 18px 10px;
  }
}
.logo-title {
  width: 1px;
  height: 28px;
  // color: saddlebrown;
  border-right: 1px solid rgb(129, 129, 129);
  border-left: 2px solid #2e2e2e;
}
</style>
