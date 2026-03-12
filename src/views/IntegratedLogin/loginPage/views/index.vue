<template>
  <div class="login-container">
    <div class="login-top">
      <div style="display: flex; flex-direction: row; align-items: center">
        <img class="login-logo" width="200" :src="App.appLogo" :alt="App.appTitle" />
        <!-- <div class="logo-descr">MES</div> -->
      </div>
      <div class="login-welcome">
        <!-- Hello, welcome to {{ App.appName }}！ -->
        <LanguageChage style="margin-left: 50px" />
      </div>
    </div>
    <!--loginForm-->
    <div class="wrap">
      <el-form
        ref="loginForm"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        auto-complete="on"
        label-position="left"
      >
        <div class="form-title">
          <div class="line" />
          <!-- <div class="english-text">User login</div> -->
          <div class="english-text">{{ $t('messages.loginTitle_text') }}</div>
          <div class="line" />
        </div>
        <!-- <h3 class="loginTitle">用户登录</h3> -->
        <el-form-item prop="username">
          <span class="svg-container svg-container_login">
            <svg-icon icon-class="user" />
            <span class="divider" />
          </span>
          <el-input
            v-model="loginForm.username"
            name="username"
            type="text"
            auto-complete="on"
            :placeholder="$t('messages.login_userName')"
            @change="getbanciInfo"
          />
        </el-form-item>
        <el-form-item prop="password">
          <span class="svg-container">
            <svg-icon icon-class="password" />
            <span class="divider" style="margin-left: 7px" />
          </span>
          <el-input
            :type="pwdType"
            v-model="loginForm.password"
            class="hide-clearable"
            name="password"
            auto-complete="on"
            :placeholder="$t('messages.current_password')"
            @keyup.enter.native="handleLogin"
          />
          <span class="show-pwd" @click="showPwd">
            <svg-icon :icon-class="pwdType === '' ? 'eyeOpen' : 'eye'" />
          </span>
        </el-form-item>
        <!-- 班组 -->
        <el-form-item prop="className">
          <span class="svg-container">
            <svg-icon icon-class="className" />
            <span class="divider" style="margin-left: 7px" />
          </span>
          <el-select
            v-model="loginForm.className"
            style="width: 270px"
            :placeholder="$t('messages.login_tip1')"
          >
            <el-option
              v-for="(item, index) in classNameList"
              :key="index"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <!-- 班次 -->
        <el-form-item prop="classNo">
          <span class="svg-container">
            <svg-icon icon-class="classNo" />
            <span class="divider" style="margin-left: 7px" />
          </span>
          <el-select
            v-model="loginForm.classNo"
            style="width: 270px"
            :placeholder="$t('messages.login_tip2')"
          >
            <el-option
              v-for="(item, index) in classNoList"
              :key="index"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            :loading="loading"
            type="primary"
            class="login-btn"
            @click.native.prevent="handleLogin"
          >
            Login
          </el-button>
          <!-- <el-button type="success" class="login-btn1" @click.native.prevent="handleSOS">
            SSO Login
          </el-button> -->
        </el-form-item>
      </el-form>
    </div>

    <div class="login-bottom">
      <div class="bottom-text">COPYRIGHT©{{ new Date().getFullYear() }} {{ App.appTitle }}</div>
    </div>

    <el-dialog
      v-model="dialogFormVisible"
      :title="$t('messages.login_tip3')"
      width="500px"
      append-to-body
    >
      <el-form ref="pass-form" :model="passForm" :rules="passRules" label-width="140px">
        <el-form-item :label="$t('messages.common_oldPassword')" prop="password">
          <el-input
            v-model.trim="passForm.password"
            type="password"
            disabled
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.common_newPassword')" prop="passNew">
          <el-input
            v-model.trim="passForm.passNew"
            type="password"
            :placeholder="$t('messages.user_password_rules')"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.hotSite_tip2')" prop="passNewAgain">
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
import { updatePassword } from '@/api/system'
import { validPassword } from '../api/validate'
import { className, classNo, getbanciInfo,ssoLogin, loginAsync, getCurrentUserInfoAsync } from '../api/login'
import * as App from '@/utils/app'
import LanguageChage from '@/i18n/changeLanguage.vue'
import { setLocalStorageWithExpiration } from '@/utils/setUrlToken'
const defaultPassForm = {
  password: '',
  passNew: '',
  passNewAgain: '',
}

