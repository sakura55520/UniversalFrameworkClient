<template>
  <iframe :src="srcUrl" frameborder="0" style="width: 100%; height: 100%" />
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { getToken } from '@/utils/auth'
import { targetIpAddressMap, currentEnv } from '@/constants'
import { useRoute } from 'vue-router'

const props = defineProps({
  meta: {
    type: Object,
  },
})

const srcUrl = ref()
let route = useRoute()

onMounted(() => {
  const { system, path, noToken }: any = props.meta || route.meta
  const loginInfo = {
    'Admin-Token': getToken(),
    isIframe: true,
  }
  let url = `${targetIpAddressMap[currentEnv]?.[`${system}Address`]}${path}`
  if(path.indexOf('http') > -1) url = path
  if (!noToken) url += `?loginInfo=${JSON.stringify(loginInfo)}`
  srcUrl.value = url
})
</script>
<style lang="scss" scoped>
</style>
