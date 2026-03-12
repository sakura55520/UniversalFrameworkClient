<template>
  <div class="container">
    <div class="topContain">
      <el-form :inline="true" :model="searchForm" class="demo-form-inline">
        <el-form-item label="logCode">
          <el-input v-model="searchForm.serialId" placeholder="logCode"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="getPassPointHistory">{{$t('messages.current_search')}}</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="mainContain">
      <el-tabs v-model="tabsName" tabPosition="left" class="leftContain" @tab-click="clickTab">
        <el-tab-pane
          v-for="item in processList"
          :key="item.id"
          :label="item.processName"
          :name="`${item.lotId},${item.processId},${item.id}`"
        ></el-tab-pane>
      </el-tabs>
      <div class="rightContain">
        <el-radio-group v-model="formType" class="formTypeContain" @input="getPassPointHistory">
          <!-- <el-radio :label="1">进站表单</el-radio>
          <el-radio :label="2">出站表单</el-radio> -->
          <el-radio :value="0">{{ $t('messages.Instation_form') }}</el-radio>
          <el-radio :value="1">{{ $t('messages.outStation_form') }}</el-radio>
          <!-- <el-radio :label="3">量测表单</el-radio> -->
        </el-radio-group>
        <div class="formBtnContain">
          <el-form
            :inline="true"
            :model="formData"
            class="demo-form-inline formContain"
            label-width="200px"
          >
            <el-form-item v-for="item in formDetailInfo" :key="item.field" :label="item.alias">
              <el-input v-model="item.value"></el-input>
            </el-form-item>
          </el-form>
          <div class="btnContain">
            <el-button type="danger" @click="deleteData">{{
              $t('messages.common_delete')
            }}</el-button>
            <el-button type="primary" @click="submitData">{{
              $t('messages.common_update')
            }}</el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import * as Api from '@/api/maintainSystem/passPointData'
export default {
  components: {},
  props: {},
  data() {
    return {
      searchForm: {
        // serialId:'RP253P111J24G0102'
        serialId: '',
      },
      tabsName: '',
      formType: 0,
      processList: [],
      formDetailInfo: [],
      formData: {},
    }
  },
  computed: {},
  watch: {},
  created() {},
  mounted() {},
  methods: {
    getPassPointHistory() {
      let operations = null
      if (this.formType == 0) {
        operations = 'IN_STATION'
      } else {
        operations = 'OUT_STATION'
      }
      if (!this.searchForm.serialId) {
        // return this.$message.warning('请输入lotId/logCode')
        return this.$message.warning(this.$t('messages.inputLogCode'))
      }
      Api.getPassPointHistoryAsync(this.searchForm.serialId, { operations: operations }).then(
        (res) => {
          if (res.code == 200) {
            if (res.data && res.data.length > 0) {
              const temp = []
              res.data.forEach((el) => {
                if (el.logEntities && el.logEntities.length > 0) {
                  temp.push(...el.logEntities)
                }
              })
              this.processList = temp
              // 默认取第一个
              if (temp && temp.length > 0) {
                this.tabsName = `${temp[0].lotId},${temp[0].processId},${temp[0].id}`
                this.clickTab()
              }
            }
          }
        },
      )
    },
    clickTab(val) {
      const temp = this.tabsName.split(',')
      if (temp.length > 2) {
        this.lotId = temp[0]
        this.processId = temp[1]
        this.getFormData()
      } else {
        this.$message.warning(this.$t('messages.lackLotId'))
        return
      }
    },
    getFormData() {
      Api.getFormDataAsync(this.processId, this.lotId, this.formType).then((res) => {
        // Api.getFormDataAsync(481,515,1).then(res => {
        if (res.code == 200) {
          this.formDetailInfo = res.data.widgetList || []
          this.formData = res.data
        }
      })
    },
    submitData() {
      if (!this.processId) {
        return this.$message.warning(this.$t('messages.lackProcessId'))
      }
      if (!this.lotId) {
        return this.$message.warning(this.$t('messages.lackLotId'))
      }
      if (!this.formType && this.formType !== 0) {
        return this.$message.warning(this.$t('messages.lackFormType'))
      }
      if (!this.formData) {
        return this.$message.warning(this.$t('messages.lackFormData'))
      }
      Api.submitFormDataAsync(this.processId, this.lotId, this.formType, this.formData).then(
        (res) => {
          // Api.submitFormDataAsync(481,515,1, this.formDetailInfo).then(res => {
          if (res.code == 200) {
            this.$message.success(this.$t('messages.updateSuccess'))
            this.getFormData()
          }
        },
      )
    },
    deleteData() {
      if (!this.processId) {
        return this.$message.warning(this.$t('messages.lackProcessId'))
      }
      if (!this.lotId) {
        return this.$message.warning(this.$t('messages.lackLotId'))
      }
      if (!this.formType && this.formType !== 0) {
        return this.$message.warning(this.$t('messages.lackFormType'))
      }
      Api.deleteFormDataAsync(this.processId, this.lotId, this.formType).then((res) => {
        if (res.code == 200) {
          this.$message.success(this.$t('messages.current_page_del_success'))
          this.getFormData()
        }
      })
    },
    resetForm() {
      ;(this.searchForm = {
        serialId: '',
      }),
        (this.tabsName = ''),
        (this.formType = 0),
        (this.processList = []),
        (this.formDetailInfo = []),
        (this.formData = {})
    },
  },
}
</script>

<style scoped lang="less">
.container {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: white;
  padding: 10px 6px;
  display: flex;
  flex-direction: column;
  .topContain {
    height: 50px;
    width: 100%;
    border-bottom: 1px solid lightgray;
  }
  .mainContain {
    flex: 1;
    width: 100%;
    height: calc(100% - 50px);
    display: flex;
  }
  .leftContain {
    min-width: 100px;
    height: 100%;
    overflow: auto;
  }
  .rightContain {
    flex: 1;
    display: flex;
    flex-direction: column;
    // height: 100%;
    .formTypeContain {
      border-bottom: 1px solid lightgray;
      padding: 10px;
      width: 100%;
      height: 40px;
    }
    .formBtnContain {
      width: 100%;
      height: calc(100% - 40px);
      .formContain {
        width: 100%;
        height: calc(100% - 40px);
        // overflow: scroll;
        overflow: auto;
      }
      .btnContain {
        height: 50px;
        width: 100%;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        padding-right: 30px;
        border-top: 1px solid lightgray;
      }
    }
  }
}
</style>
