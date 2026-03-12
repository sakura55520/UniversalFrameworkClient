<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData" @keyup.native.enter="submitSearch">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.ApplicationNumber_i18')">
          <el-input v-trim v-model="formData.search_EQ_code" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.fillTask_equipmentNo')">
          <el-input v-trim v-model="formData.search_EQ_equipmentCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input v-trim v-model="formData.search_EQ_materialCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_status')">
          <el-select v-model="formData.search_EQ_status" clearable style="width: 100px;">
            <el-option v-for="(item, index) in statusList" :value="item.value" :label="item.label" :key="index"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ApplicationTime_i18')">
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
          <el-button v-permission="'hotSitehotSiteApplicationRecord_export_button'" @click="handleExport" style="margin-left: 10px;">{{$t('messages.inventoryQuery_export_button')}}</el-button>
          <!-- <UploadExcel :action="importUrl" :callback="getList" style="margin-left: 10px;">批量导入</UploadExcel>
          <el-button type="success" @click="exportFile()">模板下载</el-button> -->
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/hotSiteApplicationRecord'
import { importUrl, urlExport } from '@/api/batching/sourceMaterialInfo' //导入URL
import {downLoadExcel , formDataExportExcel} from "@/utils/exportExcel"; // 模板下载
import UploadExcel from '@/components/File/UploadExcel' //导入组件
import { confirmExportExcel } from '@/utils/exportExcel' //导出方法

import { getSelecteDatas } from '@/utils/select' //字典接口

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
      statusList: [
        { value: 0, label: '待出库' },
        { value: 1, label: '已出库' },
        { value: 2, label: '已取消' },
        { value: 3, label: '已拒绝' },
      ]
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
        // this.$set(this.formData,'search_GTE_gmtCreate',val[0])
        // this.$set(this.formData,'search_LTE_gmtCreate',val[1])
        this.formData.search_GTE_gmtCreate = val[0]
        this.formData.search_LTE_gmtCreate = val[1]
      } else {
        // this.$set(this.formData,'search_GTE_gmtCreate',undefined)
        // this.$set(this.formData,'search_LTE_gmtCreate',undefined)
        this.formData.search_GTE_gmtCreate = undefined
        this.formData.search_LTE_gmtCreate = undefined
      }
    },
    handleExport() {
      const url = `${Api.urlExport}` + '?' + querystring.stringify(this.formData)
      confirmExportExcel(url, {}, '辅材申请记录.xls', "get")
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
