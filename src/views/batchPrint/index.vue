<!--单据打印-->
<template>
  <div class="admin_wrapper">
    <el-form :inline="true" style="width: 100%">
      <div class="search-header-style">
        <div>
          <el-form-item>
            <el-radio-group
              v-model="printForm.printType"
              size="medium"
              @change="handlePrintTypeChange"
            >
              <el-radio-button v-for="(btn, index) in arrBtns" :label="btn.label" :key="index" />
            </el-radio-group>
            <!-- <el-button type="primary" icon="el-icon-printer"  @click="barcodePrint" >热场条码</el-button> -->
          </el-form-item>
        </div>
      </div>
    </el-form>
    <div class="admin-table-wrap">
      <div class="bp-bar">
        <el-form ref="print-form" :model="printForm" :rules="rules" inline>
          <el-form-item :label="$t('messages.PrintTemplate_i18')" prop="printModel">
            <el-select
              v-model="printForm.printModel"
              style="width: 200px"
            >
              <el-option v-for="(item, index) in printMouldList" :value="item" :key="index" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-checkbox
              v-show="associatedVisible"
              v-model="isAssociated"
              style="margin: 0 20px 0 21px"
              >{{$t('messages.AssociatedPrinting_i18')}}</el-checkbox
            >
          </el-form-item>
          <el-button type="primary" icon="el-icon-printer" @click="handlePrint">{{$t('messages.PrintAll_i18')}}</el-button>
          <el-button icon="el-icon-refresh-left" @click="handleClear">{{$t('messages.current_clear')}}</el-button>
        </el-form>
      </div>
      <div class="bp-bar">
        <el-alert
          v-for="(item, index) in successMsg"
          :key="index"
          v-show="!!item"
          :description="item"
          :closable="false"
          :title="$t('messages.PrintPrompt_i18')"
          type="success"
          show-icon
        />
        <el-alert
          v-for="(item, index) in errMsg"
          :key="index"
          v-show="!!item"
          :description="item"
          :closable="false"
          :title="$t('messages.PrintPrompt_i18')"
          type="error"
          show-icon
        />
      </div>
      <el-table
        :data="form"
        class="admin_table"
        border
        stripe
        fit
        highlight-current-row
        style="margin-bottom: 36px"
      >
        <el-table-column :label="calcCodeLabel" min-width="300">
          <template #default="scope">
            <input
              v-focus
              v-model="scope.row.code"
              @blur="formateToUpper(scope.$index, scope.row.code)"
              class="scanInput"
              @keyup.enter="enterCode"
              @input=";(successMsg = []), (errMsg = [])"
            />
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current__operate')" min-width="120">
          <template #default="scope">
            <el-button
              :disabled="!scope.row.code"
              class="table-rowBtn"
              type="text"
              @click="handlePreview(scope.row)"
              >{{$t('messages.pageConfig_preview')}}</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <div class="title-bar">{{$t('messages.PrintLog_i18')}}</div>
      <el-form ref="searchList" v-model="searchList" :inline="true">
        <div class="search-header-style">
          <el-form-item :label="calcCodeLabel"
            ><el-input v-model="searchList.search_LIKE_code" style="width: 200px" clearable
          /></el-form-item>
          <el-form-item :label="$t('messages.printTime_i18')">
            <el-date-picker
              v-model="dateTime"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="-"
              :start-placeholder="$t('messages.startTime')"
              :end-placeholder="$t('messages.endTime')"
            />
          </el-form-item>
          <el-form-item :label="$t('messages.Printer_i18')"
            ><el-input v-model="searchList.search_LIKE_createUser" style="width: 200px"
          /></el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchRows"><el-icon><Search /></el-icon>{{$t('messages.common_search')}}</el-button>
            <el-button icon="el-icon-refresh-left" @click="clearData">{{$t('messages.current_clear')}}</el-button>
          </el-form-item>
        </div>
      </el-form>
      <div class="admin-table-wrap">
        <el-table
          :data="tableList"
          border
          fit
          highlight-current-row
          class="admin_table"
          style="width: 100%"
        >
          <el-table-column type="index" width="50" />
          <el-table-column prop="code" :label="calcCodeLabel" width="" />
          <el-table-column prop="type" :label="$t('messages.PrintType_i18')" width="" />
          <el-table-column prop="createTime" :label="$t('messages.printTime_i18')" width="" />
          <el-table-column prop="createUser" :label="$t('messages.Printer_i18')" width="" />
        </el-table>

        <el-pagination
          :total="total"
          :current-page="currentPage"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          class="admin_pagination"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!--打印预览-->
    <el-dialog
      v-model="previewVisible"
      class="black-dialog print-dialog"
      :title="$t('messages.PrintPreview_i18')"
      top="0"
      width="900px"
    >
      <el-image v-for="(printSrc, index) in previewList" :src="printSrc" :key="index">
        <div slot="error" class="image-slot">
          <i class="el-icon-picture-outline" style="font-size: 40px"></i>
        </div>
      </el-image>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from './batchPrint'
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'

