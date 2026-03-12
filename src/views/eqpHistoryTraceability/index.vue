<template>
  <div class="admin_wrapper history-traceability">
    <el-form ref="formRef" :model="searchForm" :inline="true">
      <div class="search-header-style" style="display: flex; flex-wrap: wrap">
        <el-form-item :label="$t('messages.EquipmentCode_i18')">
          <el-cascader v-model="searchForm['equipmentId.EQ']" :filter-method="filterMethod" :options="equipmentTree" :props="{expandTrigger:'hover',checkStrictly:true,emitPath:false,label:'classifyName',value:'id',disabled:'disabled'}" :show-all-levels="false" clearable filterable></el-cascader>
        </el-form-item>
        <el-form-item :label="$t('messages.productInfo')">
          <el-select v-model="searchForm['productCodeV']" filterable clearable style="width: 400px;">
            <el-option :label="`${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`" :value="item.productCode + '/' + item.materialVersion" v-for="item in productList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Process_Route')">
          <el-select
            v-model="searchForm['routeCode.EQ']" style="width: 150px" clearable filterable>
            <el-option
              v-for="(item, index) in processList"
              :key="index"
              :label="item.code"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.TimeRange_i18')">
          <el-date-picker
            v-model="dateTime"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="searchRows">
            <el-icon><Search></Search></el-icon>
            {{ $t('messages.current_search') }}</el-button>
          <el-button @click="clearData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>
            {{ $t('messages.current_clear') }}</el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="data-main">
      <el-card class="left-card">
        <div slot="header" class="clearfix">
          <div style="float: left;">
            <div class="title-left">{{$t('messages.EquipmentStatusTimeline_i18')}}</div>
            <div class="title-info">{{activities.length > 0 ? `${activities[0].equipmentName || ''} - (${activities[0].equipmentCode || ''})` : ''}} | {{ dateTime && dateTime[0] }}</div>
          </div>
          <div class="title-right" style="float: right;">
            <div class="dto"></div>
            <div style="margin-left: 15px;">{{$t('messages.RealTimeDataLatestForefront_i18')}}</div>
          </div>
        </div>

        <el-collapse v-model="activeNames">
          <el-collapse-item :title="$t('messages.EquipmentStatusStatistics_i18')" name="1">
            <div class="status-main">
              <div class="status-card" :class="selectStatusI === i ? 'status-color' : ''" v-for="(item,i) in statisticsList" @click="filterData(item,i)">
                <div class="status-title">
                  <div class="dto" style="top:32%" :style="`background-color:${item.color}`"></div><div class="text">{{item.status}}</div><div v-if="selectStatusI === i" class="dto" style="top:32%;left: 60px; background-color: #4f7ff7;"></div>
                </div>
                <div class="status-row">
                  <div>{{$t('messages.Frequency_i18')}}</div>
                  <div>{{ item.count }}</div>
                </div>
                <div class="status-row">
                  <div>{{$t('messages.Duration_i18')}}</div>
                  <div>{{ getTimeText(item.duration) }}</div>
                </div>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
        <div class="timeline-main">
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in selectEqpStatus ? activities.filter(item => item.eqpStatus === selectEqpStatus) : activities"
              placement="top"
              :key="index"
              class="timeline-item"
              :class="selectI === index ? 'item-background' : ''" @click="getDetail(item,index)">
              <template #dot>
                <div class="dot-container">
                  <div class="text-main">
                    {{ item.status }}
                  </div>
                  <div class="dot-icon" :style="`background-color:` + item.color">
                    <svg-icon style="color:#fff" :icon-class="item.icon" />
                  </div>
                  <div class="time-period">{{item.timePeriod}}</div>
                  <div class="time">{{getTimeText(item.time)}}</div>
                </div>
                <View class="view" :class="selectI === index ? 'select-view' : ''"></View>
              </template>
              <div class="activity-content">
                {{ item.content }}
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
        <el-pagination
          :total="total"
          :current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          class="admin_pagination"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"/>
      </el-card>

      <el-card class="right-card">
        <template v-if="lotInfoList.length>0">
          <div slot="header" class="clearfix">
            <span class="title-left">{{$t('messages.TimePeriodDetails_i18')}}</span>
          </div>
          <div class="main-info">
            <div v-for="(lotInfo,i) in lotInfoList">
              <div class="status">
                <div class="status-main">
                  <div class="dto"></div>
                  <div class="status-text">{{ lotInfo.status }}</div>
                  <div class="eqp">{{ activities[0].equipmentCode }}</div>
                </div>
                <div class="time">
                  <div>{{ lotInfo.timePeriod }}</div>
                  <div>{{$t('messages.Duration_i18')}}: {{getTimeText(lotInfo.time)}}</div>
                </div>
              </div>
              <div class="title-left" style="font-size: 14px;margin: 10px 0;">{{$t('messages.ProcessingBatchInformation_i18')}}</div>
              <div class="form-lot-info">
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.batchNo')}}:</div><div class="lot-title-right">{{lotInfo.lotCode}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.BatchQuantity_i18')}}:</div><div class="lot-title-right">{{lotInfo.subLotCount}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.BatchNumberWafer_i18')}}:</div><div class="lot-title-right">{{lotInfo.waferCount}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.productNo')}}:</div><div class="lot-title-right">{{lotInfo.productCode}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.processPath_menu')}}:</div><div class="lot-title-right">{{lotInfo.routeCode}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.ProcessStationCurrent_i18')}}:</div><div class="lot-title-right">{{lotInfo.processName}}</div></div>
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.ProcessFormula_i18')}}:</div><div class="lot-title-right">{{lotInfo.recipeCode}}</div></div>
                <!-- <div class="lot-row"><div class="lot-title-left">备注:</div><div class="lot-title-right">{{lotInfo.reason}}</div></div> -->
                <div class="lot-row"><div class="lot-title-left">{{$t('messages.fillTask_operator')}}:</div><div class="lot-title-right">{{lotInfo.createUser}}</div></div>
              </div>
              <div class="change-info">
                <div class="info-title">
                  <div class="change-title-left">
                    <svg-icon icon-class="clock" />
                    <div class="info-status-text">{{$t('messages.StatusChangeRecord_i18')}}</div>
                  </div>
                  <div class="change-title-right" :style="lotInfo.extra.operationType === '过站自动切换' ? 'background-color: #dae9ff;' : ''">{{lotInfo.extra.operationType}}</div>
                </div>
                <div style="display: flex;align-items: center;gap: 10px;">
                  <div class="status-main">
                    <div class="dto" :style="'background-color:' + lotInfo.sourceColor"></div>
                    <div class="status-text">{{ lotInfo.sourceStatus }}</div>
                  </div>
                  <div style="margin-right: 5px;">→</div>
                  <div class="status-main">
                    <div class="dto" :style="'background-color:' + lotInfo.targetColor"></div>
                    <div class="status-text">{{ lotInfo.targetStatus }}</div>
                  </div>
                </div>
                <div class="form-lot-info">
                  <div class="lot-row"><div class="lot-title-left">{{$t('messages.ChangeTime_i18')}}:</div><div class="lot-title-right">{{lotInfo.gmtCreate}}</div></div>
                  <div class="lot-row"><div class="lot-title-left">{{$t('messages.StatusChangeRecord_i18')}}:</div><div class="lot-title-right">{{lotInfo.createUser}}</div></div>
                  <div class="lot-row"><div class="lot-title-left">{{$t('messages.StatusChangeRecord_i18')}}:</div><div class="lot-title-right">{{lotInfo.extra?.reason}}</div></div>
                </div>
              </div>
              <el-divider v-if="lotInfoList.length-1 !== i" style="margin: 15px 0 0 0;"></el-divider>
            </div>
          </div>
        </template>
      </el-card>
    </div>
  </div>
