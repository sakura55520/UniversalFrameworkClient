<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData" @keyup.native.enter="submitSearch">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.growthYield_equipmentCode')">
          <el-input v-trim v-model="formData.search_EQ_equipmentCode" clearable placeholder="请输入"/>
        </el-form-item>
        <el-form-item :label="$t('messages.UniqueCodeFront_i18')">
          <el-input v-trim v-model="formData.search_EQ_uniqueCodeOld" clearable placeholder="请输入"/>
        </el-form-item>
        <el-form-item :label="$t('messages.UniqueCodeRear_i18')">
          <el-input v-trim v-model="formData.search_EQ_uniqueCode" clearable placeholder="请输入"/>
        </el-form-item>
        <el-form-item :label="$t('messages.changeRecord_changeTime')">
          <el-date-picker
            clearable
            v-model="timeValue"
            type="datetimerange"
            range-separator="-"
            :start-placeholder="$t('messages.startTime')"
            :end-placeholder="$t('messages.endTime')"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitSearch">{{$t('messages.current_search')}}</el-button>
          <el-button @click="handleClear" style="margin-left: 10px;">{{ $t('messages.current_clear') }}</el-button>
          <el-button v-permission="'hotSiteReplacementRecord_export_button'" @click="handleExport" style="margin-left: 10px;">{{$t('messages.inventoryQuery_export_button')}}</el-button>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteReplacementRecord'
import { importUrl, urlExport } from '@/api/batching/sourceMaterialInfo' //导入URL
import {downLoadExcel , formDataExportExcel} from "@/utils/exportExcel"; // 模板下载
import UploadExcel from '@/components/File/UploadExcel' //导入组件
import { confirmExportExcel } from '@/utils/exportExcel' //导出方法

export default {
  components: {
    UploadExcel
  },
  props: {
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true
    },
    getList: {
      type: Function,
      required: true
    },
    formData: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      importUrl, // 导入路径
      timeValue: [], //时间初始值
      selectMap: [], //下拉框数据源
    }
  },
  methods: {
    //查询
    submitSearch() {
      this.$parent.pageData.page = 1
      this.getList()
    },
    // 模板下载
    exportFile(){
      formDataExportExcel(this.urlDownload, {}).then(res => {
        downLoadExcel(res, '单晶计划工单模板.xls')
      })
    },
    // 表单时间同步
    changeTime(val) {
      if(val && val.length === 2) {
        // this.$set(this.formData,'search_GTE_replaceTime',val[0])
        // this.$set(this.formData,'search_LTE_replaceTime',val[1])
        this.formData.search_GTE_replaceTime = val[0]
        this.formData.search_LTE_replaceTime = val[1]
      } else {
        // this.$set(this.formData,'search_GTE_replaceTime',undefined)
        // this.$set(this.formData,'search_LTE_replaceTime',undefined)
        this.formData.search_GTE_replaceTime = undefined
        this.formData.search_LTE_replaceTime = undefined
      }
    },
    handleExport() {
      const url = `${Api.urlExport}` + '?' + querystring.stringify(this.formData)
      confirmExportExcel(url, {}, '辅材更换记录.xls', "get")
    },
    handleClear(){
      this.changeParentData('formData', {})
      this.timeValue = []
    }
  }
}
</script>

<style scoped lang="less">
.headerStyle{
  margin-bottom: -8px;
}
</style>
