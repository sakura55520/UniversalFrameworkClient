<template>
  <div>
    <el-form :inline="true">
      <el-form-item :label="$t('messages.processPath_menu')">
        <el-select clearable v-model="selectProcessId" filterable>
          <el-option 
            v-for="item in processPathList" 
            :key="item.id" 
            :label="item.name + '-' + item.versionN"
            :value="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="initProcessPathData">刷新工艺路径信息</el-button>
      </el-form-item>
    </el-form>
    <el-table
      :data="tableList"
      border
      :height="($store.getters.windowSize.height - 360) + 'px'"
      stripe
      fit
      highlight-current-row
      class="admin_table"
    >
      <el-table-column type="index" width="50" />
      <el-table-column prop="code" :label="$t('messages.jumpStation_station')" min-width="200px" />
      <el-table-column prop="versionN" label="当前版本" min-width="200px" />
      <el-table-column label="切换版本" min-width="200px">
        <template #default="{ row }">
          <el-select clearable v-model="row.processId" filterable @focus="getStationList(row)">
            <el-option 
              v-for="item in row.tableList || []" 
              :key="item.id" 
              :label="`${item.code} - ${item.versionN}`"
              :value="item.id"
            ></el-option>
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { defineComponent } from 'vue'
import * as ProcessPath from '@/api/craft/processPath'
import * as SiteConfig from '@/api/dataConfig/siteConfig'

export default defineComponent({
  name: 'ProcessPathChange',
  data() {
    return {
      selectProcessId: undefined,
      processPathList: [],
      processPathName: ''
    }
  },
  created() {
    this.initProcessPathData()
  },
  computed: {
    tableList() {
      if (!this.selectProcessId) return []
      const processPathData = this.processPathList.find(item => item.id === this.selectProcessId)
      if (!processPathData) return []
      
      this.processPathName = processPathData.name
      return processPathData.processes.map(element => ({
        ...element,
        tableList: element.tableList || [],
        processId: element.processId || undefined
      }))
    }
  },
  methods: {
    initProcessPathData() {
      ProcessPath.getPathListByPage().then(res => {
        this.processPathList = res.data
      })
    },
    getStationList(row) {
      if (row.tableList?.length > 0) return
      SiteConfig.getByCode({ code: row.code }).then(res => {
        const list = res.data.filter(item => item.versionN !== row.versionN)
        list.sort((x, y) => y.versionN - x.versionN)
        row.tableList = list
      })
    }
  }
})
</script>