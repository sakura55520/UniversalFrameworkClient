<template>
  <div class="headerStyle">
    <el-form :inline="true" :model="formData" @keyup.native.enter="submitSearch">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.Module_i18')" dict-code="module">
          <el-select v-model="formData.search_EQ_area" clearable style="width: 200px">
            <el-option v-for="(item,index) in areaMap" :key="index" :label="item.name" :value="item.value"/>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.growthYield_equipmentCode')">
          <el-input v-trim v-model="formData.search_EQ_equipmentCode" clearable style="width: 200px"/>
        </el-form-item>
        <el-form-item :label="$t('messages.lifeMonitor_warningStatus')" dict-code="warnStatus">
          <el-select v-model="warnStatus" clearable @change="setFormWarnStatus" style="width: 200px">
            <el-option v-for="(item,index) in warnStatusMap" :key="index" :label="item.name" :value="item.name"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitSearch">{{$t('messages.current_search')}}</el-button>
          <el-button type="danger" @click="handleClear" style="margin-left: 10px;">{{ $t('messages.current_clear') }}</el-button>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import UploadExcel from '@/components/File/UploadExcel' //导入组件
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
  },
  data() {
    return {
      warnStatus:undefined,
      timeValue: [], //时间初始值
      selectMap: [], //下拉框数据源
      areaMap:[],
      warnStatusMap:[],
      accessoriesStatusMap:[],
    }
  },
  created() {
    getSelecteDatas('module',this.areaMap)
    getSelecteDatas('warnStatus',this.warnStatusMap)
    getSelecteDatas('accessoriesStatus',this.accessoriesStatusMap)

  },
  methods: {
    setFormWarnStatus(val){
      if(val === '已预警'){
        this.formData.search_GT_earlyWarningCount = 0
        this.formData.search_EQ_earlyWarningCount = undefined
      }else if(val === '未预警'){
        this.formData.search_GT_earlyWarningCount = undefined
        this.formData.search_EQ_earlyWarningCount = 0
      }else{
        this.formData.search_GT_earlyWarningCount = undefined
        this.formData.search_EQ_earlyWarningCount = undefined
      }
    },
    //查询
    submitSearch() {
      this.$parent.pageData.page = 1
      this.getList()
    },
    // 表单时间同步
    changeTime(val) {
      if(val && val.length === 2) {
        // this.$set(this.formData,'search_GTE_timeStart',val[0])
        // this.$set(this.formData,'search_LTE_timeEnd',val[1])
        this.formData.search_GTE_timeStart = val[0]
        this.formData.search_LTE_timeEnd = val[1]
      } else {
        // this.$set(this.formData,'search_GTE_timeStart',undefined)
        // this.$set(this.formData,'search_LTE_timeEnd',undefined)
        this.formData.search_GTE_timeStart = undefined
        this.formData.search_LTE_timeEnd = undefined
      }
    },
    handleClear(){
      this.changeParentData('formData', {})
      this.warnStatus = undefined
    }
  }
}
</script>

<style scoped lang="less">
.headerStyle{
  margin-bottom: -8px;
  }
</style>
