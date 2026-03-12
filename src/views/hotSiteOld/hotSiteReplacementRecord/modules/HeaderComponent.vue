<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.craft_productFormula_header_eqpCode')">
          <el-input v-trim v-model="formData['table.equipment_code.EQ']" clearable :placeholder="$t('messages.sys_placeholder_input')"/>
        </el-form-item>
        <!-- <el-form-item :label="$t('messages.UniqueCodeFront_i18')">
          <el-input v-trim v-model="formData.search_EQ_uniqueCodeOld" clearable placeholder="$t('messages.sys_placeholder_input')"/>
        </el-form-item>
        <el-form-item :label="$t('messages.UniqueCodeRear_i18')">
          <el-input v-trim v-model="formData.search_EQ_uniqueCode" clearable placeholder="$t('messages.sys_placeholder_input')"/>
        </el-form-item>-->
        <el-form-item :label="$t('messages.changeRecord_changeTime')">
          <el-date-picker
            clearable
            v-model="timeValue"
            type="datetimerange"
            range-separator="-"
            value-format="YYYY-MM-DD HH:mm:ss"
            @change="changeTime"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitSearch">{{$t('messages.sys_button_Search')}}</el-button>
          <!-- <el-button @click="handleClear" style="margin-left: 10px;">清空</el-button> -->
          <!-- <el-button @click="handleExport" style="margin-left: 10px;">导出</el-button> -->
          <export-file :href="handleExport()" :before-export="beforeExport" :buttonText="$t('messages.sys_button_Export')" :excel-file-name="'ChangeMaterialRecord.xlsx'" style="margin-left: 10px;"/>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import UploadExcel from '@/components/File/UploadExcel' //导入组件
import * as Api from '@/api/hotSite/hotSiteReplacementRecord'
import ExportFile from '@/components/File/ExportFile'
import querystring from 'querystring'
export default {
  components: {
    UploadExcel,
    ExportFile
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
  computed: {
    computedSearchForm() {
      return {
        ...this.formData
      }
    }
  },
  data() {
    return {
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
    // 表单时间同步
    changeTime(val) {
      if(val && val.length === 2) {
        this.formData['table.operator_time.GE'] = val[0]
        this.formData['table.operator_time.LE'] = val[1]
      } else {
        this.formData['table.operator_time.GE'] = undefined
        this.formData['table.operator_time.LE'] = undefined
      }
    },
    handleExport() {
      return Api.urlExport + '?' + querystring.stringify(this.computedSearchForm)
    },
    handleClear(){
      this.changeParentData('formData', {})
      this.timeValue = []
    },
    beforeExport() {
      return new Promise((resolve, reject) => {
        // if (!this.dateTime || !this.dateTime.length) {
        //   this.$message.error('请选择时间')
        //   return reject(false)
        // }
        resolve(true)
      })
    },
  }
}
</script>

<style scoped lang="less">
.headerStyle{
  margin-bottom: -8px;
}
</style>
