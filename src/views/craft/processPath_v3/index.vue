<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" @keyup.native.enter="fetchData">
      <div class="search-header-style">
        <el-form-item :label="$t('messages.processPath_code')">
          <el-input clearable v-model="searchForm.code"></el-input>
        </el-form-item>
        <el-form-item :label="$t('messages.processPath_name')">
          <el-input clearable v-model="searchForm.name"></el-input>
        </el-form-item>
        <el-form-item :label="$t('messages.pathType_i18')">
          <el-select v-model="searchForm.type" style="width: 184px;">
            <el-option v-for="item in routerTypeMap" :key="item.id" :label="item.name" :value="Number(item.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchData"><el-icon><Search></Search></el-icon> {{$t('messages.current_search')}} </el-button>
          <el-button @click="resetData"><el-icon><RefreshLeft></RefreshLeft></el-icon>{{ $t('messages.current_clear')}}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <div class="table_body">
        <CurrencyTree
          style="width: 350px; margin-right: 10px;height: 100%;"
          v-model="classifyId"
          @node-click="searchRows"
          @updateSelectId="updateSelectId"
          type="7"
          ref="CurrencyTree"/>
        <div class="right_table">
          <el-button type="primary" style="margin-bottom: 8px" @click="handleCreate"><el-icon><Plus/></el-icon> {{ $t('messages.current_create') }}</el-button>
          <el-table
            :data="tableData"
            border
            :height="$store.getters.windowSize.height - 210 + 'px'"
            stripe
            fit
            highlight-current-row
            row-key="kId"
            lazy
            :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
            :load="load"
            class="admin_table">
            <el-table-column type="index" width="50" />
            <el-table-column prop="code" :label="$t('messages.processPath_code')" min-width="200px"/>
            <el-table-column prop="name" :label="$t('messages.processPath_name')" min-width="200px" />
            <el-table-column prop="type" :label="$t('messages.pathType_i18')" min-width="100px">
              <template #default="scope">
                <div>
                  {{
                    routerTypeMap.find(item => item.value == scope.row.type.key)
                      ?.name || ''
                  }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="description" :label="$t('messages.current_description')" min-width="200px"/>
            <el-table-column prop="version" :label="$t('messages.current_version')" min-width="70px"/>
            <el-table-column :label="$t('messages.common_operate')" min-width="100" fixed="right">
              <template v-slot="scope">
                <el-button type="primary" link class="table-rowBtn" v-if="scope.row.hasChildren" @click="handleEdit(scope.row,'update')">
                  <el-icon><Edit></Edit></el-icon></el-button>
                <el-button type="primary" link class="table-rowBtn" v-if="scope.row.hasChildren" @click="handleEdit(scope.row,'copy')">
                  <el-icon><DocumentCopy></DocumentCopy></el-icon></el-button>
                <el-button type="primary" link class="table-rowBtn" @click="deleteRow(scope.row)">
                  <el-icon><Delete></Delete></el-icon></el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
    <!--  这里c_pathProcess 不要eslint!否则子组件无法获取到该属性！-->
    <DialogIec
      :dialog-visible="p_dialog_visible"
      :c_pathProcess="c_pathProcess"
      @c_dialogclose="c_dialogclose"
      :routerTypeMap="routerTypeMap"
    />
  </div>
</template>
<script>
import * as ProcessPath from '@/api/craft/processPathV3'
import DialogIec from './dialog_iec'
import {Plus} from "@element-plus/icons-vue"; // iec === info,edit,create
import CurrencyTree from '@/components/selectTree/newTree'
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
  name: 'ProcessPath',
  components: {
    Plus,
    DialogIec,
    CurrencyTree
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
        type:{key:1}
      },
      classifyId:undefined,
      c_pathProcessCpoy: {},
      p_dialog_visible: false,
      p_dialog_form: {},
      p_pathProcess_list: [],
      routerTypeMap: [],
      maps: new Map(),
    }
  },
  created() {
    this.c_pathProcessCpoy = JSON.parse(JSON.stringify(this.c_pathProcess))
  },
  mounted() {
    this.fetchData()
    getSelecteDatas('subRouteType',this.routerTypeMap)
  },
  methods: {
    //添加树节点查询
    searchRows() {
      this.$nextTick(() => {
        if (!this.classifyId) {
          delete this.searchForm.classifyIds
        } else {
          const ids = this.$refs.CurrencyTree.getCheckedKeys()
          this.searchForm.classifyIds = ids.join(',')
        }
        this.fetchData()
      })
    },
    updateSelectId(val) {
      this.classifyId = val
    },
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
    //重置搜索条件
    resetData() {
      this.searchForm = {}
      this.fetchData()
    },
    //获取表格数据
    fetchData() {
      if(!this.classifyId){
        delete this.searchForm.classifyIds
      }
      ProcessPath.getPathListByPage(this.searchForm).then((res) => {
        const list = res.data || []
        list.forEach((element) => {
          element.hasChildren = true
          element.kId = element.id
        })
        this.tableData = list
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
      if(!this.classifyId){
        this.$message.warning(this.$t('messages.LeftSelectTree_i18'))
        return
      }
      this.p_dialog_visible = true
      this.c_pathProcess = JSON.parse(JSON.stringify(this.c_pathProcessCpoy))
      this.c_pathProcess.classifyId = this.classifyId
    },
    handleEdit(row,state) {
      this.p_dialog_visible = true
      this.c_pathProcess = Object.assign({}, this.c_pathProcessCpoy, row)
      if(state === 'copy'){
        this.c_pathProcess.id = undefined
        this.c_pathProcess.code = undefined
        this.c_pathProcess.name = undefined
        this.c_pathProcess.description = undefined
        this.c_pathProcess.version = 1
      }
    },
    deleteRow(row){
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning',
      }).then(() => {
        currencyApi.currencyDelete(`/BizStationController/route/delete/${row.id}`).then(res => {
          this.$message.success(this.$t('messages.sys_$message_success_delete'))
          this.fetchData()
        })
      }).catch(() => {
        this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
      })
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
.admin_wrapper{
  height: 100%;
  .admin-table-wrap {
    height: calc(100% - 45px);
    background: #f5f7fa;
    padding: 14px;
  }
}
.table_body {
    display: flex;
    height: 100%;
    min-height: 568px;
    margin: 0 -14px;
    padding: 8px 12px;
    background: #fff;
    .aside {
      padding-right: 10px;
    }

    .right_table {
      width: 300px;
      flex: 1;
    }
  }
</style>
