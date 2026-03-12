<template>
  <el-dialog
    :title="$t('messages.QTime_i18')"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    width="1000px">
    <div class="divColor">{{ $t('messages.qTimeRemainTip_i18') }}</div>
    <el-divider style="margin: 10px 0 10px 0;"></el-divider>
    <el-form>
      <el-form-item :label="$t('messages.processPath_nodeMenul_tip1')"> 
        <el-select style="width: 184px;" v-model="siteCode" @change="fetchData" filterable>
          <el-option v-for="item in siteList" :key="item.id" :disabled="!item.inRoleAuth" :label="`${item.name}(${item.code})`" :value="item.code"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div class="divColor">{{ $t('messages.qTimeRemainTip1_i18') }}</div>
    <el-table
      :data="tableData"
      auto-fit-column
      border
      stripe
      fit
      height="400px"
      style="width: 100%; margin-top: 10px"
      highlight-current-row>
      <el-table-column prop="lotCode.code" :label="$t('messages.print_batchNo')" min-width="140px"/>
      <el-table-column prop="productModel.productCode" :label="$t('messages.productNo')" min-width="100px"/>
      <el-table-column prop="currentProcess.name" :label="$t('messages.SiteName_i18')" min-width="150px"/>
      <el-table-column prop="waferStatistics.cnt" :label="$t('messages.TotalNumberFilms_i18')" min-width="80px"/>
      <el-table-column prop="qtimeRemainTime" :label="$t('messages.QTime_i18')" min-width="120px"/>
      <el-table-column prop="processStatus.key" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
        <template #default="{row}">
          {{
            { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[row.processStatus?.key]
          }}
        </template>
      </el-table-column>
      <el-table-column prop="extra.qTimeRule" :label="$t('messages.TriggerRule_i18')" min-width="100px">
        <template #default="{row}">
          {{ row.extra?.qTimeRule || '无规则'}}
        </template>
      </el-table-column>
    </el-table>
    <div class="divColor" style="display: flex;justify-content: space-between;padding: 10px 0;">
      <div >{{ $t('messages.total') }} <span style="color: black;">{{ tableData.length }}</span> {{ $t('messages.ReprintRule1_i18') }}</div>
      <div>{{ $t('messages.qTimeRemainTip2_i18') }}</div>
    </div>
    <div class="divColor">{{ $t('messages.qTimeRemainTip4_i18') }}</div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="visibleDialog = false"> {{$t('messages.common_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
export default {
  name: 'QTimeRemain',
  components: {},
  props: {
    visible: {
      type: Boolean,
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
      tableData: [],
      siteList:[],
      siteCode: null,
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
    currencyApi.currencyGet('routerx/v2/process/listInAuth').then(res => {
      this.siteList = res.data
      this.siteCode = undefined
      if(res.data.length > 0)this.siteCode = res.data[0].code
      if(this.siteCode)this.fetchData()
    })
  },
  methods: {
    async fetchData() {
      const res = await currencyApi.currencyGet('QTimeController/controlQTimeStation',{processCode:this.siteCode})
      this.tableData = []
      if(res.code === 200){
        currencyApi.currencyGet(`BizLotController/lot/pageV1New?pageSize=1000&page=${1}`, {processCode:this.siteCode,orderRule: 'qTimeRemainTime_asc'}).then(res => {
          this.tableData = res.data.records
        })
      }
    }
  }
}
</script>
<style lang="css" scoped>
.divColor{
 color: #999;
}
</style>