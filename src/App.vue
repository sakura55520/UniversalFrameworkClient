<script setup lang="ts">
import { RouterView } from 'vue-router'
import { computed } from 'vue'
import { useStore } from 'vuex'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
const store = useStore()
const currentLang = computed(() => store.getters.currentLang)
</script>

<template>
  <el-config-provider :locale="currentLang === 'en' ? en : zhCn">
    <RouterView />
  </el-config-provider>
</template>
<style scoped></style>
