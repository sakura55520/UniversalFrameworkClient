<template>
  <div class="batchHoldRelease">
    <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
      <el-tab-pane :label="$t('messages.Detain_i18')" name="hold">
        <hold :processList="processList"></hold>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.Release_i18')" name="release">
        <release :processList="processList" :allProcessList="allProcessList"></release>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import Hold from './component/hold'
import Release from './component/release'
export default {
  components: { Hold, Release },
  data() {
    return {
      activeName: 'hold',
      processList: [],
      allProcessList: [],
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    init(){
      currencyApi.currencyPost('ProductModelController/selectLatest?page=1&rows=1000').then(res => {
        this.processList = res.data
      })
      currencyApi.currencyGet('routerx/v2/process/list').then(res => {
        this.allProcessList = res.data.sort((x,y)=> x.code - y.code)
      })
    },
  }
}
</script>
<style lang="less" scoped>
.batchHoldRelease {
  padding: 10px 0 0 0;
  height: 100%;
  background-color: #ffffff;
  // :deep(.el-tabs__nav-scroll) {
  //   display: flex;
  //   justify-content: space-around;
  // }
}
</style>
