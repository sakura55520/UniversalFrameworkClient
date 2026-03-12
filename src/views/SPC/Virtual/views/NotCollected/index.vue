<template>
  <div class="innerTopTableContain">
    <!-- 未采集 -->
    <div class="topTableContain">
      <div class="operationContain">
        <el-input
          v-model="parameterNameOrVid"
          size="small"
          style="max-width: 200px"
          placeholder="参数"
          class="input-with-select"
        >
          <template #append>
            <el-button :icon="Search" @click="searchTopData" />
          </template>
        </el-input>
        <div class="btnContain">
          <el-button size="default" type="primary" @click="addParamsItem">新增参数</el-button>
          <!-- <el-button size="default" type="danger">删除参数</el-button> -->
        </div>
      </div>
      <el-table
        :data="tableData"
        auto-fit-column
        class="admin_table"
        border
        stripe
        fit
        highlight-current-row
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="index" width="50" fixed /> -->
        <el-table-column type="selection" width="45" fixed />
        <el-table-column prop="variableId" label="VID" class-name="wrap-cell">
          <template #default="scope">
            <span class="wrap-content">
              {{ scope.row.variableId }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="parameterName" label="参数" class-name="wrap-cell">
          <template #default="scope">
            <span class="wrap-content">
              {{ scope.row.parameterName }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column
          prop="parameterTypeName"
          width="200"
          label="groovy脚本"
          class-name="wrap-cell"
        >
          <template #default="scope">
            <span class="wrap-content">
              {{ scope.row.codeKey + ':' + scope.row.codeVersion }}
            </span>
          </template>
        </el-table-column>

        <!-- <el-table-column prop="unit" label="单位" /> -->
        <!--        <el-table-column prop="dataType" label="数据类型" />-->
        <el-table-column prop="EQP" label="EQP" />
        <el-table-column label="操作" fixed="right" width="220px">
          <template #default="scope">
            <el-button link type="primary" @click="editItemData(scope.row)">编辑</el-button>
            <el-button link type="danger" @click="deleteItem(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination style="margin-top: 10px" :changePageData="changePageData" :pageData="pageData" />
    </div>
    <div class="bottomTableContain"></div>
    <AddParamsDialog
      v-model:dialogVisible="paramsDialogVisible"
      :dataType="dataType"
      :paramType="paramType"
      :showFlagItemMap="showFlagItemMap"
      :sourceData="sourceData"
      :DCPlanMesToSpcListExecutors="DCPlanMesToSpcListExecutors"
      @searchTopData="fetchTopData"
    />
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref, toRaw } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import Pagination from '../../components/indexPageSize.vue'
import AddParamsDialog from './AddParams.vue'
import * as Api from '../../api/service'
import * as Api2 from '../../../DataAcquisition/api/service'
import * as codeApi from '@/api/dataConfig/codeExecute'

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
const DCPlanMesToSpcListExecutors = ref([])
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
    name: '是',
  },
  {
    id: 1,
    value: false,
    name: '否',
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
const getAllCode = () => {
  codeApi.selectList({ 'scope.EQ': 'DCPlanMesToSpcListExecutor' }).then((res) => {
    DCPlanMesToSpcListExecutors.value = res.data
  })
}
const getNoCollectedPlanList = () => {
  const serachData = {
    pageNum: pageData.value.page,
    pageSize: pageData.value.size,
    moduleIds: props.moduleIds,
    parameterNameOrVid: parameterNameOrVid.value,
  }
  //获取未采集列表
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
  ElMessageBox.confirm('您正在删除数据,是否继续', 'Warning', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      Api.deleteParam({ ids: [row.id] }).then((res) => {
        if (res?.code == 200) {
          ElMessage({
            type: 'success',
            message: '删除成功',
          })
          getNoCollectedPlanList()
        }
      })
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消删除',
      })
    })
}
// methold
const getParamTypeList = (typeValue: string) => {
  Api2.getRealParamType({ pageNum: 1, pageSize: 0 }, typeValue).then((res: any) => {
    if (res?.code == 200) {
      paramType.value = res.data && res.data ? res.data : []
    }
  })
}
// 获取数据类型
const getDataTypeList = () => {
  Api2.getDataType().then((res) => {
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
  getParamTypeList('summary')
  getAllCode()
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
/* 设置单元格样式 */
:deep(.wrap-cell) {
  .cell {
    white-space: normal;
    word-break: break-word;
    word-wrap: break-word;
    line-height: 1.5;
  }
}

/* 内容样式 */
.wrap-content {
  display: block;
  word-break: break-word;
  word-wrap: break-word;
  white-space: normal;
  line-height: 1.5;
}
</style>
