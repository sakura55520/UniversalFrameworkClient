<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.processPath_code')">
          <el-input clearable v-model="searchForm.code"></el-input>
        </el-form-item>
        <el-form-item :label="$t('messages.processPath_name')">
          <el-input clearable v-model="searchForm.name"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData">
            <el-icon><Search></Search></el-icon> {{$t('messages.current_search')}} </el-button>
          <el-button @click="resetData">
            <el-icon><RefreshLeft></RefreshLeft></el-icon>{{ $t('messages.current_clear')
          }}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-button
        type="primary"
        style="margin-bottom: 8px"
        @click="handleCreate"
        ><el-icon><Plus/></el-icon>
        {{ $t('messages.current_create') }}</el-button
      >
      <el-table
        :data="tableData"
        border
        :height="$store.getters.windowSize.height - 260 + 'px'"
        stripe
        fit
        highlight-current-row
        row-key="kId"
        lazy
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :load="load"
        class="admin_table"
      >
        <el-table-column type="index" width="50" />
        <el-table-column
          prop="code"
          :label="`${$t('messages.processPath_menu')}Code`"
          min-width="200px"
        />
        <el-table-column prop="name" :label="$t('messages.processPath_name')" min-width="200px" />
        <el-table-column
          prop="description"
          :label="$t('messages.current_description')"
          min-width="200px"
        />
        <el-table-column
          prop="versionN"
          :label="$t('messages.current_version')"
          min-width="100px"
        />
        <el-table-column :label="$t('messages.common_operate')" width="60" fixed="right">
          <template v-slot="scope">
            <el-button type="primary" link class="table-rowBtn" v-if="scope.row.hasChildren" @click="handleEdit(scope.row)">
              <el-icon><Edit></Edit></el-icon></el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!--  这里c_pathProcess 不要eslint!否则子组件无法获取到该属性！-->
    <DialogIec
      :dialog-visible="p_dialog_visible"
      :c_pathProcess="c_pathProcess"
      @c_dialogclose="c_dialogclose"
    />
  </div>
</template>
<script>
import * as ProcessPath from '@/api/craft/processPath'
import DialogIec from './dialog_iec'
import {Plus} from "@element-plus/icons-vue"; // iec === info,edit,create

export default {
  name: 'ProcessPath',
  components: {
    Plus,
    DialogIec,
  },
  data() {
    return {
      searchForm: {},
      tableData: [],
      c_pathProcess: {
        name: '',
        code: '',
        description: '',
        flows: [], //线
        gateways: [], //网关
        processes: [], //站点
      },
      c_pathProcessCpoy: {},
      p_dialog_visible: false,
      p_dialog_form: {},
      p_pathProcess_list: [],
      maps: new Map(),
    }
  },
  created() {
    this.c_pathProcessCpoy = JSON.parse(JSON.stringify(this.c_pathProcess))
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    //加载表格展开数据
    load(row, treeNode, resolve) {
      ProcessPath.getByCode({ routeCode: row.code }).then((res) => {
        res.data.forEach((element) => {
          element.kId = element.id + '0'
        })
        resolve(res.data)
        this.maps.set(row.code, { row, treeNode, resolve })
      })
    },
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    fetchData() {
      ProcessPath.getPathListByPage(this.searchForm).then((res) => {
        res.data.forEach((element) => {
          element.hasChildren = true
          element.kId = element.id
        })
        this.tableData = res.data
      })
    },
    //新增修改后刷新子节点数据
    refresh(routeCode) {
      const data = this.tableData.find((item) => item.code === routeCode)
      if (!data) return
      const codeData = this.maps.get(routeCode)
      if (!codeData) return
      const { row, treeNode, resolve } = codeData
      ProcessPath.getByCode({ routeCode }).then((res) => {
        res.data.forEach((element) => {
          element.kId = element.id + '0'
        })
        resolve(res.data)
      })
    },
    handleCreate() {
      this.p_dialog_visible = true
      this.c_pathProcess = JSON.parse(JSON.stringify(this.c_pathProcessCpoy))
    },

    handleInfo(index, row) {
      ProcessPath.getPathItemv2(row.id).then((res) => {
        this.p_dialog_visible = true
        this.c_pathProcess = res.data
      })
    },
    handleEdit(row) {
      this.p_dialog_visible = true
      this.c_pathProcess = Object.assign({}, this.c_pathProcessCpoy, row)
    },
    c_dialogclose(code) {
      this.p_dialog_visible = false
      this.fetchData()
      if (code) this.refresh(code)
    },
  },
}
</script>
<style lang="less" scoped>
.cell_item {
  margin: 0 -10px;
  > div {
    display: flex;
    justify-content: center;
    align-items: center;
    border-bottom: 1px solid #ebeef5;
    height: 30px;
  }
  > div:last-child {
    border: none;
  }
}
</style>
