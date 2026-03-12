<!--出库单弹窗-->
<template>
  <div class="packagingOutputCreate">
    <el-form ref="dataForm" :model="temp" label-width="80px" inline style="padding: 10px 0;">
      <el-form-item :label="$t('messages.outputBillNo')" prop="billNo">
        <div style="width: 80px;color: black;">
          {{ $t('messages.autoGenerate') }}
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.outputType')" prop="type" dict-code="warehouseOutputType">
        <div style="width: 80px;color: black;">{{ temp.type }}</div>
      </el-form-item>
      <el-form-item :label="$t('messages.autoAudit')" prop="autoAudit">
        <el-switch v-model="temp.autoAudit" disabled/>
        <div style="color: black;">
          {{ temp.autoAudit ? $t('messages.yes') : $t('messages.no') }}
        </div>
      </el-form-item>
      <el-form-item :label="$t('messages.destination')" prop="destination" dict-code="outputDestination">
        <div style="width: 80px;color: black;">{{ temp.destination }}</div>
      </el-form-item>
      <br></br>
      <el-form-item :label="$t('messages.current_notes')" prop="remark">
        <el-input v-trim v-model="temp.remark" :rows="3" type="textarea" style="width: 510px;"/>
      </el-form-item>
    </el-form>

    <el-form :inline="true" :model="headerData" @keyup.native.enter="searchList">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.current_productCode')">
          <el-input v-trim v-model="headerData.search_LIKE_materialModelCode" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_productName')">
          <el-input v-trim v-model="headerData.search_LIKE_materialModelName" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_orderCode')">
          <el-input v-trim v-model="headerData.search_LIKE_workOrderNo" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialCategory')">
          <el-input v-trim v-model="headerData.search_LIKE_materialCategoryName" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialBarcodeUniqueCode_I18')">
          <el-input v-trim v-model="headerData.search_LIKE_uniqueCode" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.PackagingBoxNo_i18')">
          <el-input v-trim v-model="headerData.search_LIKE_batchNo" style="width: 180px;" clearable/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchList">{{$t('messages.current_search')}}</el-button>
          <el-button @click="resetData">{{$t('messages.current_clear')}}</el-button>
        </el-form-item>
      </div>
    </el-form>
    <el-table
      :data="tableList"
      border
      stripe
      fit
      highlight-current-row
      row-key="id"
      ref="xtable"
      class="admin_table"
      table-layout="auto"
      @selection-change="handleSelectionChange"
      height="450"
      size="small">
      <el-table-column key="selection" type="selection" width="45" reserve-selection fixed="left" align="center"/>
      <el-table-column type="index" width="50" fixed="left"/>
      <el-table-column prop="materialModelCode" :label="$t('messages.current_productCode')" min-width="100" fixed="left"/>
      <el-table-column prop="extra.lotCode" :label="$t('messages.ProductBatchNo_i18')" min-width="100"/>
      <el-table-column prop="batchNo" :label="$t('messages.PackagingBoxNo_i18')" min-width="120"/>
      <el-table-column prop="requireCount" :label="$t('messages.outputCount')" width="140">
        <template #default="{ row }">
          <el-input-number style="width: 120px;" v-model="row.requireCount" :controls="false" :min="0" :max="row.maxqQuantity"></el-input-number>
        </template>
      </el-table-column>
      <el-table-column prop="materialModelName" :label="$t('messages.current_productName')" min-width="200"/>
      <el-table-column :label="$t('messages.approvalStatus')" min-width="120">
        <template #default="{row}">
          <span>{{ typeMap[row.extra?.approvalState]}}</span>
        </template>
      </el-table-column>
      <el-table-column prop="extra.workOrderNo" :label="$t('messages.current_orderCode')" min-width="120"/>
      <el-table-column prop="materialCategoryName" :label="$t('messages.materialCategory')" min-width="80"/>
      <el-table-column prop="uniqueCode" :label="$t('messages.MaterialBarcodeUniqueCode_I18')" min-width="200"/>
      <el-table-column prop="supplier" :label="$t('messages.supplier')" min-width="100"/>
      <el-table-column prop="specification" :label="$t('messages.specification')" min-width="100"/>
      <el-table-column prop="materialTh" :label="$t('messages.materialTh')" min-width="100"/>
      <el-table-column prop="unitName" :label="$t('messages.unit')" min-width="70" fixed="right"/>
      <el-table-column prop="warehouseName" :label="$t('messages.storageLocation')" min-width="100" fixed="right"/>
    </el-table>

    <Pagination :pageData="pageData" :changePageData="changePageData" />

    <!--  显示提示  -->
    <el-alert v-show="errorTips" :title="errorTips" :closable="false" type="error" style="margin-top: 12px;"/>
    <div class="dialog-footer">
      <el-button type="primary" @click="handleConfirm">{{$t('messages.current_confirm')}}</el-button>
    </div>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/warehouseOutput'
