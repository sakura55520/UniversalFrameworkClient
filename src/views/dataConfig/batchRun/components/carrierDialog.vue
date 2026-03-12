<template>
  <el-dialog
    :title="$t('messages.ScanCassetteNumber_i18')"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    width="800px"
  >
    <el-input
      v-model="carrierCode"
      :placeholder="$t('messages.ScanCassetteNumber_i18')"
      clearable
      @keyup.native.enter="handleCarrierCodeEnter"
    />
    <el-table
      :data="tableData"
      auto-fit-column
      border
      stripe
      fit
      max-height="400px"
      style="width: 100%; margin-top: 10px"
      highlight-current-row
    >
      <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="120" />
      <el-table-column :label="$t('messages.ScanningStatus_i18')" prop="carrierCode" min-width="100">
        <template #default="{ row }">
          <el-tag v-if="row.scan" type="success">{{$t('messages.Scanned_i18')}}</el-tag>
          <el-tag v-else>{{$t('messages.NotScanned_i18')}}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="$t('messages.print_batchNo')" prop="routerxLot$currentLotCode" min-width="180" />
      <el-table-column prop="cnt" :label="$t('messages.numberPieces_i18')" min-width="80px" />
      <el-table-column prop="ngCnt" :label="$t('messages.NumberDefectiveProduct_i18')" min-width="100px" />
      <el-table-column prop="processStatus" :label="$t('messages.ProcessingStatus_i18')" min-width="100px">
        <template #default="{ row }">
          {{
            { 0: $t('messages.Processed_i18'), 50: $t('messages.Executed_i18'), 100: $t('messages.UnderExecution_i18'), 150: $t('messages.Outbound_i18'), 200: $t('messages.OutgoingStationCompleted_i18') }[
              row.processStatus.key
            ]
          }}
        </template>
      </el-table-column>
      <el-table-column prop="currentProcess.name" :label="$t('messages.CurrentSite_i18')" min-width="150px" />
    </el-table>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configForm"> {{$t('messages.common_confirm')}} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: 'CarrierDialog',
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
      carrierCode: null,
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
    this.tableData = JSON.parse(JSON.stringify(this.lotInfo.subLots || []))
  },
  methods: {
    handleCarrierCodeEnter() {
      const index = this.tableData.findIndex((item) => item.carrierCode == this.carrierCode)
      if (index != -1) {
        this.tableData[index].scan = true
        this.$message.success(this.$t('messages.carrierDialogText_i18'))
      } else this.$message.warning(this.$t('messages.carrierDialogText1_i18'))
      this.carrierCode = null
    },
    configForm() {
      let noScanCarrierCode = []
      this.tableData.forEach((item) => {
        if (!item.scan) noScanCarrierCode.push(item.carrierCode)
      })
      if (noScanCarrierCode.length != 0) {
        let message = `<div>${this.$t('messages.carrierDialogText2_i18')}：</div>`
        noScanCarrierCode.forEach((item) => {
          message += '<div>' + item + '</div>'
        })
        return this.$message({
          type: 'warning',
          dangerouslyUseHTMLString: true,
          message,
        })
      }
      this.$emit('confirm')
      this.visibleDialog = false
    },
  },
}
</script>

<style lang="scss" scoped>
</style>
