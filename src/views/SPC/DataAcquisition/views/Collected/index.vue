<template>
  <div class="collectedTableContain">
    <!-- 已采集 -->
    <div class="topTableContain">
      <div class="operationContain">
        <el-input
          v-model="parameterNameOrVid"
          size="small"
          style="max-width: 200px"
          :placeholder="t('messages.parameter_i18')"
          class="input-with-select"
        >
          <template #append>
            <el-button :icon="Search" @click="searchBottomData" />
          </template>
        </el-input>
      </div>
      <el-table
        :data="tableData"
        auto-fit-column
        class="admin_table"
        height="240px"
        border
        stripe
        fit
        highlight-current-row
      >
        <el-table-column type="index" width="50" fixed />
        <el-table-column prop="trace" label="Trace" />
        <el-table-column prop="vid" label="VID" />
        <el-table-column prop="parameter" :label="t('messages.crystalReport_mcltResistOxygenMonitoring_parameters')" />
        <el-table-column prop="description" :label="t('messages.rerunTask_description')" />
        <el-table-column prop="paramType" :label="t('messages.ParameterType_i18')" />
        <el-table-column prop="unit" :label="t('messages.unitName')" />
        <el-table-column prop="dataType" :label="t('messages.DataType_i18')" />
        <el-table-column prop="EQP" label="EQP" />
        <el-table-column :label="t('messages.current__operate')" fixed="right" width="80px">
          <template #default="scope">
            <el-button link type="danger" @click="deleteItem(scope.row)">{{t('messages.sys_button_Delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination style="margin-top: 10px;" :changePageData="changePageData" :pageData="pageData" />
    </div>
    <div class="bottomTableContain"></div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watch, toRefs } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import Pagination from '../../components/indexPageSize.vue'
import * as Api from '../../api/planParamInfo'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
const props = defineProps({
  moduleIds: {
    type: Array,
    default: () => {
      return []
    },
  },
})
const tableData = ref([])
const parameterNameOrVid = ref('')
const pageData = ref({
  page: 1,
  size: 10,
  total: 0,
})
const sourceData = ref({})
const getCollectedPlanList = () => {
  const params = {
    page: pageData.value.page,
    rows: pageData.value.size,
  }
  const serachData = {
    moduleIds: props.moduleIds,
    parameterNameOrVid: parameterNameOrVid.value,
    paramConfigType: 'process',
  }
  //获取采集列表
  Api.searchPlan(params, serachData).then((res) => {
    if (res.code === 200 && res.data) {
      // tableData.value = res.data.content || []
      // pageData.value.total = res.data.totalSize
      tableData.value = res.data || []
      pageData.value.total = res.total
    }
  })
}
const deleteItem = (row) => {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), 'Warning', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteTracePlan(row).then((res) => {
        if (res?.code == 200) {
          ElMessage({
            type: 'success',
            message: t('messages.current_page_del_success'),
          })
          getCollectedPlanList()
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('messages.current_page_del_clear'),
      })
    })
}
onMounted(() => {
  // getCollectedPlanList()
})
const changePageData = (key, value) => {
  pageData.value[key] = value
  getCollectedPlanList()
}
const searchBottomData = () => {
  pageData.value.page = 1
  getCollectedPlanList()
}
defineExpose({
  getCollectedPlanList,
})
</script>

<style lang="less" scoped>
.collectedTableContain {
  flex: 1;
}
.topTableContain {
}
.bottomTableContain {
}
.operationContain {
  padding: 10px;
  display: flex;
  flex-wrap: wrap;
  .btnContain {
    padding: 5px;
    margin-left: 20px;
  }
}
</style>
