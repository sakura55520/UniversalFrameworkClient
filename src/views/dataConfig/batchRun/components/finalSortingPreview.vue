<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    fullscreen>
    <div style="display: flex;align-items: center;">
      <el-checkbox-group v-model="checkList">
        <el-checkbox :label="$t('messages.FilerDefectiveProduct_i18')" value="1" />
        <el-checkbox :label="$t('messages.HiddenParams_i18')" value="2" />
      </el-checkbox-group>
      <div style="margin-left: 20px;">{{$t('messages.Show_i18')}} {{ filterTableList.length }} / {{ tableList.length }} {{ $t('messages.Wafer_i18') }}</div>
    </div>

    <el-table
        ref="tableRef"
        :data="filterTableList"
        auto-fit-column
        border
        stripe
        fit
        :height="`${tableHeight}px`"
        style="width: 100%;"
        highlight-current-row>
        <el-table-column type="index" width="60"/>
        <el-table-column prop="waferCode" :label="$t('messages.WaferID_i18')" min-width="140" />
        <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="140" />
        <el-table-column prop="carrierCode" :label="$t('messages.TargetFilmBasket_i18')" min-width="100" />
        <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="120px" />
        <el-table-column :label="title" v-for="(title,index) in processTitleList" :key="title" align="center">
          <el-table-column :label="param.paramName" align="center" v-for="(param,j) in getParamConfig(index)" :key="param.paramCode">
            <template #default="{row}">{{ getParamValue(row,index,j) }}</template>
          </el-table-column>
        </el-table-column>
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="visibleDialog = false">
          {{ $t('messages.common_confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
import UploadCsv from '@/components/File/UploadCsv'
import { getSelecteDatas } from '@/utils/select'
export default {
  name: "FinalSortingPreview",
  components:{
    StationComponent,
    UploadCsv
  },
  props:{
    visible: {
      type: Boolean
    },
    type:{
      type:String
    },
    title:{
      type:String
    },
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    },
    subLotList:{
      type:Array,
      default:()=>[]
    },
    tableHeight:{
      type:Number,
      default:0
    }
  },
  data() {
    return {
      tableList: [],
      sortLevelMap: [],
      checkList: []
    };
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    },
    processTitleList(){
      return this.tableList.length > 0 ? this.tableList[0].processList.map(item=>item.processName) : []
    },
    hiddenParams(){
      return this.checkList.includes('2')
    },
    filterTableList(){
      const defectiveBool = this.checkList.includes('1')
      if(defectiveBool){
        const defectiveList = this.tableList.filter(item => {
          const defectiveProcessList = item.processList.filter(process => {
            const list = process.paramList.filter(param => param.level && param.level !== 1 )
            return list.length > 0
          })
          return defectiveProcessList.length > 0
        })
        return defectiveList
      }else{
        return this.tableList
      }
    }
  },
  mounted(){
    getSelecteDatas('sortLevel', this.sortLevelMap)
    this.init()
  },
  methods: {
    getParamConfig(index){
      if(this.hiddenParams){
        return this.tableList[0].processList[index].paramList.filter(item => item.paramCode === 'level' || item.paramCode === 'ngCode') || []
      }
      return this.tableList[0].processList[index].paramList || []
    },
    getParamValue(row,index,j){
      const paramCode = row.processList[index].paramList[j].paramCode
      if(paramCode === 'level')return this.getText(row.processList[index].paramList[j].paramValue)
      return row.processList[index].paramList[j].paramValue
    },
    getText(val){
      const data = this.sortLevelMap.find(item => item.value == val)
      return data ? data.name : val
    },
    init(){
      const subList = this.lotInfo.subSelectList || this.subLotList
      let waferList = []
      subList.forEach(item => {
        if(item.wafers)waferList = waferList.concat(item.wafers)
      });
      const subLotCodes = subList.map(item => item.subLotCode)
      currencyApi.currencyGet('FinalSorterController/getFinalSorterRecord',{subLotCodes:subLotCodes.join(',')}).then(res=>{
        res.data.forEach(item => {
          const data = waferList.find(w => w.waferCode == item.waferCode)
          if(data){
            item.subLotCode = data.subLotCode
            item.carrierCode = data.carrierCode
            item.lotCode = data.lotCode
          }
        })
        this.tableList = res.data
      })
    }
  },
};
</script>
