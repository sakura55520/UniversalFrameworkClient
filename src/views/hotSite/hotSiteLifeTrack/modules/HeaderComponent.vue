<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData" @keyup.native.enter="submitSearch">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.growthYield_equipmentCode')" prop="equipmentCode">
          <el-input v-trim v-model="formData.search_LIKE_equipmentCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialCode')" prop="materialCode">
          <el-input v-trim v-model="formData.search_LIKE_materialCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialDescription_i18')" prop="materialName">
          <el-input v-trim v-model="formData.search_LIKE_materialName" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.uniqueCode')" prop="uniqueCode">
          <el-input v-trim v-model="formData.search_LIKE_uniqueCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.print_batchNo')" prop="batchCode">
          <el-input v-trim v-model="formData.search_LIKE_batchCode" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.supplier')" prop="supplier">
          <el-input v-trim v-model="formData.search_LIKE_supplier" clearable/>
        </el-form-item>
        <el-form-item :label="$t('messages.MaterialStatus_i18')" dict-code="accessoriesStatus">
          <el-select v-model="formData.search_EQ_accessoryStatus" clearable prop="accessoryStatus" style="width: 200px">
            <el-option v-for="(item,index) in accessoriesStatusMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.UsageStatus_i18')">
          <el-select v-model="formData.search_EQ_status" clearable prop="status" style="width: 200px">
            <el-option v-for="(item,index) in useStatusMap" :key="index" :label="item.label" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.lifeMonitor_warningStatus')" dict-code="warnStatus">
          <el-select v-model="formData.search_EQ_warnStatus" clearable prop="warnStatus" style="width: 200px">
            <el-option v-for="(item,index) in warnStatusMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.ChangeTime_i18')"  prop="timeValue">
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
          <el-button v-permission="'hotSiteLifeTrack_export_button'" @click="handleExport" style="margin-left: 10px;">{{$t('messages.inventoryQuery_export_button')}}</el-button>
          <UploadExcel v-permission="'hotSiteLifeTrack_import_button'" :action="importUrl" :callback="getList" style="margin-left: 10px;">{{$t('messages.BatchImport_i18')}}</UploadExcel>
          <a :href="urlDownload" v-permission="'hotSiteLifeTrack_import_button'" class="download-template-excel"><i class="el-icon-download"/>{{$t('messages.DownloadImportTemplate_i18')}}</a>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import * as Api from "@/api/hotSite/hotSiteLifeTrack";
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
    },
    useStatusMap: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      importUrl: Api.importUrl, // 导入路径
      urlDownload: null,
      timeValue: [], //时间初始值
      selectMap: [], //下拉框数据源
      accessoriesStatusMap:[],
      warnStatusMap:[]

    }
  },
  async created() {
    getSelecteDatas('accessoriesStatus',this.accessoriesStatusMap)
    getSelecteDatas('warnStatus',this.warnStatusMap)
    let urlList = []
    await getSelecteDatas('importTemp', urlList)
    this.urlDownload = urlList.find(item => item.key == 'accessoryTemplate')?.value
  },
  methods: {
    //查询
    submitSearch() {
      this.$parent.pageData.page = 1
      this.getList()
    },
    // 表单时间同步
    changeTime(val) {
      if(val && val.length === 2) {
        this.formData.search_GTE_upperTime = val[0]
        this.formData.search_LTE_upperTime = val[1]
      } else {
        this.formData.search_GTE_upperTime = undefined
        this.formData.search_LTE_upperTime = undefined
      }
    },
    handleExport() {
      const url = `${Api.urlExport}` + '?' + querystring.stringify(this.formData)
      confirmExportExcel(url, {}, '辅材寿命跟踪.xls', "get")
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