import {listByPage} from '@/api/lineSideWare/inventoryQuery'
import { getSelecteDatas } from '@/utils/select'
import Pagination from '@/components/Pagination/index'
import * as currencyApi from '@/api/currencyApi'
const defaultForm = {
  billNo: null, // 出库单
  type: '包装出库', // 出库类型
  destination: '成品库', // 去向
  outputDept: null, // NC部门
  autoAudit: true, // 自动审核
  outputBillDetails: [], // 出库明细
  remark: null, // 备注
}

export default {
  name: 'OutputDialogCreate',
  components: {Pagination},
  data() {
    return {
      temp: Object.assign({}, JSON.parse(JSON.stringify(defaultForm))),
      errorTips: '',
      warehouseStorageLocationList: [], // 库存库位
      search_IN_warehouseId: null, // 选择库存时的查询条件-仓库id
      pageData: {
        page: 1,
        size: 10,
        total: 0
      },
      disabledDate(time) {
        return time.getTime() > Date.now();
      },
      tableList: [],
      auditStateList: [],
      selectList: [],
      headerData:{}
    }
  },
  computed: { 
    typeMap(){
      const obj = {}
      this.auditStateList.forEach(element => {
        obj[element.value] = element.name
      });
      return obj
    },
  },
  mounted(){
    this.init()
  },
  methods: {
    async init() {
      this.materialDialogVisible = true
      this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)))
      getSelecteDatas('auditState',this.auditStateList)
      await getSelecteDatas('warehouseStorageLocation', this.warehouseStorageLocationList)
      this.temp = Object.assign({}, JSON.parse(JSON.stringify(defaultForm)))
      const list = this.warehouseStorageLocationList.filter(item => item.name === '包装调拨' || item.name === '不良品库')
      if(list.length > 0){
        const nameList = list.map(item => item.value)
        await currencyApi.currencyGet('warehouse/model/findByNames',{names:nameList.join(',')}).then(res => {
          this.search_IN_warehouseId = res.data.map(item => item.id).join(',')
        })
      }
      this.errorTips = ''
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    //获取所有物料信息
    getTableLlist(){
      const fetchData = {
        search_IN_warehouseId:this.search_IN_warehouseId,
        ...this.headerData,
        rows: this.pageData.size,
        page: this.pageData.page,
      } 
      listByPage(fetchData).then(res => { 
        this.tableList = res.data.rows
        this.tableList.forEach(item => {
          const data = this.temp.outputBillDetails.find(o => o.id === item.id)
          item.requireCount = data ? data.requireCount : item.quantity
          item.maxqQuantity = item.quantity
        })
        this.pageData.total = res.data.total
      })
    },
    //查询
    searchList() {
      this.pageData.page = 1
      this.getTableLlist()
    },
    //分页组件
    changePageData(key, value) {
      this.pageData[key] = value
      this.getTableLlist()
    },
    //清空查询条件
    resetData(){
      this.headerData = {}
      this.searchList()
    },
    //多选
    handleSelectionChange(val) {
      this.temp.outputBillDetails = val
    },
    fnValid() {
      this.errorTips = ''
      const details = this.temp.outputBillDetails
      if (!Array.isArray(details) || !details.length) {
        this.errorTips = '至少选择一条出库物料信息!'
        return false
      }
      for (let i = 0; i < details.length; i++) {
        const { requireCount,batchNo } = details[i]
        if (requireCount <= 0) {
          this.errorTips = `批次号:${batchNo}的 [出库数量] 必须 > 0 !`
          return false
        }
      }
      return true
    },
    handleConfirm() {
      if(!this.fnValid())return
      this.$confirm(this.$t('messages.SaveTip_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning'
      }).then(() => {
        this.$refs['dataForm'].validate((valid) => {
          if (valid) {
            const options = this.transform()
            Api.createData(options).then(res => {
              this.$message({ type: 'success', message: this.$t('messages.sys_$message_success_save') })
              this.resetData()
              this.$refs.xtable.clearSelection()
              this.temp.remark = ''
            })
          }
        })
      }).catch(() => {})
    },
    transform() {
      const options = { ...this.temp }
      options.outputBillDetails.forEach(row => {
        row.id = undefined
        row.type = options.type // 出库类型
        row.destination = options.destination // 去向
      })
      return options
    },
  }
}
</script>
<style lang="less" scoped>
  .packagingOutputCreate{
    background-color: #fff;
    height: 100%;
    .dialog-footer{
      float: right;
      margin: 10px 0;
    }
  }
</style>
