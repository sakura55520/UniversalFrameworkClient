<!-- 权限管理 -->
<template>
  <div id="permission" class="admin_wrapper">
    <div class="search-header-style">
      <el-button type="primary" icon="el-icon-plus" @click="handleCreate">{{$t('messages.common_add')}}</el-button>
    </div>
    <div class="admin-table-wrap" style="margin-top: 6px">
      <el-table
        :data="tableData"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
        row-key="id">
        <el-table-column type="index" width="50"/>
        <el-table-column :label="t('messages.pageConfig_name')" prop="name"/>
        <el-table-column :label="t('messages.type')">
          <template #default="scope">
            <el-button v-if="scope.row.type == 'nav'" type="success">{{$t('messages.NavigationBar_i18')}}</el-button>
            <el-button v-if="scope.row.type == 'menu'" type="primary">{{$t('messages.Menu_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'button'" type="warning">{{$t('messages.Button_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'notification'" type="info">{{$t('messages.Push_i18')}}</el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_code')" prop="code"/>
        <el-table-column :label="$t('messages.Path_i18')" prop="path"/>
        <!-- <el-table-column prop="parentId" label="ParentId" width="160px"></el-table-column> -->
        <el-table-column :label="$t('messages.current__operate')" width="120">
          <template #default="scope">
            <i class="el-icon-edit table-rowBtn" @click="handleEdit(scope.$index,scope.row)"/>
            <i class="el-icon-delete table-rowBtn table-delBtn" @click="handleDelete(scope.$index,scope.row)"/>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog :visible.sync="create_visible" :title="$t('messages.common_add')" width="800px">
      <el-form :model="createForm">
        <el-form-item :label="t('messages.NewType_i18')" label-width="120px">
          <el-radio v-model="createForm.type" label="nav" border>{{$t('messages.NavigationBar_i18')}}</el-radio>
          <el-radio v-model="createForm.type" label="menu" border>{{$t('messages.Menu_i18')}}</el-radio>
          <el-radio v-model="createForm.type" label="button" border>{{$t('messages.Button_i18')}}</el-radio>
          <el-radio v-model="createForm.type" label="notification" border>{{$t('messages.Push_i18')}}</el-radio>
        </el-form-item>
        <el-form-item :label="labelText" label-width="120px">
          <el-input v-model="createForm.name" auto-complete="off"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_code')" label-width="120px">
          <el-input v-model="createForm.code" auto-complete="off"/>
        </el-form-item>
        <el-form-item :label="$t('messages.SuperiorName_i18')" label-width="120px">
          <div class="tree-wrap">
            <el-tree
              ref="tree"
              :data="createData"
              :props="defaultProps"
              :check-strictly="true"
              show-checkbox
              node-key="id"
              @check-change="handlecheckClick"/>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="createCancel">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="createConfirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </el-dialog>

    <el-dialog :visible.sync="edit_visible" :title="$t('messages.edit')" width="800px">
      <el-form :model="editForm">
        <el-form-item :label="$t('messages.EditType_i18')" label-width="120px">
          <el-radio v-model="editForm.type" label="nav" border>{{$t('messages.NavigationBar_i18')}}</el-radio>
          <el-radio v-model="editForm.type" label="menu" border>{{$t('messages.Menu_i18')}}</el-radio>
          <el-radio v-model="editForm.type" label="button" border>{{$t('messages.Button_i18')}}</el-radio>
          <el-radio v-model="editForm.type" label="notification" border>{{$t('messages.Push_i18')}}</el-radio>
        </el-form-item>
        <el-form-item :label="editForm.type" label-width="120px">
          <el-input v-model="editForm.name" auto-complete="off"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_code')" label-width="120px">
          <el-input v-model="editForm.code" auto-complete="off"/>
        </el-form-item>
        <el-form-item :label="$t('messages.routerType_i18')" label-width="120px">
          <el-input v-model="editForm.path" auto-complete="off"/>
        </el-form-item>
        <el-form-item :label="$t('messages.SuperiorName_i18')" label-width="120px">
          <div class="tree-wrap">
            <el-tree
              ref="editTree"
              :data="editData"
              :props="defaultProps"
              :check-strictly="true"
              style="width: 450px"
              default-expand-all
              show-checkbox
              node-key="id"
              @check-change="handleEditcheckClick"/>
          </div>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="editCancel">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="editConfirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </el-dialog>

  </div>
</template>
<script>
import {mapState} from 'vuex'
import {
  createPermission,
  deletePerm,
  getListAllPerm,
  getPerminssionById,
  getTreePerm,
  updatePermission
} from '@/api/system'

export default {
  name: 'User',
  data() {
    return {
      searchForm: {},
      tableData: [],
      currentRow: null,
      currentPage: 1,
      pageSize: 10,
      total: 0,
      create_visible: false,
      createForm: {type: '1'},
      edit_visible: false,
      editForm: {},
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      createData: [],
      editData: [],
      editList: [],
      i_tree: 0,
      i_editTree: 0
    }
  },
  computed: {
    ...mapState({
      arrButton: state => state.permission.arrButton
    }),
    labelText() {
      if (this.createForm.type === 'menu') return this.$t('messages.Menu_i18')
      else if (this.createForm.type === 'notification') return this.$t('messages.Push_i18')
      else return this.$t('messages.Button_i18')
    }
  },
  mounted() {
    this.fetchData()
  },
  methods: {
    fetchData(p = 1) {
      getTreePerm().then(res => {
        const data = JSON.parse(JSON.stringify(res.data))
        this.tableData = data || []
        this.createData = data || []
        for (const value of this.tableData) {
          value.isfather = true
        }
      })
    },
    handleDelete(a, b) {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.tip'), {
        confirmButtonText: this.$t('messages.common_confirm'),
        cancelButtonText: this.$t('messages.common_cancel'),
        type: 'warning'
      }).then(() => {
        deletePerm(b.id).then(res => {
          if (res.code === 200) {
            this.$message({type: 'success', message: this.$t('messages.current_page_del_success')})
            this.fetchData()
          }
        })
      }).catch(() => {
        this.$message({type: 'info', message: this.$t('messages.current_page_del_clear')})
      })
    },
    //  新建
    handleCreate() {
      this.create_visible = true
    },
    handlecheckClick(data, checked, node) {
      // console.log('data=>',data)
      this.i_tree++
      if (this.i_tree % 2 == 0) {
        if (checked) {
          this.$refs.tree.setCheckedNodes([data])
        } else {
          this.$refs.tree.setCheckedNodes([])
        }
      }
    },
    createCancel() {
      this.create_visible = false
      this.createForm = {}
    },
    createConfirm() {
      const keys = this.$refs.tree.getCheckedKeys().splice(-1, 1)
      if (keys.length) {
        this.createForm.parentId = Number(keys.join(','))
      }
      if (this.createForm.type === "nav") {
        this.createForm.parentId = 0
      }
      if (this.createForm.parentId === null) {
        this.createForm.parentId = 0
      }
      createPermission(JSON.stringify(this.createForm)).then(res => {
        if (res.code === 200) {
          this.$message({type: 'success', message: this.$t('messages.sys_$message_success_save')})
          this.create_visible = false
          this.createForm = {}
          this.fetchData()
        } else {
          this.$message({type: 'error', message: '创建失败'})
        }
      })
    },
    // 编辑
    handleEdit(a, b) {
      this.edit_visible = true
      const p = new Promise((resolve, reject) => {
        getTreePerm().then(res => {
          this.editData = res.data
          resolve(this.editData)
        })
      })
      const q = new Promise((resolve, reject) => {
        getListAllPerm().then(res => {
          this.editList = res.data
          resolve(this.editList)
        })
      })

      const r = new Promise((resolve, reject) => {
        getPerminssionById(b.id).then(res => {
          this.editForm = res.data
          resolve(this.editForm.parentId)
        })
      })

      Promise.all([p, q, r]).then(result => {
        result[1].forEach(ele => {
          if (ele.id === result[2]) {
            this.$refs.editTree.setCheckedNodes([ele])
          }
        })
      })
    },
    handleEditcheckClick(data, checked, node) {
      this.i_editTree++
      if (this.i_editTree % 2 == 0) {
        if (checked) {
          this.$refs.editTree.setCheckedNodes([data])
        } else {
          this.$refs.editTree.setCheckedNodes([])
        }
      }
    },
    editCancel() {
      this.edit_visible = false
      this.editForm = {}
    },
    editConfirm() {
      const keys = this.$refs.editTree.getCheckedKeys().splice(-1, 1)
      if (keys.length) {
        this.editForm.parentId = Number(keys.join(','))
      }
      updatePermission(this.editForm).then(res => {
        if (res.code === 200) {
          this.$message({type: 'success', message: this.$t('messages.sys_$message_success_save')})
          this.edit_visible = false
          this.editForm = {}
          this.fetchData()
        }
      })
    }
  }
}
</script>
<style lang="css">
  #permission .el-table__body-wrapper {
    overflow: auto;
  }

  #permission .el-form-item {
    margin-bottom: 8px;
  }

  #permission .admin_table {
    margin-top: 10px;
    width: 100%;
  }

  #permission .admin_pagination {
    margin-top: 10px;
  }

  #permission .icon-color {
    color: #409EFF;
    font-size: 16px;
  }

  .tree-wrap {
    height: 46vh;
    overflow-y: scroll;
    border: 1px solid #e4dcdc;
    border-radius: 6px;
    padding: 10px 0;
  }

</style>