export default {
  components: {
    LanguageChage,
  },
  name: 'Login',
  data() {
    return {
      App,
      loginForm: {
        username: '',
        password: '',
        className: '',
        classNo: '',
      },
      loading: false,
      pwdType: 'password',
      dialogFormVisible: false,
      passForm: Object.assign({}, defaultPassForm),
      token: null,
      classNameList: [],
      classNoList: [],
    }
  },
  computed: {
    loginRules() {
      return {
        username: [{ required: true, trigger: 'blur', message: this.$t('messages.login_tip4') }],
        password: [{ required: true, trigger: 'blur', message: this.$t('messages.login_tip5') }],
        className: [{ required: true, trigger: 'change', message: this.$t('messages.login_tip1') }],
        classNo: [{ required: true, trigger: 'change', message: this.$t('messages.login_tip2') }],
      }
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
  mounted() {
    const { loginName,ssoToken } = this.$route.query
    if (loginName && ssoToken) {
      this.getToken({token: ssoToken,loginName})
    }
    this.getClassNameAndclassNo()
  },
  methods: {
    getToken(params) { 
      ssoLogin(params).then(res => { 
        sessionStorage.setItem('Admin-Token', res.data)
        this.getCurrentUserInfo()
      })
    },
    getbanciInfo() {
      getbanciInfo(this.loginForm.username).then((res) => {
        this.loginForm.className = res.data.className
        this.loginForm.classNo = res.data.classTeam
      })
    },
    // 获取班组班次
    getClassNameAndclassNo() {
      className().then((res) => {
        console.log(res.data, 'res.data-className')
        this.classNameList = res.data
      })
      classNo().then((res) => {
        console.log(res.data, 'res.data-classNo')
        this.classNoList = res.data
      })
    },
    showPwd() {
      if (this.pwdType === 'password') {
        this.pwdType = ''
      } else {
        this.pwdType = 'password'
      }
    },
    handleLogin() {
      this.$refs.loginForm.validate(async (valid) => {
        if (valid) {
          this.login()
        }
      })
    },
    getCurrentUserInfo() {
      getCurrentUserInfoAsync().then((res) => {
        if (res.code == 200) {
          const { className, classTeam, realName, id, loginName, workNo } = res.data
          const token = sessionStorage.getItem('Admin-Token')
          const lang = localStorage.getItem('lang')
          const locale = localStorage.getItem('locale')
          // localStorage.setItem('className', res.data.className)
          // localStorage.setItem('classNo', res.data.classTeam)
          // localStorage.setItem('realName', res.data.realName)
          // localStorage.setItem('userId', res.data.id)
          // localStorage.setItem('userName', res.data.loginName)
          // localStorage.setItem('userWorkNo', res.data.workNo)
          const personInfo = {
            className: className,
            classNo: classTeam,
            realName: realName,
            userId: id,
            userName: loginName,
            userWorkNo: workNo,
            'Admin-Token': token,
            lang,
            locale,
            password: window.btoa(this.loginForm.password)
          }
          setLocalStorageWithExpiration('personInfo', personInfo)
          this.$router.push('/personalized/systemEntry')
        }
      })
    },
    async login() {
      try {
        this.loading = true
        try {
          const loginData = {
            username: this.loginForm.username,
            password: this.loginForm.password,
            teamGroup: this.loginForm.classNo,
            classNo: this.loginForm.className,
          }
          // await this.$store.dispatch('Login', loginData)
          loginAsync(loginData).then((res) => {
            if (res.code == 200) {
              // localStorage.setItem('token', res.data)
              // 在sessionStorage设置token,走统一的axios请求，请求用户信息
              sessionStorage.setItem('Admin-Token', res.data)
              this.getCurrentUserInfo()
            }
          }).catch((err) => {
            this.loading = false
            if (err.code === 201) {
              // 初次登录，先重置密码
              this.token = err.data
              this.dialogFormVisible = true
              this.passForm = Object.assign({}, defaultPassForm)
              this.passForm.password = this.loginForm.password
              this.$nextTick(() => {
                this.$refs['pass-form'].clearValidate()
              })
            }
            return
          })
        } catch (err) {
          throw new Error(err)
        }
        // this.setInfoData()
      } catch (err) {
        console.log(err)
        this.loading = false
      }
    },
    changeConfirm() {
      this.$refs['pass-form'].validate(async (valid) => {
        if (valid) {
          const change_form = {}
          change_form.oldPassword = this.passForm.password
          change_form.newPassword = this.passForm.passNew
          await updatePassword(change_form, {
            token: this.token,
          })
          // 更换密码后直接登录
          this.loginForm.password = this.passForm.passNew
          this.login()
        }
      })
    },
  },
}
</script>

<style rel="stylesheet/scss" lang="scss" scoped>
$bg: #2d3a4b;
$dark_gray: #889aa4;
$light_gray: #eee;
$login_bottom_light: rgba($light_gray, 0.35);

.login-container {
  height: 100%;
  min-height: 700px;
  width: 100%;
  // background-image: url(@assets/login/loginBg.jpg);
  background-image: linear-gradient(rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0) 15%, rgba(0, 0, 0, 0)  85%, rgba(0, 0, 0, 0.9)), url(@assets/index/bg.png);
  background-repeat: no-repeat;
  background-size: 100% 100%;
  position: relative;

  .el-input {
    display: inline-block;
    width: 85%;

    input {
      background: transparent;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      color: $light_gray;
      height: 47px;

      &:-webkit-autofill {
        -webkit-box-shadow: 0 0 0px 1000px #fff inset !important;
        -webkit-text-fill-color: #333 !important;
      }
    }
    :deep(.el-input__wrapper) {
      border: none !important;
      box-shadow: none !important;
      width: 100%;
    }
  }
  .el-select {
    :deep(.el-select__wrapper) {
      border: none !important;
      box-shadow: none !important;
    }
  }

  .el-form-item {
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(0, 0, 0, 0.1);
    border-radius: 5px;
    color: #454545;
  }

  .login-top {
    display: flex;
    justify-content: space-around;
    height: 68px;
    border-bottom: 1px solid $login_bottom_light;
    align-items: center;
    padding: 0 34px;
    @media screen and (max-width: 768px) {
      padding: 0;
    }
  }

  .login-logo {
    object-fit: contain;
  }

  .logo-descr {
    font-size: 26px;
    color: #fff;
    margin-left: 20px;
    font-weight: 500;
    @media screen and (max-width: 992px) {
      display: none;
    }
  }

  .login-welcome {
    font-size: 16px;
    font-weight: 400;
    color: #ddd;
    @media screen and (max-width: 450px) {
      display: none;
    }
  }

  .loginTitle {
    font-size: 22px;
    text-align: center;
  }

  .wrap {
    width: 380px;
    height: 385px;
    box-shadow: 2px 3px 16px 0px rgba(0, 0, 0, 0.3);
    opacity: 0.95;
    position: absolute;
    top: 28.4vh;
    right: 19vw;
    z-index: 1;
  }

  .english-text {
    padding: 0 20px;
    font-size: 22px;
    color: #333333;
  }

  .form-title {
    display: flex;
    align-items: center;
    justify-content: space-around;
  }

  .line {
    width: 27%;
    height: 1px;
    background: #c8c8c8;
  }

  .login-form {
    background: #f7fdfe;
    padding: 35px 35px 15px 35px;
    // height: 100%;
    border-radius: 4px;
  }

  .login-form :deep(.el-form-item__content) {
    background: #fff;
    display: flex;
    align-items: center;
  }

  // .login-form :deep(.el-input__inner {
  //   color: #333333;
  //   border: none;
  // }
  .login-form :deep(.el-input__wrapper) {
    color: #333333;
    border: none;
  }

  .login-form :deep(.el-form-item__error) {
    padding-top: 6px;
  }

  .login-left {
    width: 419px;
    border-radius: 4px;
  }

  .divider {
    width: 1px;
    height: 14px;
    display: inline-block;
    background: #c6c6c6;
  }

  .tips {
    font-size: 14px;
    color: #fff;
    margin-bottom: 10px;

    span {
      &:first-of-type {
        margin-right: 16px;
      }
    }
  }

  .svg-container {
    padding: 6px 5px 6px 10px;
    color: $dark_gray;
    vertical-align: middle;
    display: inline-block;

    &_login {
      font-size: 20px;
    }
  }

  .show-pwd {
    position: absolute;
    right: 10px;
    top: 7px;
    font-size: 16px;
    color: $dark_gray;
    cursor: pointer;
    user-select: none;
  }

  .login-btn {
    background: linear-gradient(90deg, #3860f2, #12b6fd);
    border-radius: 4px;
    width: 100%;
    height: 50px;
    font-size: 16px;
  }
  .login-btn1 {
    border-radius: 4px;
    width: 100%;
    height: 50px;
    font-size: 16px;
  }

  .login-bottom {
    display: flex;
    justify-content: center;
    height: 54px;
    align-items: center;
    position: absolute;
    bottom: 0;
    width: 100%;
  }

  .bottom-text {
    font-size: 14px;
    font-weight: 400;
    color: #999;
  }
}
</style>
