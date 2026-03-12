<template>
  <div style="padding: 10px 0 0 0;">
    <el-steps class="stepStyle" align-center :active="activeIndex" finish-status="success">
      <el-step :title="$t('messages.processPath_menu')"></el-step>
      <el-step :title="$t('messages.lotInfo_menu')"></el-step>
    </el-steps>
    <ProcessPath ref="processPath" v-show="activeIndex === 0"/>
    <LotInfo ref="lotInfo" :tableList="lotInfoList" :tipStr="tipStr" v-show="activeIndex === 1"/>
    <div class="bottomOperate">
      <el-button v-show="activeIndex === 0" type="success" @click="goNextPriority">{{$t('messages.sys_button_Next')}}</el-button>
      <el-button v-show="activeIndex === 1" type="primary" @click="goPrevPriority">{{$t('messages.sys_button_Prev')}}</el-button>
      <el-button v-show="activeIndex ==1" type="success" @click="submitData">{{$t('messages.sys_button_Confirm')}}</el-button>
    </div>
  </div>
</template>

<script>
import ProcessPath from './components/processPath'
import LotInfo from './components/lotInfo'
import * as Api from '@/api/dataConfig/versionChange'
export default {
  components: {
    ProcessPath,
    LotInfo
  },
  data() {
    return {
      activeIndex: 0,
      tipStr:'',
      routeId:'',
      lotInfoList:[],
      oldProcessIds:[],
      newProcessIds:[]
    }
  },
  methods: {
    //提交
    submitData() {
      this.$confirm('确认切换吗?', this.$t('messages.tip'), {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning'
        }).then(() => {
          Api.updateProcessInRoute(this.routeId,this.oldProcessIds,this.newProcessIds).then(res => {
            this.$message.success('切换成功')
            this.clearData()
          })
        });
      },
    //初始化
    clearData(){
      this.$refs.processPath.selectProcessId = undefined
      this.activeIndex = 0
      this.$refs.processPath.initProcessPathData()
    },
    //上一步
    goPrevPriority(){
      this.activeIndex = 0
    },
    //下一步
    goNextPriority(){
      const tableList = this.$refs.processPath.tableList.filter(item => item.processId)
      const processPathName = this.$refs.processPath.processPathName
      const tipList = []
      tableList.forEach(element => {
        if(element.processId){
          const item = element.tableList.find(item => item.id === element.processId)
          tipList.push(`${element.code}-${element.versionN}` + ' → ' + `${item.code}-${item.versionN}`)
        }
      });
      this.tipStr = processPathName + ':' + tipList.join(',')
      const processIds = tableList.map(item => item.processId).filter(Boolean)
      this.newProcessIds = processIds
      this.oldProcessIds = tableList.map(item => item.id).filter(Boolean)
      this.routeId = this.$refs.processPath.selectProcessId
      if(processIds.length === 0)return this.$message.warning('请选择切换的站点')
      Api.queryByProcess(this.routeId,this.oldProcessIds.join(',')).then(res => {
        const {records} = res.data
        records.sort((x,y) => y.versionN - x.versionN)
        records.forEach(element => {
          const {lotCode,processSnapshot} = element
          const data = tableList.find(item => item.id === processSnapshot.id) || {}
          element.lotId = lotCode.lotId
          element.code = lotCode.code
          element.stationName = `${data.code}-${data.versionN}`
          element.changeName = data.changeName
        });
        this.lotInfoList = records
        console.log(records);
        
        this.activeIndex = 1
      })
    }
  }
}
</script>

<style scoped lang="less">
.stepStyle {
  margin: 0 -10px 10px -10px;
  padding-bottom: 20px;
  border-bottom: 2px dashed #949494;
}
.bottomOperate {
  padding-top: 20px;
  width: 100%;
  display: flex;
  justify-content: center;
}
</style>
