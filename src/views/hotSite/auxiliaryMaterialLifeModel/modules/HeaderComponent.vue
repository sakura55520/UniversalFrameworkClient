<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData" @keyup.native.enter="submitSearch">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.LifespanModelName_I18')">
          <el-input
            v-trim
            v-model="formData.name"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.EquipmentCode_i18')">
          <el-input
            v-trim
            v-model="formData.equipmentCode"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.materialType')">
          <el-input
            v-trim
            v-model="formData.materialType"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.materialName')">
          <el-input
            v-trim
            v-model="formData.materialName"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')">
          <el-input
            v-trim
            v-model="formData.materialCode"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item :label="$t('messages.TypeLifespan_i18')">
          <el-select v-model="formData.lifeType" clearable style="width: 150px">
            <el-option
              v-for="(item, index) in lifeTypeList"
              :value="item.value"
              :label="item.label"
              :key="index"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitSearch">{{$t('messages.current_search')}}</el-button>
          <el-button @click="handleClear" style="margin-left: 10px">{{ $t('messages.current_clear') }}</el-button>
          <!-- <el-button v-permission="'hotSitehotSiteApplicationRecord_export_button'" @click="handleExport" style="margin-left: 10px;">导出</el-button> -->
          <!-- <UploadExcel :action="importUrl" :callback="getList" style="margin-left: 10px;">批量导入</UploadExcel>
          <el-button type="success" @click="exportFile()">模板下载</el-button> -->
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import * as Api from '@/api/hotSite/auxiliaryMaterialLifeModel'
import { importUrl, urlExport } from '@/api/batching/sourceMaterialInfo' //导入URL
import { downLoadExcel, formDataExportExcel } from '@/utils/exportExcel' // 模板下载
import UploadExcel from '@/components/File/UploadExcel' //导入组件
import { confirmExportExcel } from '@/utils/exportExcel' //导出方法

import { getSelecteDatas } from '@/utils/select' //字典接口

export default {
  components: {
    UploadExcel,
  },
  props: {
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true,
    },
    getList: {
      type: Function,
      required: true,
    },
    formData: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      importUrl, // 导入路径
      timeValue: [], //时间初始值
      selectMap: [], //下拉框数据源
      lifeTypeList: [],
    }
  },
  created() {
    getSelecteDatas('accyLifeType', this.lifeTypeList)
  },
  methods: {
    //查询
    submitSearch() {
      this.$parent.pageData.page = 1
      this.getList()
    },
    // 模板下载
    exportFile() {
      formDataExportExcel(this.urlDownload, {}).then((res) => {
        downLoadExcel(res, '单晶计划工单模板.xls')
      })
    },
    // 表单时间同步
    changeTime(val) {
      if (val && val.length === 2) {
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
      confirmExportExcel(url, {}, '辅材申请记录.xls', 'get')
    },
    handleClear() {
      this.changeParentData('formData', {})
      this.timeValue = []
    },
  },
}
</script>

<style scoped lang="less">
.headerStyle {
  margin-bottom: -8px;
}
</style>