</template>
<script>
import * as ProcessPath from '@/api/craft/processPathV3'
 import * as currencyApi from '@/api/currencyApi'
 import {parseTime} from '@/utils'

export default {
  data() {
    return {
      searchForm:{},
      equipmentInfo:{},
      lotInfoList:[],
      dateTime: [],
      activeNames:1,
      selectI:undefined,
      selectStatusI:undefined,
      selectEqpStatus:undefined,
      equipmentTree:[],
      productList:[],
      processList:[],
      statisticsList:[],
      pageSize:50,
      currentPage:1,
      total:0,
      statusTextObj:{
        'System_Run':'生产',
        'System_Idle':'闲置',
        'System_Test':'实验借机',
        'System_Off':'关机',
        'System_Sickrun':'带病作业',
        'System_Down':'故障',
        'System_Maintenance':'保养',
        'System_Verify':'验机',
        'PE_TEST':'调试',
        'ee_wait':'保养/点检',
        'System_SpotCheck':'点检',
      },
      statusColorObj:{
        'System_Run':'#00c948',
        'System_Idle':'#6c7280',
        'System_Test':'#791bc9',
        'System_Off':'#d7d7d7',
        'System_Sickrun':'#dc7f32',
        'System_Down':'#c83d20',
        'System_Maintenance':'#68e0e1',
        'System_Verify':'#e89f43',
        'PE_TEST':'#9460a2',
        'ee_wait':'#252324',
        'System_SpotCheck':'#ccb332',
      },
      statusIconObj:{
        'System_Run':'play',
        'System_Idle':'clock',
        'System_Test':'sysTest',
        'System_Off':'pause',
        'System_Sickrun':'sickrun',
        'System_Down':'warning',
        'System_Maintenance':'wrench',
        'System_Verify':'verify',
        'PE_TEST':'peTest',
        'ee_wait':'wait',
        'System_SpotCheck':'',
      },
      activities:[]
    }
  },
  computed: {
    computedSearchForm() {
      const dateTime = this.dateTime || []
      const searchForm = JSON.parse(JSON.stringify(this.searchForm))
      const productCodeV = searchForm.productCodeV || ''
      delete searchForm.productCodeV
      const [productCode, materialVersion] = productCodeV.split('/')
      if(productCodeV){
        searchForm['productCode.EQ'] = productCode
        searchForm['materialVersion.EQ'] = materialVersion
      }
      return {
        ...searchForm,
        'gmtCreate.GE': dateTime[0],
        'gmtCreate.LE': dateTime[1],
        orderByRule: [{"fieldName": "gmtCreate", "orderBy": "DESC"}]
      }
    }
  },
  mounted() {
    this.initData()
    const now = new Date()
    const today830 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 30, 0)
    const yesterday830 = new Date(today830.getTime() - 24 * 60 * 60 * 1000)
    this.dateTime = [
      parseTime(yesterday830),
      parseTime(today830)]
  },
  methods: {
    initData(){
      currencyApi.currencyGet(`/core/base/factory/eqp`).then(res => {
        this.handleTree(res.data[0])
        this.equipmentTree = res.data
      })
      ProcessPath.getPathListByPage().then((res) => {
        this.processList = res.data
      })
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
        {productStatus:2}
      ).then(res => {
        this.productList = res.data
      })
    },
    handleTree(tree){
      const newchildren = tree.children.filter(item => item.children.length !== 0)
      tree.children = newchildren
      tree.children.forEach(element => {
        element.disabled = element.bizName !== 'eqp'
        element.id = element.id + ''
      });
      tree.children.forEach(element => {
        this.handleTree(element)
      });
    },
    filterData(item,i){
      if(i === this.selectStatusI){
        this.selectStatusI = undefined
        this.selectEqpStatus = undefined
        return
      }
      this.selectStatusI = i
      this.selectEqpStatus = item.eqpStatus
    },
    searchRows() {
      this.fetchData()
    },
    clearData() {
      this.searchForm = {}
      this.searchRows()
    },
    filterMethod(node, keyword){
      return node.label.toLowerCase().includes(keyword.toLowerCase());
    },
    fetchData() {
      if(!this.searchForm['equipmentId.EQ'])return this.$message.warning(this.$t('messages.PleaseSelectDeviceModule_i18'))
      currencyApi.currencyPost(`/core/base/equipmentLog/selectPage?page=${this.currentPage}&rows=${this.pageSize}`, this.computedSearchForm).then(res => {
        this.selectEqpStatus = undefined
        this.selectStatusI = undefined
        this.total = parseInt(res.total)
        this.activities = []
        res.data.forEach(element => {
          if(!element.extra)element.extra = {}
          const {intStationTime,outStationTime} = element.extra
          const time = (outStationTime || Date.now()) - intStationTime
          const minutes = Math.floor(time / (1000 * 60))
          this.activities.push({
            ...element,
            status:this.statusTextObj[element.eqpStatus],
            color:this.statusColorObj[element.eqpStatus],
            icon:this.statusIconObj[element.eqpStatus],
            timePeriod:`${parseTime(intStationTime)} - ${parseTime(outStationTime || Date.now())}`,
            time:element.processTime || element.processTime === 0 ? element.processTime : minutes,
            content: element.lotCode && element.eqpStatus === 'System_Run' ? `${this.$t('messages.ProcessBatch_i18')}: ${element.lotCode} ${this.$t('messages.NumberSubBatches_i18')}:${element.subLotCount} ${this.$t('messages.BatchNumberWafer_i18')}:${element.waferCount}` : ''          
          })
          const data = this.statisticsList.find(item => item.eqpStatus === element.eqpStatus)
          if(data){
            data.count += 1
            data.duration += (element.processTime || minutes)
          }else{
            this.statisticsList.push({
              eqpStatus:element.eqpStatus,
              status:this.statusTextObj[element.eqpStatus],
              color:this.statusColorObj[element.eqpStatus],
              count:1,
              duration:element.processTime || minutes
            })
          }
        })
      })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
    getTimeText(time){
      if(!time)return `0${this.$t('messages.Minute_i18')}`
      let hours = Math.floor(time / 60)
      let minutes = time % 60
      let data = ''
      if(hours > 0){
        data += hours + this.$t('messages.Hour_i18')
      }
      if(minutes > 0){
        data += minutes + this.$t('messages.Minute_i18')
      }
      return data
    },
    getDetail(item,i){
      this.selectI = i
      currencyApi.currencyPost('core/base/equipmentDetailLog/selectList',{'equipmentLogId.EQ': item.id}).then(res => {
        this.lotInfoList = []
        res.data.forEach(data => {
          this.lotInfoList.push({
            ...item,
            ...data,
            sourceColor:this.statusColorObj[data.extra?.sourceStatus],
            sourceStatus:this.statusTextObj[data.extra?.sourceStatus],
            targetColor:this.statusColorObj[data.extra?.targetStatus],
            targetStatus:this.statusTextObj[data.extra?.targetStatus],
            time:data.processTime,
            timePeriod:`${parseTime(data.extra?.intStationTime)} - ${parseTime(data.extra?.outStationTime)}`,
          })
        })
      })
    }
  },
}
</script>
<style lang="less" scoped>
.history-traceability{
  background-color: #fff;
  height: calc(100% - 15px);
  overflow: auto;
  .data-main{
    display: flex;
    flex-wrap: wrap;
    column-gap: 20px;
    margin-top: 20px;
    height: calc(100% - 100px);
    .left-card{
      height: 100%;
      .timeline-main{
        margin-top: 20px;
        height: calc(100% - 170px);
        overflow: auto;
      }
    }
    .timeline-item{
      width: 100%;
      padding: 5px 0;
      border-radius: 5px;
    }
    .item-background{
      background-color: #eef6ff;
    }
    .dot-container{
      position: relative;
      display: flex;
      .dot-icon{
        background-color: red;
        border-radius: 14px;
        width: 25px;
        text-align: center;
        position: absolute;
      }
      .text-main{
        font-weight: bold;
        font-size: 14px;
        margin-left: 35px;
      }
      .time-period{
        font-size: 12px;
        color: #999;
        margin-left: 15px;
        line-height: 30px;
      }
      .time{
        font-size: 12px;
        color: #999;
        margin-left: 15px;
        background-color: #dcdfe6;
        padding: 0 6px;
        border-radius: 5px;
        height: 25px;
        line-height: 26px;
        margin-top: 2px;
      }
    }
    .activity-content{
      margin-top: 30px;
    }
    .clearfix{
      padding-bottom: 15px;
      border-bottom: 1px solid #e8e8e8;
    }
    .dto{
      background-color: #00c948;
      border-radius: 50%;
      width: 8px;
      height: 8px;
      position: absolute;
      left: 0;
      top: 40%;
    }
    .right-card{
      height: 100%;
      .main-info{
        height: calc(100% - 55px);
        padding: 0 10px 0 0;
        overflow: auto;
      }
      .status{
        border-bottom: 1px solid #e8e8e8;
        padding: 10px 0;
      }
      .status-main{
        padding: 5px;
        position: relative;
        display: flex;
        .status-text{
          margin-left: 10px;
          font-weight: bold;
          font-size: 14px;
        }
        .eqp{
          font-size: 12px;
          line-height: 20px;
          margin-left: 10px;
          background-color: #dae9ff;
          padding: 0 5px;
          height: 20px;
          border-radius: 5px;
          margin-top: 2px;
        }
      }
      .time{
        font-size: 12px;
        font-weight: 400;
        color: #7d8590;
        line-height: 16px;
      }
      .form-lot-info{
        margin-top: 5px;
        font-size: 14px;
        line-height: 25px;
        .lot-row{
          display: flex;
          justify-content: space-between;
          .lot-title-left{
            color: #7b828d;
          }
          .lot-title-right{
            color: #1d2333;
            font-weight: 500;
          }
        }
      }
      .change-info{
        padding: 5px;
        background-color: #f9fafb;
        border-radius: 5px;
        .info-title{
          display: flex;
          align-items: center;
          justify-content: space-between;
          .change-title-left{
            width: 120px;
            display: flex;
            align-items: center;
            .info-status-text{
              margin-left: 5px;
            }
          }
          .change-title-right{
            font-size: 12px;
            color: #59bdac;
            margin-left: 15px;
            background-color: #defce6;
            padding: 0 6px;
            border-radius: 5px;
            height: 25px;
            line-height: 26px;
            margin-top: 2px;
          }
        }
      }
    }
    .title-left{
      font-weight: bold;
    }
    .title-info{
      font-size: 12px;
      color: #999;
    }
    .title-right{
      font-size: 12px;
      line-height: 40px;
      position: relative;
    }
    >div{
      flex: 1;
    }
    .view{
      width: 15px;
      margin-right: 10px;
    }
    .status-main{
      display: grid;
      gap: 10px;
      grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
      .status-color{
        background-color: #ddeafe !important;
        border-color: #9ac4fd !important;
      }
      .status-card{
        padding: 8px;
        border-radius: 5px;
        background-color: #f3f4f6;
        border: 2px solid #f3f4f6;
        .status-title{
          position: relative;
          min-height: 23px;
          .text{
            margin-left: 15px;
          }
        }
        .status-row{
          display: flex;
          justify-content: space-between;
        }
      }
    }
    .select-view{
      color: #3c6cf5;
    }
    ::v-deep(.el-collapse-item__title){
      font-weight: bold;
    }
    ::v-deep(.el-timeline-item__dot){
      justify-content: space-between;
      width: 100%;
    }
    ::v-deep(.el-timeline){
      padding-left: 10px;
    }
    ::v-deep(.el-card__body){
      height: 100%;
      overflow: auto;
    }
  }
}
</style>
