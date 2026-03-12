<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
        <el-row>
          <el-col>
            <StationComponent :lotInfo="lotInfo"></StationComponent>
          </el-col>
          <el-col>
            <fieldset class="batch-border">
              <legend>{{$t('messages.batchInfo')}}</legend>
              <el-form-item :label="$t('messages.LotCode_i18')" prop="lotId">
                <el-input
                  disabled
                  v-model="saveFromData['lotId']"
                  style="width: 150px"
                  size="large"
                  clearable
                />
              </el-form-item>
              <el-form-item :label="$t('messages.productNo')" prop="productCode">
                <el-input
                  disabled
                  v-model="saveFromData['productCode']"
                  style="width: 150px"
                  size="large"
                  clearable
                />
              </el-form-item>
              <el-form-item :label="$t('messages.current_productName')" prop="productName">
                <el-input
                  disabled
                  v-model="saveFromData['productName']"
                  style="width: 350px"
                  size="large"
                  clearable
                />
              </el-form-item>
              <el-col :span="24">
                <el-table
                  :data="tableData"
                  auto-fit-column
                  border
                  stripe
                  fit
                  height="200px"
                  style="width: 100%"
                  highlight-current-row>
                  <el-table-column type="index" width="60" />
                  <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100" />
                  <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="lotCode.code" min-width="180" />
                  <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" width="140" />
                  <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" width="100" />
                  <el-table-column :label="$t('messages.routerType_i18')" prop="currentRoute.routeName" width="120" />
                  <el-table-column :label="$t('messages.PathVersion_i18')" prop="currentRoute.routeVersion" width="140" />
                </el-table>
              </el-col>
            </fieldset>
          </el-col>
          <el-col>
            <fieldset class="batch-border">
              <legend>{{$t('messages.BasketReplacement_i18')}}</legend>
              <div class="preview">
                <el-form-item :label="$t('messages.CardReplacementMode_i18')" prop="reverseMode">
                  <el-select v-model="saveFromData['reverseMode']" style="width: 270px" @change="rule=false">
                    <el-option
                      v-for="(item, index) in reverseModeOptions.filter(item => item.extendValue == '1' || item.extendValue == '0')"
                      :key="index"
                      :label="item.name"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
                <el-button type="primary" @click="preview">{{$t('messages.pageConfig_preview')}}</el-button>
              </div>
              <CarrierComponent ref="carrierComponent" :lotInfo="lotInfo" />
            </fieldset>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm()"> {{$t('messages.common_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import StationComponent from './stationComponent'
import CarrierComponent from './carrierComponent'
import { getSelecteDatas } from '@/utils/select' //字典接口

export default {
  name: 'CarrierChange',
  components: {
    StationComponent,
    CarrierComponent,
  },
  props: {
    visible: {
      type: Boolean,
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      saveFromData: {},
      tableData: [],
      lotCode: '',
      rule:false,
      carrierReturn:false,
      tableDataList: [],
      selectTableList: [],
      rules: {
        reverseMode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      oldReverseMode:'',
      reverseModeOptions: [],
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
  },
  async mounted() {
    await getSelecteDatas('carrier_change_mode', this.reverseModeOptions)
    const data = this.reverseModeOptions.find(item => item.extendValue == '1')
    if(data){
      this.saveFromData['reverseMode'] = data.value
    }
    this.init()
  },
  methods: {
    handleSelectionChange(val) {
      this.selectTableList = val
    },
    async preview() {
      if(this.oldReverseMode === 'Same-Carrier-Return' && this.carrierReturn){
        //此模式特殊不需要添加目标片篮,当此模式切换为其他模式进行预览时重置目标片篮
        this.$refs['carrierComponent'].tableDataThree = []
        this.$refs['carrierComponent'].tableDataFour = []
        this.carrierReturn = false
      }
      const { reverseMode } = this.saveFromData
      this.oldReverseMode = reverseMode
      const { source, target} = this.$refs['carrierComponent'].valueGet()
      const bol = ['Same-Carrier-Return','Regeneration-Backward','Regeneration-Fackward','Regeneration-Reverse-Backward','Regeneration-Reverse-Forward'].includes(reverseMode)
      if (!reverseMode) return this.$message.warning(this.$t('messages.carrierChangeText_i18'))
      if (source.length === 0) return this.$message.warning(this.$t('messages.carrierChangeText1_i18'))
      if (target.length === 0 && this.saveFromData.reverseMode !== 'Same-Carrier-Return') return this.$message.warning(this.$t('messages.carrierChangeText2_i18'))
      if (target.length !== source.length  && !bol) return this.$message.warning(this.$t('messages.carrierChangeText3_i18'))
      this.$refs['carrierComponent'].valueSet(reverseMode)
      if(reverseMode === 'Same-Carrier-Return')this.carrierReturn = true
      this.rule = true
    },
    async configForm() {
      if(!this.rule) return this.$message.warning(this.$t('messages.carrierChangeText4_i18'))
      const { source, target,message } = this.$refs['carrierComponent'].valueGet()
      if(message)return this.$message.warning({
        dangerouslyUseHTMLString: true,
        message,
      })
      let params = {
        reverseMode: 'Carrier-Change',
        changeModel: this.saveFromData.reverseMode,
        source,
        lotId: this.lotInfo['routerxLot$id'],
        target: target
      }
      if (params.reverseMode && params.target)
      currencyApi.currencyPost('/BizLotController/exchangeCarrier/submit', params).then((res) => {
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.visibleDialog = false
        this.$emit('fetchData')
      })
    },
    init() {
      this.rule = false
      const params = { parentId: this.lotInfo['routerxLot$id'], ['status']: 50, ids: this.lotInfo.subLotIds }
      this.getTableInfo(params)
      this.saveFromData.lotId = this.lotInfo.routerxLot$currentLotCode
      this.saveFromData.productId = this.lotInfo.routerxLot$productId
      this.saveFromData.productCode = this.lotInfo.productCode
      this.saveFromData.productName = this.lotInfo.productName
    },
    //获取需要并批的数据
    getTableDataList() {
      const params = { parentCode: this.lotCode, ['status']: 50 }
      this.getTableInfo(params, 'tableDataList')
    },
    getTableInfo(params, key = 'tableData') {
      currencyApi.currencyPost('BizLotController/subLot/list', params).then((res) => {
        const list = res.data || []
        list.forEach((item) => {
          item.lotId = this.lotInfo.routerxLot$currentLotCode
          item.selctTableList = []
          item.cnt = item.waferStatistics.cnt
          item.ngCnt = item.waferStatistics.ngCnt
        })
        this[key] = list
      })
    },
  },
}
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
.preview {
  display: flex;
  align-items: start;
}
</style>
