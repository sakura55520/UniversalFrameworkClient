<!-- 入库审批配置 -->
<template>
  <el-dialog
    :title="$t('messages.InventoryApprovalConfiguration_i18')"
    v-model="dialogVisible"
    width="1000px"
    append-to-body>
    <el-form inline>
      <el-row :gutter="20">
        <el-col :span="6">
          <el-collapse v-model="activeName" accordion style="float: left;width: 90%;" @change="selectI = undefined">
            <el-collapse-item :title="$t('messages.ListSites_i18')" name="1">
              <div class="station_box">
                <div class="station_layout" v-for="(item,i) in saveDataList" :key="item.id" :class="selectI === i ? 'station_select' : ''" @click="selectI = i">
                  <div class="station_name">{{item.processName || item.name}}</div>
                </div>
              </div>
            </el-collapse-item>
            <div>
              <h3 style="font-weight: bold;font-size: 18px;">Monitor</h3>
              <el-select v-model="productIds" @change="changeMonitor" multiple filterable clearable style="width: 95%;">
                <el-option v-for="item in productList" :key="item.id" :label="item.productName" :value="item.id"></el-option>
              </el-select>
            </div>
            <el-collapse-item v-for="product in monitorSaveDataList" :title="product.productName" :name="product.productId">
              <div class="station_box">
                <div class="station_layout" v-for="(item,i) in product.itemList" :key="item.id" :class="selectI === i ? 'station_select' : ''" @click="selectI = i">
                  <div class="station_name">{{item.processName || item.name}}</div>
                </div>
              </div>
            </el-collapse-item>
            <div>
              <h3 style="font-weight: bold;font-size: 18px;">{{$t('messages.SpecialSamplingPath_i18')}}</h3>
              <el-select v-model="routerIds" @change="changeRoute" multiple filterable clearable style="width: 95%;">
                <el-option v-for="item in specialList" :key="item.id" :label="item.processName" :value="`${item.route.id}_${item.processId}`"></el-option>
              </el-select>
            </div>
            <el-collapse-item v-for="process in specialSaveDataList" :title="process.processName" :name="process.processId">
              <div class="station_box">
                <div class="station_layout" v-for="(item,i) in process.itemList" :key="item.id" :class="selectI === i ? 'station_select' : ''" @click="selectI = i">
                  <div class="station_name">{{item.processName || item.name}}</div>
                </div>
              </div>
            </el-collapse-item>
          </el-collapse>
          <el-divider direction="vertical" style="float: right;height: 98%;"/>
        </el-col>
        <el-col :span="18" v-if="selectI || selectI === 0">
          <h3 style="font-weight: bold;font-size: 18px;">{{$t('messages.ConfigurationApprovalTtem_i18')}}</h3>
          <div class="material_info" v-for="item in selectSiteData[selectI]?.configParma || []" :key="item.id">
            <div class="material_item">
              <div class="material_title">
                  {{ item.parmaName }}
              </div>
              <template v-for="(parma,j) in item.parmaList" :key="parma.id">
                <el-form-item :label="$t('messages.ModePolymerization_i18')" required label-position="top" class="top_flex">
                  <el-select v-model="parma.aggregationMode" style="width: 100px;">
                    <el-option :label="item.name" :value="item.value" v-for="item in aggregationModeList" :key="item.id"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.UpperLimit_i18')" prop="unit" label-position="top" class="top_flex">
                  <el-input-number v-model="parma.upperLimit" style="width: 100px;" :controls="false"/>
                </el-form-item>
                <el-form-item :label="$t('messages.LowerLimit_i18')" label-position="top" class="top_flex">
                  <el-input-number v-model="parma.lowerLimit" style="width: 100px;" :controls="false"/>
                </el-form-item>
                <el-form-item :label="$t('messages.ProcessParameterEntry_i18')" label-position="top" class="top_flex">
                  <el-input-number v-model="parma.targetValue" style="width: 100px;" :controls="false"/>
                </el-form-item>
                <el-form-item :label="$t('messages.Tolerance_i18')" label-position="top" class="top_flex">
                  <el-input-number v-model="parma.tolerance" style="width: 80px;" :controls="false"/>
                </el-form-item>
                <el-form-item class="top_flex">
                  <el-button type="danger" link @click="deleteParmaList(item.parmaList,j)">
                    <el-icon><Delete></Delete></el-icon>
                  </el-button>
                </el-form-item>
              </template>
              <el-button type="primary" link @click="addParmaList(item.parmaList)">
                  <el-icon><Plus></Plus></el-icon>
                  {{$t('messages.common_add')}}
                </el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
  props:{
    monitorId:{
      type:String,
      default:''
    }
  },
  data() {
    return {
      aggregationModeList:[],
      activeName:'1',
      saveDataList:{},
      productList:[],
      specialList:[],
      productIds:[],
      routerIds:[],
      monitorSaveDataList:[],
      specialSaveDataList:[],
      oldRoutineList:[],
      oldMonitorList:[],
      oldSpecialList:[],
      mainRow:{},
      dialogVisible:false,
      isUpdate:false,
      selectI:undefined
    }
  },
  computed:{
    selectSiteData(){
      if(this.activeName === '1'){
        return this.saveDataList
      }else if(this.productIds.includes(this.activeName)){
        const data = this.monitorSaveDataList.find(item => item.productId == this.activeName)
        return data ? data.itemList : []
      }else if(this.routerIds.includes(this.activeName)){
        const data = this.specialSaveDataList.find(item => item.processId == this.activeName)
        return data ? data.itemList : []
      }else{
        return []
      }
    }
  },
  methods: {
    //数据初始化
    async init(row){
      this.mainRow = row
      getSelecteDatas('aggregationMode',this.aggregationModeList)
      this.getProductList()
      const res = await currencyApi.currencyGet(`WareHouseApprovalDetailConfigController/selectByProductId?productId=${row.id}`)
      const routeData = await currencyApi.currencyGet(`ProductModelController/getRoute/${row.id}`)
      const totalList =  res?.data || []
      this.isUpdate = totalList.length > 0
      this.oldRoutineList = totalList.filter(item => item.type === 1 || !item.type)//获取常规数据
      this.oldMonitorList = totalList.filter(item => item.type === 2)//获取监控数据
      this.productIds = Array.from(new Set(this.oldMonitorList.map(item => item.monitorProductId).filter(Boolean)))
      this.oldSpecialList = totalList.filter(item => item.type === 3)//获取特殊数据
      this.routerIds = Array.from(new Set(this.oldSpecialList.map(item => item.uniqueCode).filter(Boolean)))
      this.selectI = 0
      this.activeName = '1'
      this.specialList = routeData.data
      const pList = (row.mainRoute.processes || row.mainRoute.processList)
      this.saveDataList = []
      this.handleParam(row.id,this.saveDataList, pList, this.oldRoutineList,{type:1})
      this.changeRoute(this.routerIds)
      this.changeMonitor(this.productIds)
      this.dialogVisible = true
    },
    //处理参数
    handleParam(productId,list,processList,oldList,params){
      if(oldList.length > 0){
        processList.forEach(element => {
          const data = oldList.find(item => item.processCode === (element.processCode || element.code))
          if(data){
            if(!element.measurementParamList)element.measurementParamList = []
            const mList = []
            element.measurementParamList.forEach(m => {
              const mData = data.configParma.find(item => item.parmaName === m.paramName)
              if(!mData){
                mList.push({
                  paramId:m.paramModelId,
                  parmaName:m.paramName,
                  parmaList:[{
                    aggregationMode:'3',
                    upperLimit:m.maxValue,
                    lowerLimit:m.minValue,
                    targetValue:m.target,
                    tolerance:m.tolerance,
                  }]
                })
              }else{
                mList.push(mData)
              }
            });
            data.configParma = mList
            list.push(data)
          }else{
            list.push({
              productId,
              processId:(element.processId || element.id),
              processName:element.processName || element.name,
              processCode:element.processCode || element.code,
              ...params,
              configParma:element.measurementParamList && element.measurementParamList.length > 0 ? element.measurementParamList.map(m => {
                return {
                  parmaName:m.paramName,
                  parmaList:[
                    {
                      aggregationMode:'3',
                      upperLimit:m.maxValue,
                      lowerLimit:m.minValue,
                      targetValue:m.target,
                      tolerance:m.tolerance,
                    }
                  ]
                }
              }) : []
            })
          }
        });
      }else{
        processList.forEach(item => {
        const meaList = item.measurementParamList || []
        list.push({
            productId,
            processId: (item.processId || item.id),
            processName: item.processName || item.name,
            processCode: item.processCode || item.code,
            ...params,
            configParma: meaList.map(m => {
              return {
                parmaName: m.paramName,
                paramId: m.paramModelId,
                parmaList: [{
                  aggregationMode: '3',
                  upperLimit: m.maxValue,
                  lowerLimit: m.minValue,
                  targetValue: m.target,
                  tolerance: m.tolerance,
                }]
              }
            })
          })
        })
      }
    },
    //新增审批项目
    addParmaList(list){
      list.push(
        {
          aggregationMode:'3',
          upperLimit:undefined,
          lowerLimit:undefined,
          targetValue:undefined,
          tolerance:undefined,
        }
      )
    },
    //删除审批项目
    deleteParmaList(list,i){
      list.splice(i, 1)
    },
    //保存
    confirm(){
      let saveList = this.ruleData(this.saveDataList)
      this.monitorSaveDataList.forEach(element => {
        saveList = saveList.concat(this.ruleData(element.itemList))
      });
      this.specialSaveDataList.forEach(element => {
        saveList = saveList.concat(this.ruleData(element.itemList))
      });
      currencyApi.currencyPost(`/WareHouseApprovalDetailConfigController/${this.isUpdate ? 'batchUpdate' : 'batchSave'}`,saveList).then(res => {
        this.dialogVisible = false
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.$emit('getList')
      })
    },
    //数据验证
    ruleData(list){
      list.forEach(element => {
        element.configParma.forEach(c => {
            c.parmaList = c.parmaList.filter(p => p.upperLimit || p.upperLimit === 0 || p.lowerLimit || p.lowerLimit === 0 || p.targetValue || p.targetValue === 0 || p.tolerance || p.tolerance === 0)
        });
      });
      return list
    },
    //监控数据选择后处理数据
    changeMonitor(val){
      this.selectI = undefined
      const list = this.productList.filter(p => val.includes(p.id))
      this.monitorSaveDataList = this.monitorSaveDataList.filter(p => val.includes(p.productId))
      list.forEach(item => {
        let itemList = []
        const data = this.monitorSaveDataList.find(p => p.productId === item.id)
        if(!data){
          const pList = (item.mainRoute.processes || item.mainRoute.processList)
          this.handleParam(this.mainRow.id,itemList, pList,this.oldMonitorList,{type:2,monitorProductId:item.id})
          this.monitorSaveDataList.push({
            productId:item.id,
            productName:item.productName,
            itemList
          })
        }
      })
    },
    //获取产品
    getProductList() {
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,{productStatus:2,classifyId:this.monitorId.toString()}).then(res => {
        // let map = {}
        if(!res.data)return
        this.productList = res.data
        // (res.data || []).forEach((item) => {
        //   if (!map[item.productCode]) map[item.productCode] = []
        //   map[item.productCode].push(item)
        // })
        // this.productList = Object.keys(map).map((key) => {
        //   map[key].sort((a, b) => Number(b.version) - Number(a.version))
        //   let item = map[key]?.[0] || {}
        //   return item
        // })
      })
    },
    changeRoute(val){
      this.selectI = undefined
      const list = this.specialList.filter(p => val.includes(`${p.route.id}_${p.processId}`))
      this.specialSaveDataList = this.specialSaveDataList.filter(p => val.includes(p.processId))
      list.forEach(item => {
        let itemList = []
        const data = this.specialSaveDataList.find(p => p.processId === `${item.route.id}_${item.processId}`)
        if(!data){
          const pList = item.route.processes
          const uniqueCode = `${item.route.id}_${item.processId}`
          this.handleParam(this.mainRow.id,itemList, pList,this.oldSpecialList,{type:3,routeId:item.route.id,uniqueCode})
          this.specialSaveDataList.push({
            processId:uniqueCode,
            processName:item.route.routeName,
            itemList
          })
        }
      })
    }
  },
}
</script>

<style scoped lang="less">
.station_box{
  max-height: 40vh;
  width: 100%;
  overflow: auto;
  float: left;
  .station_layout{
    padding: 6px;
    margin-bottom: 5px;
    border-radius: 5px;
    width: 98%;
    border: 1px solid #dcdfe6;
    border-radius: 5px;
    .station_name{
      font-size: 16px;
    }
  }
}
.station_select{
  background-color: #ddeafe;
}
.material_info{
  overflow: auto;
  .material_item{
    background-color: #f3f4f6;
    padding: 5px 10px 10px 10px;
    border-radius: 5px;
    margin-bottom: 10px;
    .material_title{
      font-weight: 500;
      font-size: 16px;
      padding: 8px 0 8px 0;
    }
  }
}.top_flex{
  flex-direction: column !important;
}
</style>
