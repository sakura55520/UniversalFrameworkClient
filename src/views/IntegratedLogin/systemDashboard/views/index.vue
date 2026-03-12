<template>
  <div class="contianer">
    <div class="headerContain">
      <div class="appName">{{ appName }}</div>
      <!-- <el-button type="primary" @click="goToLogin">去登录</el-button> -->
      <!-- {{
        getLocalStorageWithExpiration('personInfo').status == 200
          ? getLocalStorageWithExpiration('personInfo').realName
          : ''
      }} -->
      <div class="rightContainer">
        <div class="loginNameContain">
          {{ currentLoginInfo.status == 200 ? currentLoginInfo.value.realName : '' }}
        </div>
        <div class="loginNameContain" style="margin-left: 10px;cursor: pointer;" @click="goToLogin">
          退出登录
        </div>
      </div>
    </div>
    <div class="cardContainer">
      <el-card style="max-width: 480px" @click="goto(goToMes)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>MES系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToEap)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>EAP系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToPMS)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>PMS系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToQMS)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>QMS系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToC_Report)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>C-report系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToSPC)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>SPC系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
      <el-card style="max-width: 480px" @click="goto(goToOcap)" class="cardItemStyle">
        <template #header>
          <div class="card-header">
            <span>OCAP系统</span>
          </div>
        </template>
        <img src="../assets/bg.png" style="width: 100%" />
        <template #footer>&copy; 超材智能</template>
      </el-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineComponent, reactive, ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getLocalStorageWithExpiration } from '@/utils/setUrlToken'
import { getCurrentUserInfo } from '@/api/login'
import { targetIpAddressMap, currentEnv } from '@/constants'

const router = useRouter()
const currentLoginInfo = computed(() => {
  return getLocalStorageWithExpiration('personInfo')
})
const appName = computed(() => {
  return import.meta.env.VITE_ENV_NAME
})
onMounted(() => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status !== 200) {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
})
const goToLogin = () => {
  router.push('/personalized/loginPortal')
}
const goto = async (fn) => {
  try {
    await getCurrentUserInfo()
    fn()
  }
  catch(err) {
    goToLogin()
  }
}
const goToMes = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://10.60.120.65:8082/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    // window.open(`http://36.134.49.45:8082/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].mesAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}
const goToEap = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://10.60.120.65:8083/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    // window.open(`http://36.134.49.45:8010/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].eapAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}
const goToPMS = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://36.134.49.45:8004/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    // window.open(`http://localhost/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].pmsAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}
const goToQMS = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://36.134.49.45:9093/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].qmsAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}
const goToC_Report = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://36.134.49.45:8005/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].cReportAddress}/?loginInfo=${window.btoa(encodeURIComponent(JSON.stringify(loginInfo.value)))}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}

const goToSPC = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://36.134.49.45:8023/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].spcAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}

const goToOcap = () => {
  const loginInfo = getLocalStorageWithExpiration('personInfo')
  if (loginInfo.status == 200) {
    // window.open(`http://36.134.49.45:8023/?loginInfo=${JSON.stringify(loginInfo.value)}`, '_blank')
    window.open(
      `${targetIpAddressMap[currentEnv].ocapAddress}/?loginInfo=${JSON.stringify(loginInfo.value)}`,
      '_blank',
    )
  } else {
    goToLogin()
    console.error('wbj notice you:', loginInfo.msg)
  }
}
</script>

<style lang="less" scoped>
.contianer {
  padding: 10px;
  .headerContain {
    height: 50px;
    border: 2px solid rgb(226, 228, 229);
    border-radius: 5px;
    box-shadow: 5px 5px 5px rgba(0, 0, 0, 0.2);
    padding-left: 5px;
    padding: 4px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .rightContainer {
      display: flex;
    }
    .loginNameContain {
      padding: 0 15px;
      height: 80%;
      min-width: 80px;
      color: #429efd;
      font-weight: bold;
      font-size: 16px;
      border-radius: 20px;
      border: 1px solid #429efd;
      display: flex;
      justify-content: center;
      align-items: center;
    }
    .appName {
      font-weight: bold;
    }
  }
  .cardContainer {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    .cardItemStyle {
      margin: 5px;
    }
  }
}
</style>
