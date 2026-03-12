<template>
  <div class="admin_wrapper container">
    <div class="treeContain">
      <CurrencyTreeComponent
        ref="CurrencyTree"
        style="width: 260px; margin-right: 10px"
        v-model:selectNodes="selectNodes"
        v-model:selectIds="selectIds"
        :checkStrictly="false"
        :showCheckbox="true"
        :type="treeType"
        @updateSelectId="updateSelectId"
        @check="handleCheck"
      />
    </div>
    <div class="tableContain">
      <!-- 未采集 -->
      <NotCollected ref="noteCollectedRef" :moduleIds="moduleIds" />
      <!-- 已采集 -->
      <Collected ref="collectedRef" :moduleIds="moduleIds" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineComponent, reactive, ref, onMounted, onUnmounted, nextTick } from 'vue'
import NotCollected from './NotCollected/index.vue'
import Collected from './Collected/index.vue'
// import CurrencyTreeComponent from '../components/newTreeComponent.vue'
import CurrencyTreeComponent from '@/components/SpcTree/newTreeComponent.vue'
const moduleIds = ref([])
const selectNodes = ref([])
const selectIds = ref([])
const treeType = ref(0)
const collectedRef = ref()
const noteCollectedRef = ref()
const searchRows = () => {
  if (collectedRef.value) {
    collectedRef.value.getCollectedPlanList()
  }
  if (noteCollectedRef.value) {
    noteCollectedRef.value.getNoCollectedPlanList()
  }
}
const updateSelectId = (val) => {
  // classifyId.value = val
  selectIds.value = val
}
const windowWidth = ref(window.innerWidth)

const handleResize = () => {
  windowWidth.value = window.innerWidth
}
const handleCheck = (node, isCheckedArray) => {
  moduleIds.value = isCheckedArray.checkedNodes
    .filter((item) => item.bizName == 'chamber')
    .map((el) => el.id)
  // 确保 moduleIds 已更新后再调用
  nextTick(() => {
    searchRows()
  })
  // console.log('触发了', moduleIds.value)
}
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="less" scoped>
.container {
  display: flex;
  width: 100%;
  .treeContain {
    width: 300px;
    height: 600px;
    // overflow-y: scroll;
  }
  .tableContain {
    width: calc(100% - 300px);
    // flex: 1;
    // overflow-y: scroll;
  }
}
</style>
