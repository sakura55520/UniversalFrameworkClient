<!-- 批次完结记录 -->
<template>
  <div class="admin_wrapper" style="height: 100%;">
    <el-form :inline="true" :model="searchForm" style="width:100%" @keyup.enter.native="fetchData">
      <div class="search-header-style" style="display: flex;flex-wrap: wrap;">
        <el-form-item :label="$t('messages.BlockID_i18')">
          <el-input v-model="searchForm['blockId']"/>
        </el-form-item>
        <el-form-item :label="$t('messages.LotCode_i18')">
          <el-input v-model="searchForm['lotCode']"/>
        </el-form-item>
        <el-form-item :label="$t('messages.productInfo')" prop="productCode">
          <el-select v-model="searchForm.productCodeV" filterable clearable style="width: 350px;" :loading="loading">
            <el-option :label="`${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`" :value="item.productCode + '/' + item.materialVersion" v-for="item in productList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_sort')">
          <el-select style="width: 184px;" v-model="searchForm['orderRule']" clearable>
            <el-option v-for="item in lotOrderParamMap" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ReasonCompletion_i18')">
          <el-select style="width: 184px;" v-model="searchForm['completeRemark']" clearable>
            <el-option v-for="item in completeRemarkStatusMap" :key="item.id" :label="item.name" :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="form-seach-button">
          <el-button type="primary" @click="fetchData">
            <el-icon>
              <Search></Search>
            </el-icon>
            {{$t('messages.current_search')}}
          </el-button>
          <el-button @click="resetData">
            <el-icon>
              <RefreshLeft></RefreshLeft>
            </el-icon>
            {{$t('messages.current_clear')}}
          </el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div style="width: calc(100% - 140px);">
        <el-table
          :data="tableData"
          border
          stripe
          fit
          table-layout="auto"
          :height="(tableHeight / 2) +'px'"
          highlight-current-row
          @current-change="currentChange"
          class="admin_table">
          <el-table-column type="index" width="50"/>
          <el-table-column prop="routerxLot$currentLotCode" :label="$t('messages.LotCode_i18')" min-width="200px"/>
          <el-table-column prop="routerxProcessConfig$code" :label="$t('messages.SiteCode_i18')" min-width="120px"/>
          <el-table-column prop="routerxProcessConfig$name" :label="$t('messages.current_site')" min-width="150px"/>
          <el-table-column prop="equipmentCode" :label="$t('messages.EquipmentCode_i18')" min-width="100px"/>
          <el-table-column prop="productName" :label="$t('messages.current_productName')" min-width="150px"/>
          <el-table-column prop="productCode" :label="$t('messages.productNo')" min-width="100px"/>
          <el-table-column prop="productVersion":label="$t('messages.productVersion_i18')" min-width="90px"/>
          <el-table-column prop="routerxLot$processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
            <template #default="{row}">
              {{
                { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[row.routerxLot$processStatus]
              }}
            </template>
          </el-table-column>
          <el-table-column prop="routerxLot$blockId" :label="$t('messages.BlockID_i18')" min-width="180px"/>
          <el-table-column prop="routerxLot$cnt" :label="$t('messages.TotalNumberFilms_i18')" min-width="80px"/>
          <el-table-column prop="routerxLot$okCnt" :label="$t('messages.QualifiedQuantity_i18')" min-width="80px"/>
          <el-table-column prop="routerxLot$ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="100px"/>
          <el-table-column prop="routerxLot$status" :label="$t('messages.BatchStatus_i18')" min-width="100px">
            <template #default="{row}">
              {{ {0: $t('messages.WaitingEnterStation_i18'), 50: $t('messages.Processing_i18'), 70: $t('messages.Processing_i18'), 100: $t('messages.ProcessingCompleted_i18'), '-50': $t('messages.Void_i18')}[row.routerxLot$status] }}
            </template>
          </el-table-column>
          <el-table-column prop="routerxProcessConfig$recipeCode" :label="$t('messages.FormulaCode_i18')" min-width="100px"/>
          <el-table-column prop="completeRemark" :label="$t('messages.ReasonCompletion_i18')" min-width="150px"/>
          <el-table-column prop="routerxLot$gmtCreate" :label="$t('messages.OpeningTimeBatch_i18')" min-width="150px"/>
          <el-table-column prop="routerxLot$updateTime" :label="$t('messages.UpdateTime_i18')" width="150px"/>
          <el-table-column prop="systemVersion" :label="$t('messages.SystemVersion_i18')" min-width="100px"/>
          <el-table-column prop="routerxRouterConfig$name" :label="$t('messages.routerType_i18')" min-width="120px"/>
        </el-table>

        <div style="display: flex;justify-content: space-between;margin-bottom: 10px;">
          <el-pagination
            style="margin-top: 10px;"
            v-model:current-page="page"
            v-model:page-size="rows"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
          <el-button style="margin-top: 5px;font-size: medium;" link><span style="font-weight: bold;">{{$t('messages.SubbatchInformation_i18')}}</span>
          </el-button>
        </div>

        <el-table
          :data="tableDatialData"
          border
          stripe
          fit
          row-key="id"
          :height="(tableHeight / 2) +'px'"
          @selection-change="handleSelectionChange"
          class="admin_table sublot">
          <el-table-column type="index" width="50"/>
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="150px"/>
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="150px"/>
          <el-table-column prop="carrierCode" :label="$t('messages.VehicleCoding_i18')" min-width="100px"/>
          <el-table-column prop="cnt" :label="$t('messages.numberPieces_i18')" min-width="80px"/>
          <el-table-column prop="ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="100px"/>
          <el-table-column prop="processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
            <template #default="{row}">
              {{
                { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[row.processStatus]
              }}
            </template>
          </el-table-column>
          <el-table-column prop="stationName" :label="$t('messages.CurrentSite_i18')" min-width="150px"/>
        </el-table>
      </div>

      <div class="button_main">
        <el-button style="margin-top: 5px;font-size: large;" link><span style="font-weight: bold;">{{$t('messages.BatchProcess_i18')}}</span>
        </el-button>
        <el-button type="primary" @click="paramsInput('查看工艺流程', undefined, 'processVisible')">{{$t('messages.ViewProcessFlow_i18')}}</el-button>
        <el-button type="primary" v-permission="'patch_button'" @click="paramsInput('包装标签补打', undefined, 'patchVisible')">{{$t('messages.SupplementaryPrintPackagLabel_i18')}}</el-button>
      </div>
    </div>

    <ProcessFlow v-model:visible="processVisible" v-if="processVisible" :productList="productList" :lotInfo="selectData" :title="title" @fetchData="fetchData"></ProcessFlow>
    <Patch v-model:visible="patchVisible" v-if="patchVisible" :lotInfo="selectData" :title="title" @fetchData="fetchData"></Patch>
    <Reprint v-model:visible="reprintVisible" v-if="reprintVisible" :lotInfo="selectData" :title="title" @fetchData="fetchData"></Reprint>
  </div>
 </template>
 <script>
 import * as Api from '@/api/dataConfig/passingStation'
 import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'
 import { getSelecteDatas } from '@/utils/select' //字典接口
 import * as currencyApi from '@/api/currencyApi'
 import ProcessFlow from './components/processFlow'
 import Patch from './components/patch'
 import Reprint from './components/reprint'
 import { mapState } from 'vuex'

 export default {
  components:{
    ProcessFlow,
    Patch,
    Reprint,
  },
  data(){
    return{
      tableHeight:0,
      tableData:[],
      tableDatialData:[],
      lotOrderParamMap:[],
      selectData:undefined,
      searchForm:{},
      loading:true,
      fromDialog:false,
      paramVisible:false,
      mergeVisible:false,
      unpackVisible:false,
      remarkVisible:false,
      defectiveVisible:false,
      detainVisible:false,
      carrierVisible:false,
      processVisible:false,
      patchVisible:false,
      reprintVisible:false,
      processInfo:{},
      equipmentTree:[],
      subSelectList:[],
      recipeList:[],
      productList:[],
      completeRemarkStatusMap:[],
      stiteList:[],
      type:undefined,
      title:'',
      total:0,
      rows:10,
      page:1,
      tabActiveName: 'all',
      favorites: [],
    }
  },
  computed: {
    ...mapState({
      userId: (state) => Number(state.user.id),
    }),
  },
  created() {
    this.getFavorites()
  },
  async mounted() {
    await getSelecteDatas('lotOrderParam',this.lotOrderParamMap)
    await getSelecteDatas('completeRemarkStatus',this.completeRemarkStatusMap)
    this.fetchData()
    this.getEquipment()
    this.tableHeight = localStorage.getItem('clientHeight') - 205
  },
  methods: {
    getEquipment(){
      currencyApi.currencyGet(`/core/base/factory/eqp`).then(res => {
        this.handleTree(res.data[0])
        this.equipmentTree = res.data
      })
      siteConfigV2.selectPage().then(res => {
        this.stiteList = res.data
      })
      currencyApi.currencyPost('GeneralController/selectList?pageKey=b63f471a',{pageKey:'b63f471a'}).then(res => {
        this.recipeList = res.data
      })
      currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
        {productStatus:2}
      ).then(res => {
        this.productList = res.data
        this.loading = false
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
    fetchData() {
      let params = { ...this.searchForm, status: 100 }
      const productCodeV = params.productCodeV
      if(productCodeV){
        const [productCode, materialVersion] = productCodeV.split('/')
        params.productCode = productCode
        params.materialVersion = materialVersion
        delete params.productCodeV
      }
      if(this.tabActiveName == 'favorite') params.lotCodes = this.favorites.join(',') || '0'
      currencyApi.currencyGet(`BizLotController/lot/pageV1?pageSize=${this.rows}&page=${this.page}`, params).then(res => {
        const list = []
        if (res.data && res.data.records) {
          res.data.records.forEach(element => {
            list.push({
              ...element,
              id: element.id,
              carrierCode: element.carrierCode,
              equipmentCode: element.equipmentCode,
              equipmentId: element.equipmentId,
              equipmentName: element.eqpPageItemRespVo?.eqpName,
              routerxLot$id: element.id,
              routerxLot$productId: element.productModel?.id,
              productCode: element.productModel?.productCode,
              productName: element.productModel?.productName,
              productType: element.productModel?.productType,
              productVersion: `${element.productModel?.productBigCategories || ''}${element.productModel?.productVersion || ''}`,
              systemVersion: element.productModel?.version,
              routerxLot$recipeCode: element.currentProcess?.recipe?.code,
              customerName: element.productModel?.customerName,
              dopants: element.productModel?.dopants,
              currentRoute: element.currentRoute,
              routerxProcessConfig$id: element.currentProcess?.id,
              routerxProcessConfig$code: element.currentProcess?.code,
              routerxProcessConfig$name: element.currentProcess?.name,
              routerxProcessConfig$recipeCode: element.currentProcess?.recipe?.code,
              RouterxLot$extra$projectName: element.currentRoute?.name,
              routerxLot$currentLotCode: element.lotCode?.code,
              routerxLot$gmtCreate: element.gmtCreate,
              routerxLot$updateTime: element.gmtUpdate,
              routerxLot$status: element.status?.key,
              routerxLot$processStatus: element.processStatus?.key,
              routerxLot$createUser: element.createUserId,
              routerxRouterConfig$id: element.currentRoute?.id,
              // routerxRouterConfig$code: element.currentRoute?.name,
              routerxRouterConfig$name: element.currentRoute?.routeName,
              routerxRouterConfig$version: element.currentRoute?.routeVersion,
              routerxLot$extra: element.extra,
              routerxLot$blockId: element.extra?.blockId,
              routerxLot$cnt: element.waferStatistics?.cnt,
              routerxLot$okCnt: element.waferStatistics?.okCnt,
              routerxLot$ngCnt: element.waferStatistics?.ngCnt,
              routerxLot$hold: element.extra?.hold,
              originalData: element,
            })
          });
        }
        this.tableData = list
        this.setFavorite()
        this.total = res.data.total
        this.tableDatialData = []
      })
    },
    //执行批次,获取页面渲染数据
    runderForm() {
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      const functionObj = {
        50: 'execute',
        100: 'executeCallback',
        200: 'preInStation'
      }
      const functionName = functionObj[this.selectData.routerxLot$processStatus]
      if (functionName) {
        this.$confirm(this.$t('messages.batchInformation_executeTip'), this.$t('messages.current_message_box'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning'
        }).then(() => {
          this.directRunder(functionName)
        })
      } else {
        //执行进出站逻辑
        this.formRunder(functionName)
      }
    },
    formRunder(functionName) {
      if (!this.selectData.routerxLot$id) return
      Api.renderFrom({lotId: this.selectData.routerxLot$id,subLotIds:this.subSelectList.map(item => item.subLotId)}).then(res => {
        if (!res.data) return this.directRunder(functionName)

        this.processInfo = res.data
        this.title = this.processInfo.type === "InForm" ? this.$t('messages.btn_lotIn') : this.$t('messages.btn_lotOut')
        const data = JSON.parse(res.data.frontConfig)
        const {dynamicPageKey, version} = data
        this.fromDialog = true
        this.$nextTick(() => {
          this.$refs.pageRun.initData(dynamicPageKey, version, res.data.widgetList, this.selectData)
        })
      })
    },
    //直接执行批次
    directRunder(functionName) {
      if (!functionName) return this.$message.warning('执行异常')
      Api[functionName]({lotId: this.selectData.routerxLot$id,processStatus:this.selectData.routerxLot$processStatus,subLotIds:this.subSelectList.map(item => item.subLotId)}).then(res => {
        this.$message.success(this.$t('messages.batchInformation_executionCompleted'))
        this.fetchData()
      })
    },
    //暂存数据
    temporaryStorage() {
      const list = this.$refs.pageRun.getTemporaryStorageData()
      Promise.all(list).then(res => {
        //调用暂存接口

      })
    },
    //保存批次数据
    async configForm() {
      const widgetList = await this.$refs.pageRun.getSiteData()
      if (!widgetList) return
      this.processInfo.widgetList = widgetList

      this.$confirm(this.$t('messages.SaveTip_i18'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning'
      }).then(() => {
        const funName = this.processInfo.type === 0 ? 'inStation' : 'outStation'
        Api[funName]({lotId: this.selectData.routerxLot$id,subLotIds:this.subSelectList.map(item => item.subLotId),processStatus:this.selectData.routerxLot$processStatus, form: this.processInfo}).then(res => {
          const strObj = {
            0:this.$t('messages.BatchInformation_inStation'),
            150:this.$t('messages.BatchInformation_outStation')
          }
          let str = strObj[this.selectData.routerxLot$processStatus]
          if(!str){
            str = this.$t('messages.ExecutionSuccess_i18')
          }else{
            str +=`${this.$t('messages.current_success')}`
          }
          this.$message.success(str)
          this.fromDialog = false
          this.fetchData()
        })
      })
    },
    //参数录入
    paramsInput(title, type, visible) {
      if (!this.selectData) return this.$message.warning(this.$t('messages.PleaseSelectBatchData_i18'))
      this.type = type
      this.title = title
      this[visible] = true
      // Api.renderFrom({lotId:this.selectData.routerxLot$id}).then(res => {
      //   if(!res.data)return this.directRunder(functionName)
      //   this.processInfo = res.data
      //   const data = JSON.parse(res.data.frontConfig)
      //   const {dynamicPageKey,version} = data
      //   this.fromDialog = true
      //   this.$nextTick(()=>{
      //     this.$refs.pageRun.initData(dynamicPageKey,version,res.data.widgetList,this.selectData)
      //   })
      // })
    },
    //获取勾选数据
    currentChange(val) {
      this.selectData = val
      if (!val) return
      currencyApi.currencyGet(`BizLotController/subLot/list?parentId=${val.id}&status=100&processCode=${val.routerxProcessConfig$code}`).then(res => {
        const list = []
        const subLots = []
        if (res.data) {
          res.data.forEach(element => {
            if(element?.currentProcess?.id != val?.routerxProcessConfig$id) return
            list.push({
              id:element.id,
              subLotId: element.lotCode.lotId,
              subLotCode: element.lotCode.code,
              lotCode: this.selectData.routerxLot$currentLotCode,
              processStatus: element.processStatus.key,
              status: element.status.key,
              stationName: element.currentProcess.name,
              carrierCode: element.carrierCode,
              cnt: element.waferStatistics.cnt,
              ngCnt: element.waferStatistics.ngCnt,
              hold: element.extra.hold,
              routeName: element.currentRoute?.routeName,
              routeVersion: element.currentRoute?.routeVersion,
            })
            subLots.push({
              ...element,
              subLotCode: element.lotCode?.code,
              carrierCode: element.carrierCode,
              cnt: element.waferStatistics?.cnt,
              ngCnt: element.waferStatistics?.ngCnt,
              routeName: element.currentRoute?.name,
              routeVersion: element.currentRoute?.version
            })
          });
        }
        this.tableDatialData = list
        this.selectData.subLots = subLots
      })
    },
    handleClose(done){
      this.$confirm(this.$t('messages.ColseTip_i18'))
          .then(_ => {
            this.fromDialog = false
          })
          .catch(_ => {});
    },
    getSelectable(row){
      if(this.subSelectList.length > 0){
        const data = this.subSelectList[0]
        if(row.processStatus !== data.processStatus || row.stationName !== data.stationName){
          return false
        }else{
          return true
        }
      }
      return true
    },
    handleSelectionChange(val){
      this.subSelectList = val
      this.selectData && (this.selectData.subLotIds = this.subSelectList.map(item => item.subLotId))
    },
    handleSizeChange(val) {
      this.rows = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.page = val
      this.fetchData()
    },
    resetData() {
      this.searchForm = {}
      this.page = 1
      this.rows = 10
      this.fetchData()
    },
    handleTabChange() {
      this.fetchData()
    },
    async getFavorites() {
      const res = await currencyApi.currencyGet('/BizLotController/getFavorites', {
        userId: this.userId,
      })
      this.favorites = (res.data || '').split(',').filter(item => item)
    },
    async hanldeFavoriteChange(row) {
      const res = await currencyApi.currencyGet('/BizLotController/favorites', {
        userId: this.userId,
        lotCode: row.routerxLot$currentLotCode,
        type: row.favorite ? 2 : 1
      })
      this.favorites = (res.data || '').split(',').filter(item => item)
      this.setFavorite()
    },
    setFavorite() {
      this.tableData.forEach(item => {
        item.favorite = this.favorites.includes(item.routerxLot$currentLotCode)
      })
    }
  }
}
</script>
<style scoped>
::v-deep .sublot .el-table__header-wrapper .el-checkbox {
  display: none;
}
.button_main {
  width: 130px;
  padding: 0 5px;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(0, 0, 0, .15);
  border-radius: 5px;
  margin-left: 10px;
}

.button_main > button {
  width: 120px;
  margin-bottom: 5px;
  margin-left: 0;
}

.admin-table-wrap {
  display: flex;
  height: 100%;
}
</style>
<style lang="scss">
.my-dialog-wrapper .el-dialog__body {
  height: calc(100% - 100px) !important;
  overflow: auto;
}

</style>
