<template>
  <el-dialog :title="title" v-model="dialogVisible" width="600px" append-to-body>
    <el-descriptions :title="$t('messages.batchInfo')" :column="1" :size="'small'" class="product-version">
      <el-descriptions-item :label="$t('messages.print_batchNo')">{{
          lotInfo.routerxLot$currentLotCode
        }}</el-descriptions-item>
      <el-descriptions-item :label="$t('messages.current_productName')">{{ lotInfo.productName }}</el-descriptions-item>
      <el-descriptions-item :label="$t('messages.jumpStaion_currentVersion')">{{
          lotInfo?.productModel?.version +
          ':' +
          lotInfo?.productModel?.productCode +
          ':' +
          lotInfo?.productModel?.productBigCategories +
          ':' +
          lotInfo?.productModel?.productVersion
        }}</el-descriptions-item>
      <el-descriptions-item :label="$t('messages.CurrentSite_i18')">{{
          lotInfo.routerxProcessConfig$name
        }}</el-descriptions-item>
    </el-descriptions>
    <div class="version-change">
      <div class="target-version">
        <div class="change-title">
          <div>{{$t('messages.versionComparison_i18')}}</div>
        </div>
        <el-select v-model="formData.newProductId" @change="getNewStationList">
          <el-option
            v-for="item in versionList"
            :key="item.id"
            :disabled="
              `${item.version}${item.productCode}` ==
              `${lotInfo?.productModel?.version}${lotInfo?.productModel?.productCode}`
            "
            :label="`${item.version}:${item.productCode}:${item.productBigCategories}${item.productVersion}`"
            :value="item.id"
          />
        </el-select>
      </div>
      <div class="station-version">
        <div class="change-title">{{$t('messages.productVersionSwitchText_i18')}}</div>
        <el-select v-model="formData.newProcessCode">
          <el-option
            v-for="item in newStationList"
            :key="item.code"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </div>
    </div>

    <!-- 直接生效复选框 -->
    <div
      style="display: flex; align-items: center; gap: 10px; margin-top: 20px; margin-bottom: 10px"
    >
      <div style="font-weight: bold">{{$t('messages.productVersionSwitchText1_i18')}}</div>
      <div><el-checkbox v-model="formData.immediate" @change="handleImmediateChange"></el-checkbox></div>
    </div>

    <div style="line-height: 25px; margin: 10px 0 5px 0">
      <div>
        {{$t('messages.productVersionSwitchText2_i18')}} {{ getStationName(this.formData.oldProcessCode, 'stationList')
        }}<span class="key-color">*</span>
      </div>
      <div v-if="!formData.immediate">
        {{$t('messages.productVersionSwitchText3_i18')}}{{ lotInfo?.productModel?.productBigCategories
        }}{{ lotInfo?.productModel?.productVersion }}{{$t('messages.productVersionSwitchText4_i18')}}{{
          formData.newVersion
        }}
      </div>
      <div v-else>
        {{$t('messages.productVersionSwitchText5_i18')}}<span class="key">{{ lotInfo.routerxProcessConfig$name }}</span
      >{{$t('messages.productVersionSwitchText6_i18')}}{{ formData.newVersion }}
      </div>
    </div>

    <!-- 站点下拉框（仅当不选择直接生效时显示） -->
    <el-select
      v-if="!formData.immediate"
      v-model="formData.oldProcessCode"
      :placeholder="$t('messages.productVersionSwitchText7_i18')"
      style="margin: 5px 0"
    >
      <el-option
        v-for="item in stationList"
        :key="item.code"
        :label="item.name"
        :value="item.code"
      />
    </el-select>

    <div class="change-instruction">
      <div class="instruction-box">
        <div>{{$t('messages.productVersionSwitchText8_i18')}}</div>
        <ul style="padding-left: 25px">
          <li v-if="!formData.immediate">
            {{$t('messages.productVersionSwitchText9_i18')}} {{ lotInfo?.productModel?.productBigCategories
            }}{{ lotInfo?.productModel?.productVersion }} {{$t('messages.Of_i18')}}
            <span class="key">{{
                getStationName(this.formData.oldProcessCode, 'stationList')
              }}</span>
            {{$t('messages.productVersionSwitchText10_i18')}}
          </li>
          <li v-else>{{$t('messages.productVersionSwitchText11_i18')}}</li>
          <li>
            <template v-if="!formData.immediate">{{$t('messages.Then_i18')}}</template>
            <template v-else>{{$t('messages.And_i18')}}</template>
            {{$t('messages.productVersionSwitchText14_i18')}} {{ formData.productBigCategories }}{{ formData.productVersion }} {{$t('messages.Of_i18')}}
            <span class="key">{{ getStationName(this.formData.newProcessCode) }}</span> {{$t('messages.productVersionSwitchText16_i18')}}
          </li>
          <li>
            {{$t('messages.productVersionSwitchText17_i18')}} {{ formData.productBigCategories
            }}{{ formData.productVersion }} {{$t('messages.productVersionSwitchText18_i18')}}
          </li>
        </ul>
      </div>
    </div>

    <el-dialog
      :title="$t('messages.productVersionSwitchText19_i18')"
      v-model="historyVisible"
      width="1200px"
      append-to-body
      class="history-dialog"
    >
      <div class="table-container">
        <el-table
          :data="tableData"
          border
          stripe
          class="compact-table"
          style="width: 100%"
          :empty-text="$t('messages.productVersionSwitchText20_i18')"
        >
          <el-table-column type="index" width="50" align="center" />
          <el-table-column :label="$t('messages.OriginalProduct/version_i18')" min-width="140">
            <template #default="{ row }">
              <div class="product-info">
                <span>{{ row.oldProductName }}</span
                >:
                <span class="product-version">{{ row.oldVersion }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.NewProduct/version_i18')" min-width="140">
            <template #default="{ row }">
              <div class="product-info">
                <span>{{ row.newProductName }}</span
                >:
                <span class="product-version">{{ row.newVersion }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SwitchSites_i18')" min-width="240">
            <template #default="{ row }">
              <div style="display: flex; flex-direction: column; gap: 5px">
                <el-tag size="small" effect="plain">{{$t('messages.CutOut_i18')}}: {{ row.oldProcessName }}</el-tag>
                <el-tag size="small" type="success" effect="plain"
                >{{$t('messages.CutInto_i18')}}: {{ row.newProcessName }}</el-tag
                >
              </div>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.fillTask_operator')" prop="createUser" width="90" />
          <el-table-column :label="$t('messages.SwitchTime_i18')" prop="gmtCreate" width="150" />
          <el-table-column :label="$t('messages.CancelSwitch_i18')" prop="gmtCreate" width="250">
            <template #default="{ row }">
              <div v-if="row.immediate">{{$t('messages.productVersionSwitchText21_i18')}}</div>
              <el-button v-else type="warning" @click="cancel(row.id)">{{$t('messages.CancelSwitch_i18')}}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="historyVisible = false">{{$t('messages.common_cancel')}}</el-button>
        </div>
      </template>
    </el-dialog>

    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="getHistoryData" style="float: left" link
        ><svg
          data-v-a34e77b5=""
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="lucide lucide-history h-4 w-4"
          aria-hidden="true"
        >
          <path data-v-a34e77b5="" d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
          <path data-v-a34e77b5="" d="M3 3v5h5"></path>
          <path data-v-a34e77b5="" d="M12 7v5l4 2"></path></svg>{{$t('messages.ViewHistory_i18')}}</el-button
        >
        <el-button @click="dialogVisible = false">{{ $t('messages.common_cancel') }}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import request from '@/utils/request.js'

export default {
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
      stationList: [],
      newStationList: [],
      versionList: [],
      tableData: [],
      modelId: undefined,
      historyVisible: false,
      formData: {
        immediate: false,
        oldProcessCode: '', // 初始化为空
      },
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
  },
  mounted() {
    this.getStationList()
    this.getVersionList()
    // 初始化切出站点为当前站点
    this.formData.oldProcessCode = this.lotInfo.routerxProcessConfig$code
  },
  methods: {
    //获取站点列表
    async getStationList() {
      const res = await currencyApi.currencyGet(
        `XLotProductVersionSwitchController/getOldStationList`,
        {
          lotId: this.lotInfo.id,
        },
      )
      this.stationList = res.data || []
      // 确保切出站点初始值为当前站点
      if (!this.formData.oldProcessCode) {
        this.formData.oldProcessCode = this.lotInfo.routerxProcessConfig$code
      }
    },
    getNewStationList(id) {
      currencyApi
        .currencyGet(`XLotProductVersionSwitchController/getNewStationList`, {
          lotId: this.lotInfo.id,
          newProductId: id,
          immediate: this.formData.immediate // 增加immediate参数
        })
        .then((res) => {
          this.changeVersion(id)
          this.newStationList = res.data || []
        })
    },
    // 处理直接生效复选框变化
    handleImmediateChange() {
      // 清空新站点选择
      this.formData.newProcessCode = '';

      // 如果已选择新版本，则重新加载站点列表
      if (this.formData.newProductId) {
        this.getNewStationList(this.formData.newProductId);
      }
    },
    //获取历史列表
    getVersionList() {
      currencyApi
        .currencyGet(
          `XLotProductVersionSwitchController/changeVersionList/${this.lotInfo['routerxLot$id']}`,
        )
        .then((res) => {
          this.versionList = res.data
        })
    },
    //获取站点名称
    getStationName(code, listName = 'newStationList') {
      if (!code) return `(${this.$t('messages.NotChosen_i18')})`
      const data = this[listName].find((item) => item.code === code)
      return data ? data.name : `(${this.$t('messages.NotChosen_i18')})`
    },
    //获取版本对应数据
    changeVersion(id) {
      const data = this.versionList.find((item) => item.id === id)
      if (data) {
        this.formData.newVersion = data.version
        this.formData.productBigCategories = data.productBigCategories
        this.formData.productVersion = data.productVersion
      } else {
        this.formData.newVersion = ''
        this.formData.productBigCategories = ''
        this.formData.productVersion = ''
      }
    },
    //获取历史信息
    getHistoryData() {
      currencyApi
        .currencyPost(`XLotProductVersionSwitchController/selectList`, {
          'lotId.EQ': this.lotInfo['routerxLot$id'],
        })
        .then((res) => {
          this.tableData = res.data || []
          this.historyVisible = true
        })
    },
    confirm() {
      if (!this.formData.newProductId) return this.$message.warning(this.$t('messages.productVersionSwitchText22_i18'))
      if (!this.formData.newProcessCode) return this.$message.warning(this.$t('messages.productVersionSwitchText23_i18'))

      // 当选择直接生效时，使用当前站点的code
      if (this.formData.immediate) {
        this.formData.oldProcessCode = this.lotInfo.routerxProcessConfig$code
      } else if (!this.formData.oldProcessCode) {
        return this.$message.warning(this.$t('messages.productVersionSwitchText7_i18'))
      }

      const data = {
        ...this.formData,
        productCode: this.lotInfo.productCode,
        lotId: this.lotInfo['routerxLot$id'],
        oldProductId: this.lotInfo.productModel.id,
      }

      currencyApi.currencyPost('XLotProductVersionSwitchController/save', data).then((res) => {
        this.dialogVisible = false
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.$emit('getList')
      })
    },
    cancel(id) {
      request({
        url: 'XLotProductVersionSwitchController/' + id,
        method: 'delete',
      }).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('messages.CancelledSuccessfully_i18'))
          this.getHistoryData()
        }
      })
    },
  },
}
</script>

<style scoped lang="less">
.version-change {
  display: flex;
  margin: 5px 0;
  justify-content: space-between;
  column-gap: 10px;
  > div {
    flex: 1;
  }
  .change-title {
    display: flex;
    justify-content: space-between;
    margin: 5px 0;
    font-weight: bold;
    > div {
      font-weight: bold;
    }
  }
}
.change-instruction {
  background-color: #f0f6ff;
  color: #5366df;
  .instruction-box {
    padding: 15px;
    .key {
      color: #354ad9;
      font-weight: bold;
    }
  }
}
.key-color {
  content: '*';
  color: red;
  margin-left: 4px;
}
</style>
<style lang="scss">
.product-version {
  .el-descriptions__body {
    background-color: #ddd;
    padding: 5px 10px;
  }
}
</style>
