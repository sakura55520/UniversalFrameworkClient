<template>
  <div class="menuContain">
    <hamburger
      :toggle-click="toggleSideBar"
      :is-active="sidebar.opened"
      class="hamburger-container"
    />
    <div class="menuAndUserContain">
      <div ref="navBar" class="leftNavBar">
        <el-menu
          class="navbar"
          mode="horizontal"
          background-color="#429EFD"
          text-color="#fff"
          :ellipsis="false"
        >
          <el-menu-item
            :class="{
              'top-tab': true,
              'tab-active': selectedMenuText === item.text,
            }"
            v-for="(item, index) in topMenu"
            index="1"
            :key="index"
            @click="handleTopMenuClick(item)"
          >
            <!-- <span class="fontStyle" v-if="item.parentShowFlag" @click="handleTopMenuClick(item)">{{ -->
            <span class="fontStyle" v-if="item.parentShowFlag">{{
              $t(`messages.${item.text}`)
            }}</span>
          </el-menu-item>
          <!-- <div class="leftNavBar">
              <ul class="router-ul">
                <template v-for="(item, index) in topMenu">
                  <li
                    v-if="item.parentShowFlag"
                    class="navItemStyle"
                    :class="{
                      'top-tab': true,
                      'tab-active': selectedMenuText === item.text,
                    }"
                    :key="index"
                    @click="handleTopMenuClick(item)"
                  >
                    {{ $t(`messages.${item.text}`) }}
                  </li>
                </template>
              </ul>
            </div> -->
        </el-menu>
      </div>
      <!--侧边下拉-->
      <div class="menu-right">
        <span class="menu-arrow">
          <el-icon><ArrowLeftBold @click="handleMenuLeft"/></el-icon>
          <el-icon><ArrowRightBold @click="handleMenuRight"/></el-icon>
        </span>
        <el-dropdown class="right-dropDown-wrap">
          <div class="el-dropdown-link">
            <div>
              <img :src="User" class="right-dropImg" style="width: 20px; height: 20px" />{{ realName
              }}<i class="el-icon-caret-bottom el-icon--right font-size-10" />
            </div>
          </div>
          <template #dropdown>
            <el-dropdown-menu class="" style="background: #fff">
              <el-dropdown-item class="dropdown-item-style">
                <LanguageChage :textDescrip="$t(`messages.currentLanguage`)" />
              </el-dropdown-item>
              <el-dropdown-item class="dropdown-item-style">
                <div @click="changePassword">
                  <svg-icon icon-class="modifyPwd" class-name="icon" />
                  {{ $t(`messages.common_modifyPassword`) }}
                </div>
              </el-dropdown-item>
              <el-dropdown-item class="dropdown-item-style" style="border-top: 1px solid #ebeef5">
                <div @click="logout">
                  <svg-icon icon-class="quit" class-name="icon" />
                  {{ $t(`messages.common_logout`) }}
                </div>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    <el-dialog
      v-model="dialogFormVisible"
      :title="$t('messages.common_modifyPassword')"
      width="500px"
      append-to-body
    >
      <el-form ref="pass-form" :model="passForm" :rules="passRules" label-width="120px">
        <el-form-item :label="$t(`messages.common_oldPassword`)" prop="passWord">
          <el-input v-model.trim="passForm.passWord" type="password" style="width: 260px" />
        </el-form-item>
        <el-form-item :label="$t(`messages.common_newPassword`)" prop="passNew">
          <el-input
            v-model.trim="passForm.passNew"
            type="password"
            :placeholder="$t('messages.user_password_rules')"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item :label="$t(`messages.common_confirmPassword`)" prop="passNewAgain">
          <el-input
            v-model.trim="passForm.passNewAgain"
            type="password"
            :placeholder="$t('messages.user_password_rules')"
            style="width: 260px"
          />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{
            $t(`messages.common_cancel`)
          }}</el-button>
          <el-button type="primary" @click="changeConfirm">{{
            $t(`messages.common_confirm`)
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters, mapState } from 'vuex'
import Hamburger from '@/components/Hamburger/index.vue'
import { updatePassword } from '@/api/system.js'
import { ALL_ROUTE_MAP } from '@/router/constants'
// import bus from '@/utils/bus'
import User from '@/assets/new-logo/user.png'
import Password from '@/assets/new-logo/modifyPwd.png'
import Logout from '@/assets/new-logo/quit.png'
import { validPassword } from '@/utils/validate'
import LanguageChage from '@/i18n/changeLanguage.vue'
const defaultPassForm = {
  passWord: '',
  passNew: '',
  passNewAgain: '',
}

export default {
  components: {
    Hamburger,
    LanguageChage,
  },
  data() {
    return {
      dialogFormVisible: false,
      passForm: Object.assign({}, defaultPassForm),
      User,
      Password,
      Logout,
      topMenu: [],
      menuActiveIdx: 0,
    }
  },
  computed: {
    ...mapGetters(['sidebar']),
    ...mapState({
      realName: (state) => state.user.realName,
      arrMenu: (state) => state.permission.arrMenu,
    }),
    selectedMenuText: {
      get() {
        return this.$store.state.app.currentRoute
      },
      set(currentRoute) {
        this.$store.dispatch('SetCurrentRoute', currentRoute)
      },
    },
    firstPath2TopRoute() {
      const map = {}
      // ALL_ROUTE_MAP.forEach(({ text, redirect, children }) => {
      this.$store.state.permission.allMenuAndDirPermissionTree.forEach(
        ({ text, redirect, children }) => {
          if (redirect) map[redirect] = text
          if (Array.isArray(children)) {
            children.forEach(({ path }) => (map[path] = text))
          }
        },
      )
      return map
    },
    passRules() {
      const validatePass = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('messages.hotSite_tip1')))
        } else if (!validPassword(value)) {
          callback(new Error(this.$t('messages.user_password_rules')))
        } else {
          callback()
        }
      }
      const validatePass2 = (rule, value, callback) => {
        if (!value) {
          callback(new Error(this.$t('messages.hotSite_tip2')))
        } else if (!validPassword(value)) {
          callback(new Error(this.$t('messages.user_password_rules')))
        } else if (value !== this.passForm.passNew) {
          callback(new Error(this.$t('messages.hotSite_tip3')))
        } else {
          callback()
        }
      }
      return {
        passWord: [{ required: true, message: this.$t('messages.hotSite_tip4'), trigger: 'blur' }],
        passNew: [
          { required: true, message: this.$t('messages.hotSite_tip1'), trigger: 'blur' },
          { validator: validatePass, trigger: 'blur' },
        ],
        passNewAgain: [
          { required: true, message: this.$t('messages.hotSite_tip2'), trigger: 'blur' },
          { validator: validatePass2, trigger: 'blur' },
        ],
      }
    },
  },
  watch: {
    'sidebar.opened'(val) {
      const appWrapperEle = document.querySelector('.app-wrapper')
      const contentEle = document.querySelector('#app .main-container')

      if (appWrapperEle.classList.contains('mobile') || this.selectedMenuText === 'homePage_menu') {
        contentEle.style.marginLeft = 0
      } else {
        contentEle.style.marginLeft = val ? '180px' : '36px'
      }
    },
    $route: {
      immediate: true,
      handler($route) {
        const matched = $route.path.match(/\/\w+/)
        if (!matched) return
        const firstPath = matched[0]
        const text = this.firstPath2TopRoute[firstPath]
        if (text && text !== this.selectedMenuText) {
          this.selectedMenuText = text
        }
      },
    },
  },
  created() {
    // this.topMenu = JSON.parse(JSON.stringify(ALL_ROUTE_MAP))
    // this.topMenu = JSON.parse(JSON.stringify(this.$store.state.permission.allMenuAndDirPermissionTree))
    // this.topMenu = JSON.parse(JSON.stringify(this.$store.state.permission.allMenuAndDirPermissionTree.filter(el => el.code !=='home_menu' && el.type == 'nav')))
    this.topMenu = JSON.parse(
      JSON.stringify(
        this.$store.state.permission.allMenuAndDirPermissionTree.filter((el) => el.type == 'nav'),
      ),
    )
    const that = this
    for (let i = 0; i < this.topMenu.length; i++) {
      const { children } = this.topMenu[i]
      if (!children) continue

      function setParentShow(children) {
        if (!children) return
        for (let j = 0; j < children.length; j++) {
          const { text } = children[j]
          const isInclude = that.arrMenu.includes(text)
          if (isInclude || text === 'homePage_menu') {
            return true
          }

          children[j].children && setParentShow(children[j].children)
        }
      }

      this.topMenu[i].parentShowFlag = setParentShow(children)
    }

    this.topMenu = this.topMenu.filter((item) => item.parentShowFlag)
  },
  mounted() {
    // 默认选中第一个tab,若刷新则选中当前的菜单的父级菜单
    const row = this.findSelectRouteRelated()

    row ? this.handleTopMenuClick(row.data, row.index) : this.handleTopMenuClick()

    // 关闭全部标签，默认选中第一个首页tab
    // bus.$on('closeAllTag', () => {
    //   this.handleTopMenuClick()
    // })
  },
  methods: {
    handleMenus(routes) {
      return routes.map((item) => {
        item.hidden = !this.arrMenu.includes(item.text)
        item.children && this.handleMenus(item.children)
      })
    },
    findSelectRouteRelated() {
      let findData = null
      for (let i = 0, l = this.topMenu.length; i < l; i++) {
        const item = this.topMenu[i]
        const { text } = item
        if (text === this.selectedMenuText) {
          findData = { data: item, index: i }
          break
        }
      }
      return findData
    },
    handleTopMenuClick(row) {
      // row = row || ALL_ROUTE_MAP.filter(item => item.text === 'homePage_menu')
      row =
        row ||
        this.$store.state.permission.allMenuAndDirPermissionTree.filter(
          (item) => item.text === 'homePage_menu',
        )
      const { text } = row
      this.selectedMenuText = text
      this.handlePathAndStyle(text)
    },
    handlePathAndStyle(text) {
      // const contentEle = document.querySelector('#app .main-container')
      // const sideEle = document.querySelector('#app .sidebar-container')
      // const hamburEle = document.querySelector('.hamburger-container')

      const isDashBoard = text === 'homePage_menu'
      // contentEle.style.marginLeft = isDashBoard ? 0 : '180px'
      // sideEle.style.display = isDashBoard ? 'none' : 'block'
      // hamburEle.style.display = isDashBoard ? 'none' : 'block'
      if (isDashBoard) {
        // this.$router.push({ path: '/' })
        this.$router.push({ path: '/homeLayout/dashboard' })
        this.$store.dispatch('CloseSideBar')
      } else {
        this.$store.dispatch('OpenSideBar')
      }
    },
    toggleSideBar() {
      this.$store.dispatch('ToggleSideBar')
    },
    changePassword() {
      this.dialogFormVisible = true
      this.passForm = Object.assign({}, defaultPassForm)
      this.$nextTick(() => {
        if (this.$refs['pass-form']) {
          this.$refs['pass-form'].clearValidate()
        }
      })
    },
    logout() {
      this.$store.dispatch('LogOut').then(() => {
        window.location.href = 'http://' + window.location.host + '/login'
      })
    },
    changeConfirm() {
      this.$refs['pass-form'].validate((valid) => {
        if (valid) {
          const change_form = {}
          change_form.oldPassword = this.passForm.passWord
          change_form.newPassword = this.passForm.passNew
          updatePassword(change_form).then((res) => {
            if (res.code === 200) {
              this.logout()
            }
          })
        }
      })
    },
    handleMenuLeft() {
      this.$refs.navBar.scrollLeft -= 150;
    },
    handleMenuRight() {
      this.$refs.navBar.scrollLeft += 150;
    },
  },
}
</script>
<style scoped>
.menuAndUserContain .el-sub-menu.is-active .el-icon .el-sub-menu__icon-more {
  color: white !important;
}
</style>
<style lang="less" scoped>
.menuContain {
  width: 100%;
  height: 50px;
  display: flex;
  justify-content: flex-start;
  background: #429efd;
  .menuAndUserContain {
    width: calc(100% - 40px);
    height: 50px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
.fontStyle {
  color: #fff;
  font-size: 16px;
}
// .navItemStyle {
//   min-width: 160px;
// }
.dashBoard-logoWrap {
  background: #247bd5;
  width: 180px;
  height: 50px;
  border-right: 1px solid #61afff;
  line-height: 50px;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  justify-content: center;
  display: none;
}

.leftNavBar {
  display: flex;
  justify-content: flex-start;
}

.logo {
  width: 32px;
  height: 32px;
  display: inline-block;
  margin-top: 9px;
}

.router-ul {
  display: flex;
  flex-direction: row;
  font-size: 16px;
  margin-left: 30px;
}

.router-ul > li {
  list-style: none;
  cursor: pointer;
  position: relative;
  height: 50px;
  text-align: center;
  color: #d4e9ff;
  margin-right: 30px;
  max-width: 140px;
  padding: 0 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  @media screen and (max-width: 1300px) {
    margin-right: 0;
  }
}

.router-ul > li:hover {
  color: #ffffff;
}

.tab-active {
  background: #338ce8;
  color: #ffffff !important;
  &::after {
    content: ' ';
    height: 2px;
    position: absolute;
    bottom: 8px;
    background: #3bc9f8;
    left: 14px;
    right: 14px;
  }
}

.right-dropDown-wrap {
  cursor: pointer;
  text-align: center;
  font-size: 16px;
  color: #fff;
  margin-right: 8px;
  padding: 0 !important;
}

.font-size-10 {
  font-size: 10px;
}
.el-dropdown-menu {
  // top: 38px !important;
}
.dropdown-item-style {
  line-height: 40px;
  font-size: 14px;
  text-align: left;
  padding: 0 15px 0 5px;
  .svg-icon {
    margin: 0 9px;
  }
}

// .dropdown-item-style:hover {
//   color: #409eff;
//   .icon {
//     color: #409eff;
//   }
// }

.icon {
  color: #606266;
}

.right-dropImg {
  width: 12px;
  height: 14px;
  margin-right: 8px;
  margin-bottom: -5px;
  font-weight: 400;
  color: #606266;
}
.el-menu--horizontal {
  border-bottom: none;
}
.navbar {
  height: 50px;
  line-height: 50px;
  box-sizing: border-box;
  border-radius: 0px !important;
  background: #429efd;
  color: #fff;
  .hamburger-container {
    line-height: 58px;
    height: 50px;
    float: left;
    padding: 0 10px;
  }
  .screenfull {
    position: absolute;
    right: 90px;
    top: 16px;
    color: red;
  }
  .avatar-container {
    height: 50px;
    position: absolute;
    right: 35px;
    .avatar-wrapper {
      cursor: pointer;
      margin-top: 5px;
      height: 40px;
      position: relative;
      .realname {
        border: 1px solid #ccc;
        padding: 0 30px 0 15px;
        box-sizing: border-box;
        border-radius: 8px;
        height: 40px;
        line-height: 40px;
      }
      .el-icon-caret-bottom {
        position: absolute;
        right: 8px;
        top: 15px;
        font-size: 12px;
      }
    }
  }
}
.leftNavBar::-webkit-scrollbar {
  display: none;
}
.leftNavBar {
  overflow: auto;
  scroll-behavior: smooth;
}
.menu-arrow {
  display: flex;
  align-items: center;
  color: white;
  i {
    cursor: pointer;
    opacity: 0.8;
  }
  i:hover {
    opacity: 1;
  }
}
.menu-right {
  display: flex;
  align-items: center;
  min-width: 100px;
  gap: 5px;
}
</style>
