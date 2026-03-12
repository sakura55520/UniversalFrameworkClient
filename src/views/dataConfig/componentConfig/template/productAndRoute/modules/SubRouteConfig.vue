<template>
  <el-button type="warning" size="mini" @click="initData"><el-icon><Setting /></el-icon>{{$t('messages.Allocation_i18')}}</el-button>
  <el-dialog v-model="dialogVisible" :title="$t('messages.SubpathConfig_i18')" width="1000" :before-close="handleClose">
    <h5>{{$t('messages.jumpStation_station')}}:{{ siteName }}</h5>
    <el-tabs v-model="activeName">
      <el-tab-pane :label="`${$t('messages.RegularReworkSubPath_i18')}(${selectTable1.length})`" name="router1">
        <el-table
          ref="multipleTableRef1"
          :data="routerTableData1"
          style="width: 100%"
          row-key="uniqueCode"
          height="400px"
          @selection-change="handleSelectionChange1"
          border>
          <el-table-column type="selection" width="55"/>
          <el-table-column :label="$t('messages.SubpathName_i18')" prop="routeName"/>
          <el-table-column :label="$t('messages.Type_i18')">
            <template #default="scope">
              {{ subRouteTypeList.find(item => item.value == scope.row.routeType)?.label }}
            </template>
          </el-table-column>
          <!-- <el-table-column :label="$t('messages.current_description')" prop="samplingRule" /> -->
        </el-table>
      </el-tab-pane>
      <el-tab-pane :label="`${$t('messages.SpecialSamplingPath_i18')}(${selectTable2.length})`" name="router2">
        <el-table
          ref="multipleTableRef2"
          :data="routerTableData2"
          style="width: 100%"
          height="400px"
          row-key="uniqueCode"
          @selection-change="handleSelectionChange2"
          border>
          <el-table-column type="selection" width="55"/>
          <el-table-column :label="$t('messages.SubpathName_i18')" prop="routeName"/>
          <el-table-column :label="$t('messages.Type_i18')" prop="samplingRule">
            <template #default="scope">
              {{ subRouteTypeList.find(item => item.value == scope.row.routeType)?.label }}
            </template>
          </el-table-column>
          <!-- <el-table-column :label="$t('messages.current_description')" prop="samplingRule" /> -->
          <el-table-column :label="$t('messages.current__operate')" width="80">
            <template #default="scope">
              <el-button
                size="mini"
                link
                :disabled="getDisabled(scope.row)"
                type="primary"
                @click="handleEdit(scope.$index)"><el-icon><EditPen /></el-icon></el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button type="" @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
      </div>
    </template>
    <el-dialog append-to-body v-model="processSpecDialogVisible" :title="$t('messages.SubpathConfig_i18')" fullscreen>
      <ChildrenProcess :siteList="siteList" :processInfo="processInfo" :routeData="routeData" :subRouteTypeList="subRouteTypeList" :samplingRuleMap="samplingRuleMap" :dialogStatus="'process'"></ChildrenProcess>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button type="" @click="processSpecDialogVisible = false">{{$t('messages.current_close')}}</el-button>
          <el-button type="primary" @click="handleProcessSpecConfirm">{{$t('messages.current_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>
  </el-dialog>
</template>

<script>
import ChildrenProcess from '@/views/dataConfig/newSiteConfig/childrenProcess.vue'
import * as currencyApi from '@/api/currencyApi'
export default {
  components:{
    ChildrenProcess
  },
  props:{
    modelValue: {
      type: Object,
      required: true,
    },
    dialogStatus:{
      type:String
    },
    siteName:{
      type:String
    },
    processeId:{
      type:Number
    },
    processInfo: {
      type: Array,
      required: true,
    },
    samplingRuleMap: {
      type: Array
    },
    subRouteTypeList: {
      type: Array
    },
    siteList: {
      type: Array
    },
  },
  data() {
    return {
      dialogVisible: false,
      processSpecDialogVisible: false,
      routeData:{},
      routerTableData1: [],
      routerTableData2: [],
      selectTable1: [],
      selectTable2: [],
      samplingRuleMap: [],
      activeName:'router1',
      selectIndex:undefined
    }
  },
  methods: {
    async initData() { 
      //获取原始站点工艺规范数据
      const processData = await currencyApi.currencyGet('/routerx/v2/process/get', { id: this.processeId })
      if(!processData.data.subRoute)return this.$message.error(this.$t('messages.SubRouteConfigTip_i18'))
      this.dialogVisible = true
      this.activeName = 'router1'
      this.routerTableData1 = processData.data.subRoute.filter(item => item.routeType != '3')
      this.routerTableData2 = processData.data.subRoute.filter(item => item.routeType == '3')
      this.$nextTick(() => {
        if(this.modelValue){
          //有初始数据把初始数据和表数据进行合并,并回显勾选数据
          processData.data.subRoute.forEach(element => {
            const data = this.modelValue.find(item => item.uniqueCode == element.uniqueCode)
            if(data && element.routeType == 3){
              const i = this.routerTableData2.findIndex(item => item.uniqueCode === element.uniqueCode)
              if(i !== -1){
                data.routeName = element.routeName
                const sourceData = {...this.routerTableData2[i]}
                data.processes.forEach(processe => {
                  const sourceProcesses = sourceData.processes.find(item => item.id == processe.id)
                  if(sourceProcesses){
                    processe.equipmentGroupList = sourceProcesses.equipmentGroupList
                    processe.loadCarrierGroup = sourceProcesses.loadCarrierGroup
                    processe.measurementDataGroupList = sourceProcesses.measurementDataGroupList
                    processe.processDataGroupList = sourceProcesses.processDataGroupList
                    processe.targetProcess = sourceProcesses.targetProcess
                    processe.pageRelationList = sourceProcesses.pageRelationList
                  }
                });
                this.routerTableData2.splice(i, 1, data)
                this.$refs.multipleTableRef2.toggleRowSelection(data, true)
              }
            }
            if(!data && element.routeType != 3){
              this.$refs.multipleTableRef1.toggleRowSelection(element, true)
            }
          });
        }else{
          //没有初始数据,把站点的原始工艺规范数据当做原始数据,并且默认全部勾选常规/返工子路径
          this.routerTableData1.forEach(data => {
            this.$refs.multipleTableRef1.toggleRowSelection(data, true)
          });
        }
      })
    },
    getDisabled(row){
      return !this.selectTable2.map(item => item.uniqueCode).includes(row.uniqueCode)
    },
    handleEdit(selectIndex){
      this.selectIndex = selectIndex
      this.routeData = {...this.routerTableData2[selectIndex]}
      this.processSpecDialogVisible = true
    },
    handleSelectionChange1(val){
      this.selectTable1 = val
    },
    handleSelectionChange2(val){
      this.selectTable2 = val
    },
    handleClose() {
      this.dialogVisible = false
    },
    handleConfirm() {
      this.dialogVisible = false
      const uniqueCodeList = this.selectTable1.map(element => element.uniqueCode)
      const reverseList = this.routerTableData1.filter(element => !uniqueCodeList.includes(element.uniqueCode))
      const list1 = reverseList.map(element => { 
        return {
          uniqueCode: element.uniqueCode,
          routeType: element.routeType
        }
      })
      const allList = list1.concat(this.selectTable2)
      this.$emit('update:modelValue', allList)
    },
    handleProcessSpecConfirm(){
      this.processSpecDialogVisible = false
      this.routerTableData2[this.selectIndex] = {...this.routeData}
    }
  },
}
</script>
