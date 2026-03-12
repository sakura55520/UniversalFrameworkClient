<template>
  <!-- <el-button class="switch" type="primary" :icon="isArea ? List : Menu" @click="isArea = !isArea" /> -->
  <AreaAccount v-if="isArea" />
  <TileAccount v-else />
  <!-- <AreaAccount /> -->
  <!-- <TileAccount /> -->
</template>

<script lang="ts" setup>
import AreaAccount from './AreaAccount.vue'
import TileAccount from './TileAccount.vue'
import { Menu, List } from '@element-plus/icons-vue'
// import { DICT_TYPE, getDictOptions } from '@/utils/dict'
import { ref, onMounted, reactive } from 'vue'
import { getSelecteDatas } from '@/utils/select'
const isArea = ref(true)

onMounted(async () => {
  // const options = getDictOptions(DICT_TYPE.DEVICE_ACCOUNT_DEFAULT_LAYOUT)
  const options = []
  await getSelecteDatas('device_account_default_layout', options)
  const dict = options.find((item) => item.label === '默认值')
  isArea.value = dict?.value === '分区' ? true : false
})
</script>
<style lang="scss" scoped>
.switch {
  position: absolute;
  top: 50px;
  right: 0px;
  border-radius: 6px 0 0 6px;
  width: 40px;
  height: 40px;
}
</style>
