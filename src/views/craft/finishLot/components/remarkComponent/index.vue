<template>
  <h3 style="font-weight: bold">{{$t('messages.ProductionRemark_i18')}}</h3>
  <div class="remark-list">
      <div style="margin-top: 10px">
          <div style="width: 70px">{{$t('messages.SiteRemark_i18')}}</div>
          <el-table
            max-height="250px"
            style="width: 100%"
            :data="stationRemarkList"
            auto-fit-column
            border
            stripe
            fit
          >
            <el-table-column type="index" width="60"/>
            <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
            <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
          </el-table>
      </div>
      <div style="margin-top: 10px">
          <div style="width: 70px">{{$t('messages.BatchRemark_i18')}}</div>
          <el-table
            max-height="200px"
            style="width: 100%"
            :data="lotRemarkList"
            auto-fit-column
            border
            stripe
            fit
          >
            <el-table-column type="index" width="60"/>
            <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
            <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
          </el-table>
      </div>
  </div>
  <el-dialog v-model="dialogVisible" :title="titleMap[dialogTitle]" width="500" align-center>
    <el-form :model="saveFromData" ref="saveFrom" label-width="80px">
      <el-form-item :label="$t('messages.Theme_i18')" prop="theme">
        <el-input disabled v-model="saveFromData.theme" size="large" clearable />
      </el-form-item>
      <el-form-item :label="$t('messages.Content_i18')" prop="value">
        <el-input disabled type="textarea" v-model="saveFromData.value" size="large" clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {
  props: ['currencyApi', 'elementPlus'],
  data() {
    return {
      saveFromData: {},
      rules: {
        theme: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        value: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      },
      dialogVisible: false,
      titleMap: {
        create: this.$t('messages.common_add'),
        update: this.$t('messages.edit'),
        view: this.$t('messages.filedRole_seach'),
      },
      dialogTitle: 'create',
      dialogStatus: '',
      stationRemarkList: [],
      lotRemarkList: [],
      deleteList1: [],
      deleteList2: [],
      selectedRemarkList: '',
      selectedRemarkIndex: '',
      // stationRemarkData: '无'
    }
  },
  methods: {
    valueGet(key) {
      const stationRemarkList = this.stationRemarkList.filter((item) => item.edit || !item.id)
      const lotRemarkList = this.lotRemarkList.filter((item) => item.edit || !item.id)
      return JSON.stringify({
        stationRemarkList: stationRemarkList.concat(this.deleteList1),
        lotRemarkList: lotRemarkList.concat(this.deleteList2),
        lotInfo: this.lotInfo,
      })
    },
    valueSet(value) {
      try {
        this.stationRemarkList = value.stationRemarkList || []
        this.lotRemarkList = value.lotRemarkList || []
      } catch (error) {
        console.log(error)
      }
    },
    async valueRule() {
      return true
    },
    seachFrom() {
      try {
        // this.execute('xxx','1',{}).then(res => {
        //   this.tableData = res.data
        //   this.total = res.total || 0
        // })
      } catch (error) {
        console.log(error)
      }
    },
    handleEdit(list, index, row) {
      this.saveFromData = JSON.parse(JSON.stringify(row))
      this.dialogTitle = 'view'
      this.dialogVisible = true
      this.selectedRemarkList = list
      this.selectedRemarkIndex = index
      this.$nextTick(() => {
        this.$refs['saveFrom'].clearValidate()
      })
    },
    fetchData() {
      try {
        if (!this.lotInfo) return
        const params = {
          ['productModelId']: this.lotInfo.routerxLot$productId,
          ['processId']: this.lotInfo.routerxProcessConfig$id,
          lotId: this.lotInfo.routerxLot$currentLotCode,
          routeId: this.lotInfo.routerxRouterConfig$id,
        }
        this.currencyApi.currencyGet('BizStationController/getRemark', params).then((res) => {
          this.stationRemarkList = res.data
        })
        const params1 = {
          ['lotId.EQ']: this.lotInfo.routerxLot$currentLotCode,
        }
        this.currencyApi
          .currencyPost('GeneralController/selectList?pageKey=80c6d06f', params1)
          .then((res) => {
            this.lotRemarkList = res.data
          })
      } catch (error) {
        console.error('获取数据失败:', error)
      }
    },
  },
  mounted() {
    this.fetchData()
    this.seachFrom()
  },
}
</script>
<style lang="scss" scoped>
.remark-list {
  width: 100%;
  height: 100%;
  color: black;
  background: #fff;
  .line {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 5px;
    .tags {
      display: flex;
      gap: 5px;
      align-items: center;
    }
    .tag {
      cursor: pointer;
    }
  }
}
</style>