const defaultSearchList = {
  search_EQ_isSuccessful: true,
  search_EQ_isDelete: false,
  search_LIKE_code: '',
  search_LIKE_createUser: '',
}

export default {
  data() {
    return {
      printForm: {
        printType: '', // 打印类型
        printModel: '', // 打印模板
      },
      rules: {
        printModel: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
      },
      printMouldList: [],
      isAssociated: false, // 是否关联打印
      form: [{ code: '' }],
      arrBtns: [], // 打印类型list
      successMsg: [],
      errMsg: [],
      searchList: Object.assign({}, defaultSearchList),
      dateTime: [],
      tableList: [],
      currentPage: 1,
      pageSize: 10,
      total: 0,
      previewVisible: false,
      previewList: [],
      printNum: 1,
    }
  },
  computed: {
    associatedVisible() {
      return this.printForm.printType === '长晶棒头划线'
    },
    calcCodeLabel() {
      // const { printType } = this.printForm
      // if (printType === '热场条码' || printType === '余料打印') return this.$t( 'messages.ProductBatchNo_i18')
      // if (printType === '分选打印') return 'PP号'
      // if (printType === '无尘打印') return '托号'
      // if (printType === '返工打印') return '返工批次'
      // if (printType === '线边仓入库打印') return '入库单据号'
      return this.$t( 'messages.ProductBatchNo_i18')
    },
    computedSearchForm() {
      const dateTime = this.dateTime || []
      return {
        'code.LIKE': this.searchList.search_LIKE_code,
        'isSuccessful.EQ': this.searchList.search_EQ_isSuccessful,
        'createUser.LIKE': this.searchList.search_LIKE_createUser,
        'createTime.GE': dateTime[0],
        'createTime.LE': dateTime[1],
      }
    },
  },
  watch: {
    associatedVisible(visible) {
      if (!visible) this.isAssociated = false
    },
  },
  async created() {
    await getSelecteDatas('batchPrintBtnsMap', this.arrBtns) // 打印类型list
    if (!this.arrBtns || !this.arrBtns.length) return
    this.printForm.printType = this.arrBtns[0].label
    this.fetchData()
    this.fetchDocumentMould()
  },
  methods: {
    formateToUpper(index, val) {
      console.log('test', val)
      if (Object.prototype.toString.call(val).slice(8, -1) === 'String') {
        console.log(val.toLocaleUpperCase())
        let temp = val.toLocaleUpperCase()
        // this.$set(this.form, index, val)
        this.form[index].code = temp
      }
    },
    fetchData() {
      Api.fetchData(
        {
          rows: this.pageSize,
          page: this.currentPage,
          pageKey: '89d07ac0',
        },
        {
          ...this.computedSearchForm,
        }
      ).then((res) => {
        this.tableList = res.data
        this.total = parseInt(res.total)
      })
    },
    fetchDocumentMould() {
      Api.fetchDocumentMould(
        { pageKey: '2c9a682a' },
        { 'printType.EQ': this.printForm.printType }
      ).then((res) => {
        console.log(res.data, 'fhwofir')
        this.printMouldList = res.data.map((item) => item.documentMould)
      })
    },
    handlePrintTypeChange() {
      this.printForm.printModel = ''
      this.fetchDocumentMould()
      this.fetchData()
      // console.log(this.printForm.printType,"this.printForm.printType");
      let printNum = this.arrBtns.find(item => item.label == this.printForm.printType)?.extendValue
      this.printNum = printNum ? Number(printNum) : 1
    },
    enterCode() {
      var obj = { code: '' }
      this.form.push(obj)
    },
    handleClear() {
      this.form = [{ code: '' }]
      this.successMsg = []
      this.errMsg = []
    },
    handlePrint() {
      this.$refs['print-form'].validate((valid) => {
        if (valid) {
          const queryList = this.transform()
          if (!queryList.length) return this.$message.error(this.$t('messages.EnterLeastOneNumber_i18'))

          this.successMsg = []
          this.errMsg = []

          queryList.forEach((params) => {
            currencyApi
              .currencyPost('MesCommonPrintController/print', params)
              .then((res) => {
                if (res.code == 200) {
                  this.successMsg.push(`${this.$t('messages.batchNo')}：` + params.data?.code + `--${this.$t('messages.PrintSuccessful_i18')}`)
                } else {
                  this.errMsg.push(`${this.$t('messages.batchNo')}：` + params.data?.code + ' --' + res)
                }
              })
              .catch((err) => {
                console.log(err)
                this.errMsg.push(`${this.$t('messages.batchNo')}：` + params.data?.code + ' --' + err.exceptionMessage)
              })
          })
        }
      })
    },
    barcodePrint() {
      this.$refs['print-form'].validate((valid) => {
        if (valid) {
          const queryList = this.transform()
          if (!queryList.length) return this.$message.error(this.$t('messages.EnterLeastOneNumber_i18'))
          this.successMsg = []
          this.errMsg = []

          queryList.forEach((params) => {
            currencyApi
              .currencyPost('MesCommonPrintController/print', params)
              .then((res) => {
                if (res.code == 200) {
                  this.successMsg.push(`${this.$t('messages.SingleCrystal/segmentNumber_i18')}：` + params.data?.code + `--${this.$t('messages.PrintSuccessful_i18')}`)
                } else {
                  this.errMsg.push(`${this.$t('messages.SingleCrystal/segmentNumber_i18')}：` + params.data?.code + ' --' + err.message)
                }
              })
              .catch((err) => {
                this.errMsg.push(`${this.$t('messages.SingleCrystal/segmentNumber_i18')}：` + params.data?.code + ' --' + err.message)
              })
          })
        }
      })
    },
    transform() {
      return this.form.reduce((acc, cur) => {
        if (cur.code) {
          acc.push({
            data: {
              documentMould: this.printForm.printModel,
              code: cur.code
            }, // 晶段编号
            type: 1, // 是否预览
            printNum: this.printNum, // 打印份数
            documentMould: this.printForm.printModel,
          })
        }
        return acc
      }, [])
    },
    handlePreview(row) {
      this.$refs['print-form'].validate((valid) => {
        if (valid) {
          const { code } = row
          if (!code) return this.$message.error(this.$t('messages.PleaseEnterNumber_i18'))
          this.previewList = []
          currencyApi
            .currencyPost('MesCommonPrintController/printShow', {
              data: {
                documentMould: this.printForm.printModel,
                code,
              },
              type: 1,
              printNum: this.printNum,
              documentMould: this.printForm.printModel,
            })
            .then((res) => {
              console.log(res)
              if (!res.data) return this.$message.error(this.$t('messages.transferPrintRule_i18'))
              if (Array.isArray(res.data) && res.data.length) {
                this.previewVisible = true
                this.previewList = res.data
              }
            })
        }
      })
    },
    handleDelete(row) {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      })
        .then(() => {
          Api.deleteData(row.id).then((res) => {
            this.$message({ type: 'success', message: this.$t('messages.current_page_del_success') })
            this.fetchData()
          })
        })
        .catch(() => {
          this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
        })
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
    },
    clearData() {
      this.searchList = Object.assign({}, defaultSearchList)
      this.searchRows()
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
  directive: {
    focus: {
      inserted: function (el) {
        el.focus()
      },
    },
  },
}
</script>

<style lang="scss" scoped>
.search-header-style {
  padding-left: 8px;
}
.scanInput {
  background-color: #fff;
  background-image: none;
  border-radius: 4px;
  border: 1px solid #bfcbd9;
  box-sizing: border-box;
  color: #1f2d3d;
  font-size: inherit;
  line-height: 1;
  outline: 0;
  padding: 3px 10px;
  height: 2.5em;
  transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  display: inline-block;
  width: 98%;
  margin: 10px 0;
}
.bp-bar {
  margin-bottom: 12px;
  .el-button--default {
    color: #409eff;
  }
  ::v-deep .el-alert__description {
    white-space: pre-wrap;
  }
}
</style>
