<template>
  <div class="innerTopTableContain">
    <!-- 未采集 -->
    <div class="topTableContain">
      <div class="operationContain">
        <el-input
          v-model="modelName"
          size="small"
          style="max-width: 200px"
          :placeholder="t('messages.parameter_i18')"
          class="input-with-select"
        >
          <template #append>
            <el-button :icon="Search" @click="searchTopData" />
          </template>
        </el-input>
        <div class="btnContain">
          <!-- <el-button size="default" type="warning">导入CSV</el-button> -->
          <!-- <el-button
            size="default"
            type="primary"
            :disabled="!selectedData.length"
            @click="addBatchData"
            >新增数采计划</el-button
          > -->
          <el-button size="default" type="primary" @click="addParamsItem">{{t('messages.AddParam_i18')}}</el-button>
          <el-button
            size="default"
            :disabled="!selectedData.length"
            type="danger"
            @click="batchDelete"
            >{{t('messages.DeleteParam_i18')}}</el-button
          >
        </div>
      </div>
      <el-table
        :data="tableData"
        auto-fit-column
        class="admin_table"
        height="540"
        border
        stripe
        fit
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="index" width="50" fixed /> -->
        <el-table-column type="selection" width="55" fixed />
        <el-table-column prop="modelName" :label="t('messages.dataModelConfig_model')" />
        <el-table-column prop="description" :label="t('messages.current_description')" />
        <el-table-column prop="detailList" :label="t('messages.Context_i18')">
          <template #default="scope">
            <el-button size="small" @click="handleDetail(scope.row, scope.$index)">
              <span v-if="scope.row.detailList">
                {{ `${scope.row.detailList[0].contextId}= ${scope.row.detailList[0].contextName}` }}
              </span>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="EQP" :label="t('messages.Equipment_i18')">
          <template #default="scope">
            <el-button size="small" @click="changeEQP(scope.row, scope.$index)">
              <span v-if="scope.row.eqpList">
                {{ `${scope.row.eqpList.length}${t('messages.Taiwan_i18')}` }}
              </span>
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" :label="t('messages.UpdateTime_i18')" />
        <el-table-column :label="t('messages.current__operate')" fixed="right" width="180px">
          <template #default="scope">
            <!-- <el-button link type="primary" @click="addItemData(scope.row)">新增数采计划</el-button> -->
            <el-button link type="primary" @click="editItemData(scope.row)">{{t('messages.edit')}}</el-button>
            <el-button link type="danger" @click="deleteItem(scope.row)">{{t('messages.delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination :changePageData="changePageData" :pageData="pageData" />
    </div>
    <div class="bottomTableContain"></div>
    <RowDetailDialog v-model:dialogVisible="rowDialogVisible" :sourceData="sourceDetailList" />
    <EqpDetailDialog v-model:dialogVisible="eqpDialogVisible" :sourceData="EqpDetailList" />
    <AddParams
      v-model:dialogVisible="addItemVisible"
      :sourceData="paramsSourceData"
      :needReShowDatas="needReShowDatas"
      @searchTopData="searchTopData"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, watch, toRaw } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessageBox, ElMessage, collapseItemProps } from 'element-plus'
import Pagination from '../../components/indexPageSize.vue'
import AddParams from './AddParams.vue'
import RowDetailDialog from './RowDetail.vue'
import EqpDetailDialog from './EqpDetail.vue'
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
const modelName = ref('')
const pageData = ref({
  page: 0,
  size: 10,
  total: 0,
})
const eqpDialogVisible = ref(false)
const rowDialogVisible = ref(false)
const addItemVisible = ref(false)
const paramsTableData = ref([])
const selectedData = ref([])
const sourceDetailList = ref([])
const EqpDetailList = ref([])
const needReShowDatas = ref([])
const paramsSourceData = ref({})
const handleDetail = (row, index) => {
  rowDialogVisible.value = true
  sourceDetailList.value = JSON.parse(JSON.stringify(row.detailList))
}
const changeEQP = async (row) => {
  EqpDetailList.value = await row.eqpList.map((el) => {
    return `chamber-${el.moduleId}`
  })
  eqpDialogVisible.value = true
}
// 新增参数
const addParamsItem = () => {
  paramsSourceData.value = {}
  addItemVisible.value = true
}
// 编辑参数
const editItemData = (row) => {
  paramsSourceData.value = JSON.parse(JSON.stringify(row))
  needReShowDatas.value = (row.eqpList || []).map((el) => {
    return `chamber-${el.moduleId}`
  })
  addItemVisible.value = true
}
const changePageData = (page) => {
  pageData.value.page = page - 1
  getNoCollectedPlanList()
}
onMounted(() => {
  getNoCollectedPlanList()
})
watch(modelName, () => {
  if (!modelName.value) return getNoCollectedPlanList()
})

const handleSelectionChange = (val) => {
  selectedData.value = val
  paramsTableData.value = val.map((el) => toRaw(el))
}
const batchDelete = () => {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), 'Warning', {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteCollectedPlanItems({ ids: selectedData.value.map((el) => el.id) }).then((res) => {
        // Api.deleteParam({ ids: selectedData.value.map((el) => el.id) }).then((res) => {
        if (res?.code == 200) {
          ElMessage({
            type: 'success',
            message: t('messages.current_page_del_success'),
          })
          getNoCollectedPlanList()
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
const getNoCollectedPlanList = () => {
  const serachData = {
    pageNum: pageData.value.page,
    pageSize: pageData.value.size,
    moduleIds: props.moduleIds,
    modelName: modelName.value,
  }
  //获取列表
  Api.fetchNoCollectedPlan(serachData).then((res) => {
    if (res.code === 200 && res.data) {
      // tableData.value = res.data.content || []
      // pageData.value.total = res.data.totalSize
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
      Api.deleteCollectedPlanItems({ ids: [row.id] }).then((res) => {
        if (res?.code == 200) {
          ElMessage({
            type: 'success',
            message: t('messages.current_page_del_success'),
          })
          getNoCollectedPlanList()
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
  getNoCollectedPlanList()
})
const searchTopData = () => {
  pageData.value.page = 1
  getNoCollectedPlanList()
}
defineExpose({
  getNoCollectedPlanList,
})
</script>

<style lang="less" scoped>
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
