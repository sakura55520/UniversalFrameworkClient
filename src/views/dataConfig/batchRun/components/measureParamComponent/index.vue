<template>
  <h3 style="font-weight: bold">{{$t('messages.MeasurementParameterEntry_i18')}}</h3>
  <div class="measure-table">
    <vxe-table
      class="virtual-table"
      border
      max-height="400"
      :column-config="{resizable: true}"
      :virtual-y-config="{enabled: true, gt: 0}"
      :data="tableData"
      :row-config="{ useKey: true, keyField: 'waferId' }"
      header-cell-class-name="table-header-cell"
    >
      <vxe-column field="subLotId" :title="$t('messages.SubBatchNo_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="carrierId" :title="$t('messages.CarrierID_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="slotNo" :title="$t('messages.SlotNO_i18')" align="center" min-width="100"></vxe-column>
      <vxe-column field="waferId" :title="$t('messages.WaferID_i18')" align="center" min-width="100"></vxe-column>

      <!-- 动态列组 -->
      <template v-for="(header, index) in dynamicHeaders" :key="index">
        <vxe-column :field="header.paramName" :title="`${header.paramName}(${header.unit || '-'})`" align="center" min-width="170">
          <template #default="scope">
            <div style="display: flex;align-items: center;justify-content: center" class="param-value">
              <span :style="{ '--textColor': scope.row.paramList[index]?.result == 'error' ? 'red' : '' }">{{ scope.row.paramList[index].value }}</span>
              <el-tooltip>
                <template #content>
                  <div>{{$t('messages.MeasurementPosition_i18')}}：{{ scope.row.paramList[index]?.location || '-' }}</div>
                  <div>{{$t('messages.DataType_i18')}}：{{ scope.row.paramList[index]?.dataTypeName || '-' }}</div>
                  <div>{{$t('messages.upperAndLowerLimits_i18')}}：{{ scope.row.paramList[index]?.minValue }} ~ {{ scope.row.paramList[index]?.maxValue }}</div>
                  <div>{{$t('messages.JudgmentResult_i18')}}：{{ scope.row.paramList[index]?.result || '-' }}</div>
                </template>
                <el-icon style="margin-left: 5px" :size="18"><Warning /></el-icon>
              </el-tooltip>
            </div>
          </template>
        </vxe-column>
      </template>
    </vxe-table>

    <el-dialog
      v-model="valueDialog"
      append-to-body
      modal-append-to-body
      :title="`${$t('messages.Settings_i18')}${type == 1 ? $t('messages.measdata_model_menu') : $t('messages.peocessParamModel_menu')}${$t('messages.ParameterValue_i18')}`"
      width="750px"
    >
      <el-form :model="valueParam" ref="valueParam" inline :rules="rule" label-width="40px">
        <el-form-item :label="$t('messages.PositiveAndNegative_i18')" prop="symbol" label-width="60px">
          <el-select v-model="valueParam.symbol" style="width: 100px">
            <el-option :label="$t('messages.Positive_i18')" value="+"></el-option>
            <el-option :label="$t('messages.Negative_i18')" value="-"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Degree_i18')" prop="hour">
          <el-input-number
            :controls="false"
            :precision="0"
            v-model="valueParam.hour"
            style="width: 100px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.Divide_i18')" prop="minute">
          <el-input-number :controls="false" v-model="valueParam.minute" style="width: 100px" />
        </el-form-item>
        <el-form-item :label="$t('messages.Second_i18')" prop="second">
          <el-input-number :controls="false" v-model="valueParam.second" style="width: 100px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="valueDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configValue()"> {{ $t('messages.common_confirm') }} </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'MeasureTable',

  data() {
    return {
      tableData: [],
      valueDialog: false,
      valueParam: {
        hour: undefined,
        minute: undefined,
        second: undefined,
        symbol: undefined,
      },
      rowIndex: undefined,
      headerIndex: undefined,
      // 结果类型映射
      resultTypeMap: {
        success: 'success',
        warn: 'warning',
        error: 'danger',
      },
      lotId: '',
      rule: {
        symbol: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        hour: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 359, message: this.$t('messages.measurementInputText_i18'), trigger: 'blur' },
        ],
        minute: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: this.$t('messages.measurementInputText1_i18'), trigger: 'blur' },
        ],
        second: [
          { required: true, message: this.$t('messages.current_required'), trigger: 'blur' },
          { type: 'number', min: 0, max: 59, message: this.$t('messages.measurementInputText2_i18'), trigger: 'blur' },
        ],
      },
      selectTableData: {},
    }
  },

  computed: {
    // 计算动态表头
    dynamicHeaders() {
      if (this.tableData.length === 0) return []
      return this.tableData[0].paramList
    },
  },

  methods: {
    // 处理表格选择变化
    configValue() {
      this.$refs.valueParam.validate((valid) => {
        if (valid) {
          const { symbol, hour, minute, second } = this.valueParam
          const value = hour + minute / 60 + second / 60 / 60
          this.tableData[this.rowIndex].paramList[this.headerIndex].value =
            (symbol === '+' ? '' : '-') + value.toFixed(3)
          this.checkValue(this.rowIndex, this.headerIndex)
          this.valueParam = {
            hour: undefined,
            minute: undefined,
            second: undefined,
            symbol: undefined,
          }
          this.valueDialog = false
        }
      })
    },
    // 获取判定结果的标签类型
    getResultType(result) {
      return this.resultTypeMap[result] || 'info'
    },
    valueRule() {
      return true
    },
    // 获取数据
    fetchData(row) {
      try {
        if (!this.pageVue.saveFromData || !this.pageVue.saveFromData.deviceId) {
          return this.$message.warning(this.$t('messages.NoDeviceSelected_i18'))
        }
        if (this.lotId) {
          this.selectTableData[this.lotId] = this.tableData
        }
        this.lotId = row.id
        const tableList = this.selectTableData[row.id]
        if (tableList && tableList.length > 0) {
          this.tableData = tableList
          return
        }
        const param = {
          lotId: this.lotInfo.id,
          processCode: this.lotInfo.routerxProcessConfig$code,
          type: 1,
          routeId: this.lotInfo.routerxRouterConfig$id,
          eqpId: this.pageVue.saveFromData.deviceId,
          lotCode: this.lotInfo.routerxLot$currentLotCode,
          productId: this.lotInfo.routerxLot$productId,
          subLotId: row.lotCode.code,
          carrierId: row.carrierCode,
          wafers: row.wafers || [],
        }
        this.currencyApi.currencyPost('BizStationController/getLotParam', param).then((res) => {
          this.tableData = res.data.map((item) => {
            return {
              ...item,
              processId: this.lotInfo.routerxProcessConfig$Id,
              processCode: this.lotInfo.routerxProcessConfig$code,
              processName: this.lotInfo.routerxProcessConfig$name,
              lotId: this.lotInfo.routerxLot$currentLotCode,
              eqpId: 0,
              eqpCode: 0,
            }
          })
        })
      } catch (error) {
        console.error('获取数据失败:', error)
      }
    },
    valueGet() {
      let list = []
      const keys = Object.entries(this.selectTableData)
      if (keys.length === 0) {
        list = this.tableData
      } else {
        if (!keys.includes(this.lotId)) {
          list = this.tableData
        }
        for (const key in this.selectTableData) {
          if (key === this.lotId) {
            list = list.concat(this.tableData)
          } else {
            list = list.concat(this.selectTableData[key])
          }
        }
      }
      list.forEach((item) => {
        item.paramList.forEach((e) => {
          e.eqpId = this.pageVue.saveFromData.deviceId
          e.eqpCode = this.pageVue.saveFromData.eqpCode
        })
      })
      const { currentRoute, ...params } = this.lotInfo
      return JSON.stringify({
        lotInfo: params,
        paramsList: list,
      })
    },
    valueSet(value) {
      try {
        this.tableData = value || []
      } catch (error) {
        console.log(error)
      }
    },
    checkValue(tableIndex, headerIndex) {
      let result = 'success'
      const { value, minValue, maxValue } = this.tableData[tableIndex].paramList[headerIndex]
      if (Number(value) > Number(maxValue) || Number(value) < Number(minValue)) result = 'error'
      this.tableData[tableIndex].paramList[headerIndex].result = result
    },
  },
}
</script>

<style lang="scss" scoped>
.measure-table {
  padding: 20px;
}

/* 使用深度选择器修改 Element Plus 组件样式 */
:deep(.el-table) {
  --el-table-border-color: #ebeef5;
  --el-table-header-bg-color: #f5f7fa;
}

:deep(.el-table__header) {
  font-weight: bold;
}

:deep(.el-table-column--align-center) {
  text-align: center;
}

.param-value .el-input {
  .el-input__wrapper .el-input__inner {
    color: var(--textColor)
  }
  .el-input-group__append {
    padding: 0px 5px;
  }
}

.virtual-table {
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-thumb {
    border-radius: 4px;
  }
  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background-color: #FFFFFF;
  }
  ::-webkit-scrollbar-thumb {
    background-color: #bfbfbf;
  }
  ::-webkit-scrollbar-thumb:hover,
  ::-webkit-scrollbar-thumb:active {
    background-color: #787878;
  }
}

.table-header-cell {
  background-color: #e2e5ea;
  color: #909399;
}
</style>
