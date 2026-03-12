<!-- 入库审批 -->
<template>
  <el-dialog
    :title="title === 'audit' ? $t('messages.inboundApproval') : $t('messages.AuditReport_i18')"
    v-model="dialogVisible"
    width="1200px"
    append-to-body>
      <div>{{$t('messages.print_batchNo')}}:{{ formData.lotCode }} | {{$t('messages.productNo')}}{{ formData.productCode }}</div>

      <el-card v-if="title === 'auditDetail'" style="margin-top: 10px;">
        <template #header>
          <div class="card-header">
            <span>{{$t('messages.AuditInfo_i18')}}</span>
          </div>
        </template>
        <el-form inline>
          <el-form-item :label="$t('messages.print_batchNo')" >
            {{ formData.lotCode }}
          </el-form-item>
          <el-form-item :label="$t('messages.Auditor_i18')" >
            {{ formData.createUser }}
          </el-form-item>
          <el-form-item :label="$t('messages.AuditType_i18')" >
            {{ formData.auditType ? $t('messages.ManualReview_i18') : $t('messages.AutoAudit_i18') }}
          </el-form-item>
          <el-form-item :label="$t('messages.AuditTime_i18')" >
            {{ formData.gmtCreate }}
          </el-form-item>
          <el-form-item :label="$t('messages.AuditStatu_i18')" >
            {{ getAuditState(formData.auditState) }}
          </el-form-item>
          <!-- <el-form-item label="审核意见" >
            {{ typeMap[formData.auditState] }}
          </el-form-item> -->
        </el-form>
      </el-card>
      <el-collapse v-model="collapse" @change="handleChange">
        <el-collapse-item :title="$t('messages.OverviewBatchStatistics_i18')" name="1">
          <div class="chat-box">
            <div class="chat-left">
              <h3>{{$t('messages.BatchSummary_i18')}}</h3>
              <div class="data-card-box">
                <div class="data-card1" >
                  <div> {{$t('messages.TotalProductCount_i18')}} </div>
                  <div class="data-value"> {{ formData.productNum }}</div>
                </div>
                <div class="data-card1" >
                  <div> {{$t('messages.QualifiedRatePass_i18')}} </div>
                  <div class="data-value">{{ 100 - Number(formData.unqualifiedRate || 0) }}%</div>
                </div>
                <div class="data-card1" >
                  <div> {{$t('messages.QualifiedProduct_i18')}} </div>
                  <div class="data-value">{{ formData.productNum - formData.unqualifiedNum }}</div>
                </div>
                <div class="data-card1" >
                  <div> {{$t('messages.NumberOverSpecificationProduct_i18')}} </div>
                  <div class="data-value">{{ complianceStateNum }}</div>
                </div>
              </div>
            </div>
            <div class="chat-right">
              <h3>{{$t('messages.SiteComplianceRateStatistics_i18')}}</h3>
              <div class="echart" ref="chartRef"></div>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      <div>
        <!-- <el-input v-model="selectNo" style="width: 400px;margin: 10px 0;" placeholder="请输入包装条码号"></el-input> -->
        <el-input v-model="selectNo" style="width: 400px;margin: 10px 0;">
          <template #prepend>
            <el-select v-model="selectType" placeholder="Select" style="width: 115px">
              <el-option :label="$t('messages.SubBatchNo_i18')" value="1" />
              <el-option :label="$t('messages.PackagBarCodeNo_i18')" value="2" />
            </el-select>
          </template>
          <template #append>
            <el-button :icon="Search" />
          </template>
        </el-input>
        <el-checkbox style="margin-left: 40px;" v-model="checked">{{$t('messages.FilterNonConformanceItems_i18')}}</el-checkbox>
        <di style="margin-left: 40px;" v-if="checked">
          {{$t('messages.NonConformanceItems_i18')}}:{{ complianceStateNum }} {{$t('messages.NonconformingProducts_i18')}}: {{ complianceItemNum }}
        </di>
      </div>
      <el-table
        v-if="dialogVisible"
        style="width:100%"
        height="450px"
        row-key="id"
        ref="mainTable"
        :data="filterTableList"
        @selection-change="handleSelectionChange"
        border>
        <!-- <el-table-column type="selection" reserve-selection :selectable="getSelectable" v-if="title === 'audit'" width="55"/> -->
        <!-- <el-table-column type="selection" reserve-selection v-if="title === 'audit'" width="55"/> -->
        <el-table-column :label="$t('messages.approvalStatus')" prop="approvalState" min-width="80">
          <template #default="{row}">
            <span>{{ typeMap[row.approvalState] || $t('messages.ToBeApproved_i18') }}</span>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.PackagingBarCodeNo_i18')" prop="packingCode" min-width="150">
          <template #default="{row}">
            <el-button type="primary" link @click="getWaferList(row)">{{row.packingCode}}
              <el-icon style="margin-left: 5px;"><View/></el-icon>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.PackagingBarCodeNo_i18')" prop="subLotCode" min-width="100" v-if="title === 'auditDetail'">
          <template #default="{row}">
            <Barcode :content="row.packingCode"></Barcode>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotCode" min-width="150"/>
        <el-table-column :label="$t('messages.print_batchNo')" prop="value" min-width="100"/>
        <el-table-column :label="$t('messages.QuantityProducts_i18')" prop="productNum" min-width="100">
          <template #default="{row}">
            <Barcode :content="row.productNum" :buttonText="row.productNum" v-if="title === 'auditDetail'"></Barcode>
            <span v-else>{{row.productNum}}</span>
          </template>
        </el-table-column>
        <!-- <el-table-column :label="$t('messages.QuantityProducts_i18')" prop="productNum" min-width="80">
          <template #default="{row}">
            <Barcode :content="row.productNum"></Barcode>
          </template>
        </el-table-column> -->
        <el-table-column :label="$t('messages.specification')" min-width="80" v-if="title === 'auditDetail'">
          <template #default="{row}">
            <Barcode :content="mainRow.specification"></Barcode>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.ComplianceStatus_i18')" prop="complianceState" min-width="80" align="center">
          <template #default="{row}">
            <el-tag :type="row.complianceState ? 'success' : 'danger'">{{ row.complianceState ? $t('messages.Compliance_i18') : $t('messages.NonConformance_i18') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_notes')" prop="remark" min-width="150"/>
        <el-table-column width="60" fixed="right">
          <template v-slot="scope">
            <el-button class="table-textBtn" type="primary" link @click="()=>{detailVisible = true,detailList = scope.row.extra?.parmaConfig}">{{$t('messages.common_detail')}}</el-button>
          </template>
        </el-table-column>
    </el-table>

    <el-checkbox-group v-model="checkList">
      <el-checkbox :label="code" v-for="code in checkBoxList"></el-checkbox>
    </el-checkbox-group>

    <el-dialog
      :title="$t('messages.common_detail')"
      v-model="detailVisible"
      width="1000px"
      append-to-body>
      <el-card v-for="(process,i) in detailList" :key="'process' + i">
        <div class="card-main">
          <div class="dash-row dash-row-title"><div>{{ process.processName }}</div> </div>
          <div class="dash-row">
            <div v-for="(sub,s) in process.subLotConfigBoList" :key="'sub' + s" class="dash-column">
              <div>{{ sub.parmaName }}</div>
              <div class="column-data">
                <div class="value-column" v-for="(parma,p) in sub.parmaList" :key="'parma' + p">
                  <div>{{ parma.aggregationModeName }}</div>
                  <div :style="parma.bol ? '' : 'color:red'">{{ parma.value }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-card>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="detailVisible = false">{{$t('messages.common_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      :title="`${$t('messages.PackingBox_i18')} ${selectRow.packingCode} - Wafer ${$t('messages.common_detail')}`"
      v-model="waferVisible"
      width="1000px"
      append-to-body>
        <el-table
          style="width:100%"
          height="500px"
          row-key="id"
          :data="waferList"
          border>
          <el-table-column :label="$t('messages.WaferID_i18')" prop="waferCode" min-width="100"/>
          <el-table-column :label="$t('messages.PackagingBoxBarCode_i18')" prop="subLotCode" min-width="150">
            <template #default>
              {{ selectRow.packingCode }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="value" min-width="100">
            <template #default>
              {{ selectRow.subLotCode }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SlotNO_i18')" prop="slotNo" min-width="100"/>
          <el-table-column width="80" fixed="right">
            <template v-slot="scope">
              <el-button class="table-textBtn" type="primary" link @click="()=>{detailVisible = true,detailList = scope.row.extra.parmaConfig}">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="waferVisible = false">{{$t('messages.common_confirm')}}</el-button>
        </div>
      </template>
    </el-dialog>

    <template #footer>
      <div class="dialog-footer">
        <template v-if="title === 'audit' && formData.confirmState !== 1">
          <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
          <el-button type="danger" :disabled="selectList.length === 0" @click="confirm(2,'拒绝')">{{$t('messages.reject')}}</el-button>
          <el-button type="primary" :disabled="getState2()" @click="confirm(1,'通过')">{{$t('messages.Adopt_i18')}}</el-button>
          <el-button type="primary" :disabled="getState3()" @click="confirm(3,'特殊接收')">{{$t('messages.SpecialReceiving_i18')}}</el-button>
          <el-button type="primary" :disabled="getState4()" @click="confirm(4)">{{$t('messages.ConfirmComplete_i18')}}</el-button>
        </template>
        <template v-else>
          <el-button type="primary" @click="dialogVisible = false">{{$t('messages.common_confirm')}}</el-button>
        </template>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
import Barcode from '@/components/Barcode/index'
import * as echarts from 'echarts'
import { Search } from '@element-plus/icons-vue'
export default {
  components:{
    Barcode
  },
  data() {
    return {
      collapse:undefined,
      dialogVisible:false,
      detailVisible:false,
      waferVisible:false,
      checked:false,
      waferList:[],
      detailList:[],
      selectType:'1',
      formData:{},
      mainRow:{},
      selectNo:undefined,
      tableList:[],
      selectRow:{},
      aggregationModeList:[],
      selectList:[],
      checkList:[],
      auditStateList:[]
    }
  },
  computed:{
    typeMap(){
      const obj = {}
      this.auditStateList.forEach(element => {
        obj[element.value] = element.name
      });
      return obj
    },
    checkBoxList(){
      const list = this.tableList.filter(item => !item.approvalState)
      const packingCodeList = list.map(item => item.packingCode) || []
      const mapCode = Array.from(new Set(packingCodeList.filter(Boolean)))
      return mapCode
    },
    complianceStateNum() {
      const list = this.tableList.filter(item => !item.complianceState);
      return list.length > 0 ? list.reduce((total, item) => total + item.productNum, 0) : 0
    },
    complianceItemNum(){
      let num = 0
      this.tableList.forEach(element => {
        if(element.extra && element.extra.parmaConfig){
          element.extra.parmaConfig.forEach(parma => {
            num += parma.fNum
          });
        }
      });
      return num
    },
    filterTableList(){
      let list = this.tableList
      if(this.checked){
        //过滤不合规项
        list = this.tableList.filter(item => item.complianceState)
      }
      if(this.selectNo){
        //过滤包装条码号
        list = list.filter(item => (this.selectType == 1 ? item.subLotCode : item.packingCode).includes(this.selectNo))
      }
      return list
    }
  },
  watch:{
    checkList(val){
      this.selectList = []
      this.tableList.forEach(item => {
        if(item.packingCode && val.includes(item.packingCode) && !item.approvalState){
          this.selectList.push(item)
        }
      })
    }
  },
  methods: {
    async init(row = {},title='audit'){
      this.title = title
      this.collapse = undefined
      this.selectType = '1'
      this.selectNo = undefined
      this.selectList = []
      this.mainRow = row
      await getSelecteDatas('aggregationMode',this.aggregationModeList)
      await getSelecteDatas('auditState',this.auditStateList)
      let key = `warehouseApproval${title !== 'audit' ? 'Record' : ''}Id.EQ`
      currencyApi.currencyPost(`${title === 'audit' ? 'WareHouseApprovalSubLotController' : 'WareHouseApprovalSubLotRecordController'}/selectList`,{[key]:row.id}).then(res => {
        this.tableList = this.handelData(res.data)
      })

      this.formData = JSON.parse(JSON.stringify(row))
      this.dialogVisible = true
    },
    handelData(list){
      list.forEach(element => {
        element.lotCode = this.formData.lotCode
        element.complianceState = 1
        if(element.extra && element.extra.parmaConfig){
          element.extra.parmaConfig.forEach(pElement => {
            pElement.fNum = 0
            pElement.num = 0
            pElement.subLotConfigBoList.forEach(parma => {
              pElement.num += parma.parmaList.length
              parma.parmaList.forEach(pitem => {
                this.getState(pitem,element,pElement)
              })
            });
          });
        }
      });
      return list
    },
    //获取所有状态
    getAuditState(auditState){
      if(auditState){
        const list = auditState.split(',')
        const sList = list.map(item => this.typeMap[item])
        return sList.filter(Boolean).join(',')
      }
      return ''
    },
    //获取合规状态
    getState(parma,element,pElement){
      const {aggregationMode,avgValue,lowerLimit,maxValue,medianValue,minValue,standardDeviation,targetValue,tolerance,upperLimit} = parma
      const data = this.aggregationModeList.find(item => item.value == aggregationMode)
      parma.aggregationModeName = data ? data.name : aggregationMode
      let value 
      let bol
      if(aggregationMode == 1){
        //最小值
        value = minValue
      }else if(aggregationMode == 2){
        value = maxValue
      }else if(aggregationMode == 3){
        value = avgValue
      }else if(aggregationMode == 4){
        value = standardDeviation
      }else if(aggregationMode == 5){
        value = medianValue
      }
      let bol1,bol2
      if(!lowerLimit && lowerLimit !== 0){
        bol1 = true
      }else{
        bol1 = value >= lowerLimit
      }
      if(!upperLimit && upperLimit !== 0){
        bol2 = true
      }else{
        bol2 = value <= upperLimit
      }
      bol = bol1 && bol2
      //获取不合规数量,用于echart
      if(!bol)pElement.fNum += 1
      //合并title
      parma.aggregationModeName += `[${lowerLimit} - ${upperLimit}]`
      //获取合规状态用于显示数值颜色
      parma.bol = bol
      //获取合规状态
      if(element.complianceState)element.complianceState = (bol ? 1 : 0)
      parma.value = value
    },
    //判断是否能勾选
    getSelectable(row){
      return !row.approvalState
    },
    //判断确认完成是否禁用
    getState4(){
      const list = this.tableList.filter(item => item.approvalState)
      return list.length !== this.tableList.length
    },
    //通过是否禁用
    getState2(){
      const list = this.selectList.filter(item => item.complianceState)
      return list.length !== this.selectList.length || this.selectList.length === 0
    },
    //判断特殊接收是否禁用
    getState3(){
      const list = this.selectList.filter(item => !item.complianceState)
      return list.length === 0
    },
    confirm(state,str){
      if(this.selectList.length === 0 && state !== 4)return this.$message.warning(this.$t('messages.WarehousApprovalRule_i18'))
      let list
      if(state !== 4){
        const pattern = state === 1 ? null : /\S+/
        list = JSON.parse(JSON.stringify(this.selectList))
        this.$prompt(this.$t('messages.CommentsApproval_i18'), `【${str}】${this.$t('messages.WarehousApprovalRule1_i18')}`, {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          inputPattern: pattern,
          inputErrorMessage: this.$t('messages.WarehousApprovalRule2_i18')
        }).then(({ value }) => {
          list.forEach(item => {
            item.approvalState = state
            item.remark = value
          })
          currencyApi.currencyPost('WareHouseApprovalController/audit',list).then(res => {
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            let key = `warehouseApproval${this.title !== 'audit' ? 'Record' : ''}Id.EQ`
            currencyApi.currencyPost(`${this.title === 'audit' ? 'WareHouseApprovalSubLotController' : 'WareHouseApprovalSubLotRecordController'}/selectList`,{[key]:this.mainRow.id}).then(res => {
              this.tableList = this.handelData(res.data)
              this.selectList = []
              this.$refs.mainTable.clearSelection()
            })
          })
        }).catch();
      }else{
        currencyApi.currencyPost(`WareHouseApprovalController/confirm?lotCode=${this.formData.lotCode}`).then(res => {
          this.dialogVisible = false
          this.$message.success(this.$t('messages.sys_$message_success_save'))
          this.$emit('getList')
        })
      }
    },
    //获取wafer列表
    getWaferList(row){
      this.selectRow = row
      let key = this.title === 'audit' ? `warehouseApprovalSubLotId.EQ` : 'warehouseApprovalSubLotRecordId.EQ'
      currencyApi.currencyPost(`${this.title === 'audit' ? 'WareHouseApprovalWaferController' : 'WareHouseApprovalWaferRecordController'}/selectList`,{[key]:row.id}).then(res => {
        this.waferVisible = true
        this.waferList = this.handelData(res.data)
      })
    },
    //勾选审批数据
    handleSelectionChange(val){
      this.selectList = val
    },
    //展开整理echart数据
    handleChange(name){
      this.$nextTick(() => {
        if(this.collapse == 1){
        //展开获取图表数据
        if(this.tableList.length === 0)return
        const chart = echarts.init(this.$refs.chartRef)
        const result = {};
        const setList = []
        this.tableList.forEach(element => {
          element.extra.parmaConfig.forEach(parma => {
            const { processName, fNum, num } = parma;
            setList.push(processName)
            if (!result[processName]) {
              result[processName] = { totalFNum: 0, totalNum: 0 };
            }
            // 累加值
            result[processName].totalFNum += fNum;
            result[processName].totalNum += num;
          });
        });
        const xData = Array.from(new Set(setList))
        const yData = []
        const yData1 = []
        xData.forEach(key => {
          const {totalFNum,totalNum} = result[key]
          yData.push(totalNum - totalFNum)
          yData1.push(((totalNum-totalFNum)/totalNum * 100).toFixed(2))
        });
        const option = {
          grid: {
            top: 50,
            left: 55,
            bottom: 80,
            right: 55
          },
          legend:{
            bottom: 0,
            textStyle:{
              fontSize:16,
              fontWeight:400
            },
            data: [
              { name: this.$t('messages.NumberQualifiedMeasurements_i18'), textStyle: { color: '#8b82d9' } },
              { name: this.$t('messages.QualifiedRatePass_i18'), textStyle: { color: '#f88128' } },
            ]
          },
          xAxis: {
            type: 'category',
            axisTick: {
              show: false
            },
            axisLabel: {
              inside: false,
              interval:0,  
              rotate:20 ,
              margin:15,
              textStyle: {
                color: '#b3b3b3',
                fontWeight: 'normal',
                fontSize: 14
              }
            },
            axisLine:{
              lineStyle:{
                show:true,
                color:'#b3b3b3'
              },
            },
            data: xData
          },
          yAxis: [{
            type: 'value',
            name:this.$t('messages.NumberQualifiedMeasurements_i18'),
            nameLocation:'center',
            nameGap:30,
            nameTextStyle: {
              color: '#b3b3b3',
              fontWeight: 'normal',
              fontSize: 16
            },
            axisTick: {
              show: false
            },
            axisLabel: {
              inside: false,
              textStyle: {
                color: '#b3b3b3',
                fontWeight: 'normal',
                fontSize: 16
              },
              formatter: '{value}'
            },
            axisLine: {
              show: false
            },
            splitLine: {
              show:true,
              lineStyle:{
                color:'rgba(94, 177, 255, 0.20)'
              }
            }
          },
          {
            type: 'value',
            name:`${this.$t('messages.QualifiedRatePass_i18')}(%)`,
            nameLocation:'center',
            nameGap:0,
            axisTick: {
              show: false
            },
            nameTextStyle: {
              color: '#b3b3b3',
              fontWeight: 'normal',
              fontSize: 16
            },
            axisLabel: {
              inside: false,
              textStyle: {
                color: '#b3b3b3',
                fontWeight: 'normal',
                fontSize: 16
              },
              formatter: '{value}%'
            },
            axisLine: {
              show: false
            },
            splitLine: {
              show:true,
              lineStyle:{
                color:'#cfcfcf'
              }
            }
          }
        ],
          series: [
            {
              data: yData,
              type: 'bar',
              name:this.$t('messages.NumberQualifiedMeasurements_i18'),
              barWidth: 20,
              itemStyle: {
                normal: {
                  color: '#8b82d9'
                }
              },
              label: {
                show: true,
                position: 'top',
                color: '#8b82d9',
                fontSize: 16,
                formatter: (name) => {
                  return `${name.value}`
                },
              }
            },
            {
              data: yData1,
              type: 'line',
              name:this.$t('messages.QualifiedRatePass_i18'),
              barWidth: 20,
              itemStyle: {
                normal: {
                  color: '#f88128'
                }
              },
              label: {
                show: true,
                position: 'top',
                color: '#f88128',
                fontSize: 16,
                formatter: (name) => {
                  return `${name.value}%`
                },
              }
            }
          ]
        }
        chart.clear()
        chart.setOption(option, true)
      }
      })
    }
  },
}
</script>

<style scoped lang="less">
.chat-box{
  width: 100%;
  height: 370px;
  display: flex;
  justify-content: space-between;
  column-gap: 20px;
  .chat-left{
    background-color: #ddeafe;
    border-radius: 5px;
    .data-card-box{
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      width: 100%;
      .data-card1{
        flex: 0 0 calc(50% - 5px); /* 因为总间隙10px，每个项目减去5px，这样两个项目加上一个间隙正好100% */
        padding: 10px;
        box-sizing: border-box;
        background-color: #fff;
        border-radius: 5px;
        line-height: 35px;
        .data-value{
          font-size: 30px;
          font-weight: bold;
        }
      }
    }
  }
  .chat-right,
  .chat-left{
    width: 50%;
    padding: 10px;
  }
  .chat-right{
    background-color: #f3f4f6;
    .echart{
      height: calc(100% - 27px);
      width: 100%;
    }
  }
}

.dash-row-title{
  width: 100%;
  height: 40px;
  background: rgba(94,177,255,0.1);
  opacity: 1;
  font-size: 18px;
  line-height: 40px;
  font-family: PingFang SC-Semibold, PingFang SC;
  font-weight: 500;
  color: #00E4FF;
  letter-spacing: 2px;
  >div{
    width: 100%;
  }
}

.card-main {
  width: 100%;
  overflow-x: auto; /* 添加横向滚动 */
  overflow-y: hidden;
}

.dash-row {
  width: max-content; /* 关键：让宽度由内容决定 */
  min-width: 100%; /* 最小宽度为100% */
  display: flex;
  font-size: 18px;
  flex-wrap: nowrap; /* 防止换行 */
}

.dash-row > div {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  flex: 1 1 auto; /* 禁止弹性伸缩 */
  text-align: center;
  border: 1px solid rgba(94,177,255,0.3);
  
  &:nth-child(1) {
    border-left: 1px solid rgba(94,177,255,0.3);
  }
}

.dash-column {
  /* float: left; 移除浮动 */
  display: flex;
  flex-direction: column;
  min-width: 100px; /* 设置最小列宽 */
  
  .column-data {
    display: flex;
    font-size: 12px;
    border-top: 1px solid rgba(94,177,255,0.3);
    flex: 1;
    overflow: visible; /* 确保内容可见 */
  }
}

.value-column {
  width: 100%;
  height: 50px;
  min-width: 70px; /* 最小宽度 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center; /* 垂直居中 */
  line-height: 25px;
  border-left: 1px solid rgba(94,177,255,0.3);
  
  &:nth-child(1) {
    border-left: 0;
  }
  
  > div {
    width: 100%;
    text-align: center;
    
    &:nth-child(1) {
      border-bottom: 1px solid rgba(94,177,255,0.3);
    }
  }
}

/* 添加滚动条样式（可选） */
.card-main::-webkit-scrollbar {
  height: 8px;
}
.card-main::-webkit-scrollbar-thumb {
  background: rgba(94,177,255,0.3);
  border-radius: 4px;
}
</style>
