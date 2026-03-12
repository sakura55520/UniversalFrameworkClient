<template>
  <div class="innerTopTableContain">
    <el-tabs v-model="paramConfigType" @tab-change="searchTopData">
      <el-tab-pane :label="t('messages.measdata_model_menu')" name="measure"> </el-tab-pane>
      <el-tab-pane :label="t('messages.peocessParamModel_menu')" name="process"> </el-tab-pane>
    </el-tabs>
    <!-- 未采集 -->
    <div class="topTableContain">
      <div class="operationContain">
        <el-input
          v-model="parameterNameOrVid"
          size="small"
          style="max-width: 200px"
          class="input-with-select"
        >
          <template #append>
            <el-button :icon="Search" @click="searchTopData" />
          </template>
        </el-input>
        <div class="btnContain">
          <el-button size="default" type="warning">{{t('messages.ImportCSV_i18')}}</el-button>
          <el-button
            size="default"
            type="primary"
            :disabled="!selectedData.length"
            @click="addBatchData"
            >{{t('messages.AddDataAcquisitionPlan_i18')}}</el-button
          >
          <el-button size="default" type="primary" @click="addParamsItem">{{t('messages.common_add')}}</el-button>
          <!-- <el-button size="default" type="danger">删除参数</el-button> -->
        </div>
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
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="index" width="50" fixed /> -->
        <el-table-column type="selection" width="55" fixed />
        <el-table-column prop="variableId" label="VID" />
        <el-table-column prop="parameterName" :label="t('messages.parameter_i18')" />
        <el-table-column prop="description" :label="t('messages.current_description')" />
        <el-table-column prop="parameterTypeName" :label="t('messages.ParameterType_i18')" />
        <el-table-column prop="dataType" :label="t('messages.DataType_i18')" />
        <el-table-column prop="EQP" label="EQP" />
        <el-table-column :label="t('messages.current__operate')" fixed="right" width="220px">
          <template #default="scope">
            <el-button link type="primary" @click="addItemData(scope.row)">{{t('messages.AddDataAcquisitionPlan_i18')}}</el-button>
            <el-button link type="primary" @click="editItemData(scope.row)">{{t('messages.edit')}}</el-button>
            <el-button link type="danger" @click="deleteItem(scope.row)">{{t('messages.delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination style="margin-top: 10px;" :changePageData="changePageData" :pageData="pageData" />
    </div>
    <div class="bottomTableContain"></div>
    <AddCollectionPlan v-model:dialogVisible="dialogVisible" :paramsTableData="paramsTableData" />
    <AddParamsDialog
      v-model:dialogVisible="paramsDialogVisible"
      :dataType="dataType"
      :paramType="paramType"
      :showFlagItemMap="showFlagItemMap"
      :sourceData="sourceData"
      @searchTopData="fetchTopData"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watch, toRaw } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage, collapseItemProps } from 'element-plus'
import Pagination from '../../components/indexPageSize.vue'
import AddCollectionPlan from './AddCollectionPlan.vue'
import AddParamsDialog from './AddParams.vue'
import * as Api from '../../api/service'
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
const paramConfigType = ref('measure')
const parameterNameOrVid = ref('')
const pageData = ref({
  page: 0,
  size: 10,
  total: 0,
})
const dialogVisible = ref(false)
const paramsDialogVisible = ref(false)
const dataType = ref([])
const dataTypeData = ref([])
const paramType = ref([])
const paramsTableData = ref([])
const selectedData = ref([])
const showFlagItemMap = ref([
  {
    id: 0,
    value: true,
    name: t('messages.sys_$confirm_confirm'),
  },
  {
    id: 1,
    value: false,
    name: t('messages.sys_$confirm_cancel'),
  },
])
const sourceData = ref({})
const handleSelectionChange = (val) => {
  selectedData.value = val
  paramsTableData.value = val.map((el) => toRaw(el))
}
const addBatchData = () => {
  dialogVisible.value = true
}
const addItemData = (row) => {
  paramsTableData.value = JSON.parse(JSON.stringify([row]))
  dialogVisible.value = true
}
const editItemData = (row) => {
  sourceData.value = JSON.parse(JSON.stringify(row))
  paramsDialogVisible.value = true
}
const addParamsItem = () => {
  sourceData.value = {}
  paramsDialogVisible.value = true
}
const getNoCollectedPlanList = () => {
  const serachData = {
    pageNum: pageData.value.page,
    pageSize: pageData.value.size,
    moduleIds: props.moduleIds,
    parameterNameOrVid: parameterNameOrVid.value,
    paramConfigType: paramConfigType.value,
  }
  //获取未采集列表
  Api.fetchNoCollectedPlan(serachData).then((res) => {
    if (res.code === 200 && res.data) {
      tableData.value = res.data || []
      pageData.value.total = res.total
    }
  })
}
const deleteItem = (row) => {
  ElMessageBox.confirm(t('messages.deleteConfirm'), 'Warning', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteParam({ ids: [row.id] }).then((res) => {
        if (res?.code == 200) {
          ElMessage({
            type: 'success',
            message: t('messages.deleteSuccess'),
          })
          getNoCollectedPlanList()
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: t('messages.deleteCancelled'),
      })
    })
}
// methold
const getParamTypeList = (typeValue: string) => {
  Api.getRealParamType({ pageNum: 1, pageSize: 0 }, typeValue).then((res: any) => {
    if (res?.code == 200) {
      paramType.value = res.data && res.data ? res.data : []
    }
  })
}
// 获取数据类型
const getDataTypeList = () => {
  Api.getDataType().then((res) => {
    const data = {}
    if (res?.code == 200) {
      res.data.map((item: any) => {
        data[item.id] = {
          text: item.name,
        }
      })
      dataType.value = res.data || []
      dataTypeData.value = data
    }
  })
}
onMounted(() => {
  getNoCollectedPlanList()
  getDataTypeList()
  getParamTypeList('')
})
const changePageData = (key, value) => {
  pageData.value[key] = value
  getNoCollectedPlanList()
}
const searchTopData = () => {
  pageData.value.page = 1
  getNoCollectedPlanList()
}
const fetchTopData = () => {
  getNoCollectedPlanList()
}
defineExpose({
  getNoCollectedPlanList,
})
</script>

<style lang="less" scoped>
.operationContain {
  padding: 10px 0px;
  display: flex;
  flex-wrap: wrap;
  .btnContain {
    padding: 5px;
    margin-left: 20px;
  }
}
</style>
