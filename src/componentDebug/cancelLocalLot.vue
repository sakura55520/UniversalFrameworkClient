<template>
  <el-dialog v-model="dialogVisible" title="取消本地批次" width="1000px" destroy-on-close>
    <el-form ref="saveForm" :model="saveForm" :rules="rules" inline>
      <el-form-item :label="$t('messages.LotCode_i18')">
        <el-input v-model="lotCode" placeholder="搜索批次编码" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchData">{{$t('messages.current_search')}}</el-button>
      </el-form-item>
      <el-form-item style="width: 100%" label-width="0px" prop="batch">
        <el-table
          style="width: 100%"
          :data="localLotList"
          border
          max-height="300px"
          stripe
          fit
          highlight-current-row
          class="admin_table"
        >
          <el-table-column width="60">
            <template #default="{ row }">
              <el-radio v-model="saveForm.batch" :label="row">
                <span class="el-radio__label"> </span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column type="index" width="60" />
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" min-width="140px" />
          <el-table-column prop="orderCode" label="工单" min-width="120px" />
          <el-table-column prop="productCode" :label="$t('messages.productNo')" min-width="120px" />
          <el-table-column prop="routeName" :label="$t('messages.Process_Route')" min-width="120px" />
          <el-table-column prop="startProcessCodeName" label="起始站点" min-width="120px" />
          <el-table-column prop="endProcessCodeName" label="结束站点" min-width="120px" />
          <el-table-column prop="num" :label="$t('messages.cellQuantity')" min-width="100px" />
          <el-table-column prop="status" :label="$t('messages.current_status')" min-width="100px" :formatter="formatStatus" />
          <el-table-column prop="blockId" label="晶棒编码" min-width="140px" />
        </el-table>
      </el-form-item>
      <el-pagination
        style="margin-top: 10px"
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 30, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
      <el-form-item style="margin-top: 20px" label="取消原因" prop="reason">
        <el-select v-model="saveForm.reason" filterable style="width: 300px">
          <el-option
            v-for="(item, index) in reasonList"
            :key="index"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveConfirm"> 确定 </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      searchList: {},
      saveForm: {},
      dialogVisible: false,
      lotTypeList: [],
      statusList: [],
      localLotList: [],
      total: 0,
      currentPage: 1,
      pageSize: 10,
      lotCode: null,
      reasonList: [],
      rules: {
        batch: [{ required: true, message: '必填项', trigger: 'blur' }],
        reason: [{ required: true, message: '必填项', trigger: 'blur' }],
      },
    }
  },
  methods: {
    valueGet(key) {
      return this.saveForm
    },
    valueSet(value) {
      if (!value) {
        this.saveForm = {}
      } else {
        this.saveForm = value
      }
      this.dialogVisible = true
    },
    async saveConfirm() {
      let valid = await this.$refs.saveForm.validate().catch(() => {})
      if (valid) {
        let batchRes = await this.currencyApi.currencyGet(`BizLotController/lot/pageV1`, {
          parentId: 0,
          blockId: this.saveForm.batch.blockId,
        })
        let message = '<div>请确认以下批次将被取消:</div>'
        batchRes?.data?.records?.forEach((item) => {
          message += `<div>${item?.lotCode?.code}</div>`
        })
        await this.$confirm(message, '提示', {
          confirmButtonText: this.$t('messages.common_confirm'),
          cancelButtonText: this.$t('messages.common_cancel'),
          type: 'warning',
          dangerouslyUseHTMLString: true,
        })
        this.saveForm.batch.reason = this.saveForm.reason
        this.currencyApi
          .currencyPost(`LocalProductionBatchController/cancel`, this.saveForm.batch)
          .then((res) => {
            this.dialogVisible = false
            this.$message.success('取消成功')
            this.getList()
          })
      }
    },
    formatType(val) {
      const matched = this.lotTypeList.find((item) => item.value == val)
      return matched ? matched.label : val
    },
    formatStatus(row, column, val) {
      const matched = this.statusList.find((item) => item.value == val)
      return matched ? matched.label : val
    },
    searchData() {
      this.currentPage = 1
      this.fetchData()
    },
    fetchData() {
      let data = {
        pageKey: 'c57439c4',
        'status.EQ': 1,
      }
      if (this.lotCode) data['lotCode.LIKE'] = this.lotCode
      this.currencyApi
        .currencyPost(
          `/GeneralController/selectPage?rows=${this.pageSize}&page=${this.currentPage}&pageKey=c57439c4`,
          data
        )
        .then((res) => {
          this.localLotList = res.data || []
          this.total = res.total || 0
        })
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
  },
  mounted() {
    this.getSelecteDatas('localCancelReason', this.reasonList)
    this.getSelecteDatas('LocalProductionType', this.lotTypeList)
    this.getSelecteDatas('localBatchStatus', this.statusList)
    this.fetchData()
  },
}
</script>
<style lang="less" scoped>
</style>