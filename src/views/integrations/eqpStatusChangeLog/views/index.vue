<template>
  <iframe :src="srcUrl" frameborder="0" style="width: 100%; height: 100%" />
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { getToken } from '@/utils/auth'
import { targetIpAddressMap, currentEnv } from '@/constants'

const srcUrl = ref()

onMounted(() => {
  const loginInfo = {
    'Admin-Token': getToken(),
    isIframe: true,
  }
  srcUrl.value = `${
    targetIpAddressMap[currentEnv].pmsAddress
  }system/log/deviceStatus-log?loginInfo=${JSON.stringify(loginInfo)}`
})
</script>
<style lang="scss" scoped>
</style>
