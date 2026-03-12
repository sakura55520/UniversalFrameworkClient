<!--批次历史信息-->
<template>
  <div class="admin_wrapper batchInformation">
    <el-form ref="searchList" v-model="searchList" :inline="true">
      <div class="search-header-style">
        <el-form-item label="LotId/LotCode">
          <el-input v-model.trim="searchList['lotId']" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="fetchData">{{
            $t('messages.common_search')
          }}</el-button>
        </el-form-item>
      </div>
    </el-form>
    <div class="admin-table-wrap">
      <el-table
        :data="tableList"
        border
        fit
        :height="$store.getters.windowSize.height - 260 + 'px'"
        highlight-current-row
        class="admin_table"
        style="width: 100%"
      >
        <el-table-column type="index" width="50" />
        <el-table-column prop="lotId" label="id" min-width="50" />
        <el-table-column prop="lotCode" label="lotCode" min-width="50" />
        <el-table-column
          prop="file"
          label="file Update"
          min-width="50"
          :show-overflow-tooltip="false"
        />
        <el-table-column prop="parentLotId" label="parentLotId" min-width="50" />
        <el-table-column prop="logEntities" label="logEntities" min-width="250">
          <template v-slot="{ row }">
            <el-table :data="row.logEntities">
              <el-table-column prop="processId" label="processId" min-width="50" />
              <el-table-column prop="processName" label="processName" min-width="50" />
              <el-table-column prop="operationType" label="operationType" min-width="100" />
              <el-table-column prop="createTime" label="createTime" min-width="100" />
              <el-table-column prop="processStatus" :label="$t('messages.jumpStation_stationStatus')" min-width="50">
                <template v-slot="{ row }">
                  {{
                    {
                      0: '待进站',
                      50: '待执行',
                      100: '执行中',
                      150: '待出站',
                      200: '已出站',
                    }[row.processStatus]
                  }}
                </template>
              </el-table-column>
              <el-table-column prop="status" :label="$t('messages.ProcessingStatus_i18')" min-width="50">
                <template v-slot="{ row }">
                  {{
                    {
                      0: '待加工',
                      50: '加工中',
                      100: '加工完成',
                      150: '已作废',
                    }[row.status]
                  }}
                </template>
              </el-table-column>
            </el-table>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import * as Api from '@/api/dataConfig/lotHistory'
import { Search } from '@element-plus/icons-vue'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
// import { cloneDeep } from 'lodash-es'
// import { getAtobBase64 } from '@/utils'
// import { setComponentDictionary } from '@/utils/select'

// export default {
//   name: 'WaterLine',
// data() {
//   return {
const searchList = ref({})
const tableList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
//   }
// },
// created() {
//   //this.fetchData()
// },
// methods: {
function fetchData() {
  const { lotId, ...searchData } = searchList.value
  Object.assign(searchData, { rows: pageSize.value, page: currentPage.value })
  if (!lotId) return ElMessage.warning('Please Input lotId')
  Api.selectPage(searchData, lotId).then((res) => {
    if (res == null) {
      return
    }
    tableList.value = res.data
    tableList.value.forEach(async (element) => {
      if (element.lotCode) {
        await Api.queryByLot(element.lotCode).then((res) => {
          const fileList = res.data
          let ele = ''
          for (let i = 0; i < fileList.length; i++) {
            ele = ele + fileList[i].fileName + '-' + fileList[i].version + '\n'
          }
          element.file = ele
        })
      }
    })
    total.value = parseInt(res.data.total)
  })
}
//   },
// }
</script>
<style scoped lang="less">
.batchInformation {
  :deep(.el-form-item) {
    margin-right: 0px;
  }
}
</style>
