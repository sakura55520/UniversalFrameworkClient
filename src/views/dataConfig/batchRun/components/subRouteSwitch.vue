<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen
  >
    <div class="measurement-input">
      <el-row>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.batchInfo')}}</legend>
            <el-table
              :data="[lotInfo]"
              auto-fit-column
              border
              stripe
              fit
              height="67x"
              style="width: 100%"
              highlight-current-row
            >
              <el-table-column :label="$t('messages.print_batchNo')" prop="routerxLot$currentLotCode" min-width="120" />
              <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="120" />
              <el-table-column :label="$t('messages.numberPieces_i18')" prop="routerxLot$cnt" min-width="100" />
              <el-table-column :label="$t('messages.productNo')" prop="productCode" min-width="120" />
              <el-table-column :label="$t('messages.productType')" prop="productType" min-width="100" />
              <el-table-column :label="$t('messages.customerName')" prop="customerName" min-width="100" />
              <el-table-column :label="$t('messages.current_dopant')" prop="dopants" min-width="100" />
              <el-table-column :label="$t('messages.Process_Route')" prop="routerxRouterConfig$name" min-width="140">
                <template #default="scope">
                  <el-tag
                    >{{ scope.row.routerxRouterConfig$name }}:{{
                      scope.row.routerxRouterConfig$version
                    }}</el-tag
                  >
                </template>
              </el-table-column>
            </el-table>
          </fieldset>
        </el-col>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.SwitchProcessSubPath_i18')}}</legend>
            <el-table
              :data="subRouteList"
              auto-fit-column
              border
              stripe
              fit
              max-height="400px"
              style="width: 100%"
              highlight-current-row
            >
              <el-table-column width="60">
                <template #default="{ row }">
                  <el-radio v-model="uniqueCode" :label="row.uniqueCode" @click="handleClick(row)">
                    <span class="el-radio__label"> </span>
                  </el-radio>
                </template>
              </el-table-column>
              <el-table-column type="index" width="55" />
              <el-table-column :label="$t('messages.processPath_name')" prop="routeName" min-width="150" />
              <el-table-column :label="$t('messages.PathVersion_i18')" prop="routeVersion" min-width="120" />
              <!-- <el-table-column :label="$t('messages.StartingStation_i18')" prop="start.name" min-width="100" /> -->
              <el-table-column :label="$t('messages.EndSite_i18')" prop="end.name" min-width="120" />
            </el-table>
            <div style="margin: 10px 0px">{{$t('messages.ListSites_i18')}}</div>
            <el-table
              :data="processes"
              auto-fit-column
              border
              stripe
              fit
              max-height="400px"
              style="width: 100%"
              highlight-current-row
            >
              <el-table-column type="index" width="55" />
              <el-table-column :label="$t('messages.current_site')" prop="name" min-width="150" />
              <el-table-column :label="$t('messages.SiteCode_i18')" prop="code" min-width="120" />
            </el-table>
          </fieldset>
        </el-col>
      </el-row>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="submit"> {{ $t('messages.common_confirm') }} </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'

export default {
  name: 'SubRouteSwitch',
  props: {
    visible: {
      type: Boolean,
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
      uniqueCode: null,
      routeType:undefined,
      selectRow:undefined,
      subRouteList: [],
      processes: [],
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
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      currencyApi
        .currencyGet('BizLotController/lot/availableRoute2', { id: this.lotInfo['routerxLot$id'] }).then((res) => {
          if(!res.data || res.data.length===0) this.$message.warning(this.$t('messages.SubRouteSwitchRule_i18'))
          this.subRouteList = res.data
        })
    },
    async handleClick(row) {
      this.selectRow = row
      this.processes = row.processes || []
      this.routeType = row.routeType
    },
    submit() {
      if (!this.uniqueCode) return this.$message.error(this.$t('messages.SubRouteSwitchRule1_i18'))
      const data = this.subRouteList.find(item => item.uniqueCode === this.uniqueCode)
      currencyApi
        .currencyPost('BizLotController/lot/route/switch2', {
          lotId: this.lotInfo['routerxLot$id'],
          routeId: data.id,
          uniqueCode: this.uniqueCode,
          routeType:this.routeType,
          productRoute:this.selectRow,
        })
        .then((res) => {
          this.$alert(`${this.$t('messages.print_batchNo')}:${res.msg}`, this.$t('messages.tip'), {
            confirmButtonText: this.$t('messages.common_confirm'),
            callback: action => {
              this.visibleDialog = false
              this.$emit('fetchData')
            }
          });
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
.flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tags {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  margin-bottom: 20px;
}
</style>
