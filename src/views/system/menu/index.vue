<!-- 权限管理 -->
<template>
  <div id="permission" class="admin_wrapper">
    <!-- <CombineCode /> -->
    <div class="search-header-style">
      <el-button type="primary" :icon="Plus" @click="handleCreate">{{$t('messages.common_add')}}</el-button>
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
        row-key="id"
      >
        <el-table-column type="index" width="50" />
        <el-table-column :label="$t('messages.current_name')" prop="name" />
        <el-table-column :label="$t('messages.generateFromConfig_type')">
          <template #default="scope">
            <el-button v-if="scope.row.type == 'nav'" type="success">{{$t('messages.NavigationBar_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'dir'" type="success" plain>{{$t('messages.Catalogue_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'menu'" type="primary">{{$t('messages.Menu_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'button'" type="warning">{{$t('messages.Button_i18')}}</el-button>
            <el-button v-else-if="scope.row.type == 'notification'" type="info">{{$t('messages.Push_i18')}}</el-button>
          </template>
        </el-table-column>
        <el-table-column :label="$t('messages.current_code')" prop="code" />
        <el-table-column :label="$t('messages.Path_i18')" prop="path" />
        <el-table-column :label="$t('messages.Component_i18')" prop="component" />
        <el-table-column :label="$t('messages.RoutingParameterTransmission_i18')" prop="extra">
          <template #default="scope">
            {{ scope.row.extra ? JSON.stringify(scope.row.extra) : '' }}
          </template>
        </el-table-column>
        <!-- <el-table-column prop="parentId" label="ParentId" width="160px"></el-table-column> -->
        <el-table-column :label="$t('messages.current__operate')" width="120">
          <template #default="scope">
            <el-icon class="table-rowBtn" @click="handleEdit(scope.$index, scope.row)">
              <Edit />
            </el-icon>
            <el-icon
              class="table-rowBtn table-delBtn"
              @click="handleDelete(scope.$index, scope.row)"
            >
              <Delete />
            </el-icon>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog
      v-model="create_visible"
      :title="`${createForm.id ? $t('messages.edit') : $t('messages.common_add')}${$t('messages.Menu_i18')}/${$t('messages.Button_i18')}`"
      width="800px"
      @close="createCancel"
    >
      <el-form :model="createForm" ref="createFormRef" :inline="true" label-width="120px">
        <el-form-item :label="$t('messages.NewType_i18')">
          <el-radio-group v-model="createForm.type" style="margin-bottom: 30px">
            <el-radio value="nav" border>{{$t('messages.NavigationBar_i18')}}</el-radio>
            <el-radio value="dir" border>{{$t('messages.Catalogue_i18')}}</el-radio>
            <el-radio value="menu" border>{{$t('messages.Menu_i18')}}</el-radio>
            <el-radio value="button" border>{{$t('messages.Button_i18')}}</el-radio>
            <el-radio value="notification" border>{{$t('messages.Push_i18')}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="labelText">
          <el-input v-model="createForm.name" auto-complete="off" class="inputStyle" v-trim />
        </el-form-item>
        <el-form-item label="path" label-width="120px">
          <el-input v-model="createForm.path" auto-complete="off" />
        </el-form-item>
        <el-form-item :label="$t('messages.PermissionIdentificationCode_i18')">
          <el-input v-model="createForm.code" auto-complete="off" class="inputStyle" />
        </el-form-item>
        <!-- <el-form-item label="组件名称" v-show="createForm.type=='menu'">
          <el-input v-model="createForm.code" auto-complete="off" class="inputStyle"/>
        </el-form-item> -->
        <!-- <el-form-item :label="$t('messages.ComponentPath_i18')" v-show="createForm.type=='menu'"> -->
        <el-form-item
          :label="$t('messages.ComponentPath_i18')"
          v-show="createForm.type == 'menu' || createForm.type == 'dir'"
        >
          <el-input v-model="createForm.component" auto-complete="off" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="$t('messages.pageConfig_sort')">
          <el-input-number v-model="createForm.menuSort" :min="0" :controls="false" />
        </el-form-item>
        <br />
        <div class="extraContain">
          <div class="noticeStyle">{{$t('messages.RoutingParameterTransmission_i18')}}</div>
          <!-- <el-input type="textarea" :rows="2" v-model="createForm.extra" style="width: 600px" /> -->
          <!-- <el-form-item
          v-for="(dynamicCode, index) in createForm.dynamicCodeMap"
          :label="'可选字段' + index"
          :key="dynamicCode.key"
          :prop="'dynamicCodeMap.' + index + '.value'"
          :rules="{
            required: true, message: '请补全该扩展字段', trigger: 'blur'
          }"
        >
          <el-input v-model="dynamicCode.value"></el-input>
          <el-button @click.prevent="removeDomain(dynamicCode)">删除</el-button>
        </el-form-item> -->
          <el-form-item
            v-for="(dynamicCode, index) in createForm.dynamicCodeMap"
            :key="index"
            :label="'可选字段' + index"
          >
            <div style="display: flex">
              <span style="minwidth: 50px">key:</span><el-input v-model="dynamicCode.key" />
              <span style="minwidth: 50px">value:</span><el-input v-model="dynamicCode.value" />
              <el-button type="danger" @click.prevent="removeDomain(dynamicCode)">{{$t('messages.common_delete')}}</el-button>
            </div>
          </el-form-item>
          <div>
            <div type="primary" class="btnStyle" @click="addDomain">{{$t('messages.NewField_i18')}}</div>
          </div>
        </div>
        <el-form-item
          :label="$t('messages.SuperiorName_i18')"
          v-show="
            createForm.type == 'dir' || createForm.type == 'menu' || createForm.type == 'button'
          "
        >
          <div class="tree-wrap">
            <el-tree
              ref="tree"
              :data="createTreeData"
              :props="defaultProps"
              :check-strictly="true"
              :default-expanded-keys="expandKeys"
              show-checkbox
              node-key="id"
              @check-change="handlecheckClick"
            />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createCancel">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="createConfirm">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
const { t } = useI18n() // 国际化
import {
  getListAllPerm,
  getTreePerm,
  createPermission,
  updatePermission,
  getPerminssionById,
  deletePerm,
} from '@/api/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete, Plus } from '@element-plus/icons-vue'
const defaultCreatForm = {
  type: 'nav',
  name: '',
  path: '',
  code: '',
  component: '',
  menuSort: 0,
  extra: {},
  dynamicCodeMap: [],
}

const tableData = ref([])
const create_visible = ref(false)
const createForm = ref(JSON.parse(JSON.stringify(defaultCreatForm)))
const createTreeData = ref([])
const createList = ref([])
const i_tree = ref(0)
const expandKeys = ref([])
const tree = ref(null)
const createFormRef = ref(null)

const defaultProps = {
  children: 'children',
  label: 'name',
}

const labelText = computed(() => {
  if (createForm.value.type === 'nav') return t('messages.NavigationBar_i18')
  else if (createForm.value.type === 'dir') return t('messages.Catalogue_i18')
  else if (createForm.value.type === 'menu') return t('messages.Menu_i18')
  else if (createForm.value.type === 'notification') return t('messages.Push_i18')
  else if (createForm.value.type === 'button') return t('messages.Button_i18')
})

// Methods
const fetchData = async (p = 1) => {
  const res = await getTreePerm()
  const data = JSON.parse(JSON.stringify(res.data))
  tableData.value = data || []
  createTreeData.value = data || []
  for (const value of tableData.value) {
    value.isfather = true
  }
}

const handleDelete = async (a, b) => {
  const confirm = await ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.common_confirm'),
    cancelButtonText: t('messages.common_cancel'),
    type: 'warning',
  }).catch(() => {
    ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
  })

  if (confirm) {
    const res = await deletePerm(b.id)
    if (res.code === 200) {
      ElMessage({ type: 'success', message: t('messages.current_page_del_success') })
      fetchData()
    }
  }
}

const removeDomain = (item) => {
  const index = createForm.value.dynamicCodeMap.indexOf(item)
  if (index !== -1) {
    createForm.value.dynamicCodeMap.splice(index, 1)
  }
}

const addDomain = () => {
  createForm.value.dynamicCodeMap.push({
    key: '',
    value: '',
  })
}

const handleCreate = () => {
  create_visible.value = true
}

const handlecheckClick = (data, checked, node) => {
  i_tree.value++
  if (i_tree.value % 2 == 0) {
    if (checked) {
      tree.value.setCheckedNodes([data])
    } else {
      tree.value.setCheckedNodes([])
    }
  }
}

const createCancel = () => {
  create_visible.value = false
  createForm.value = JSON.parse(JSON.stringify(defaultCreatForm))
}

const createConfirm = () => {
  createFormRef.value.validate((valid) => {
    if (valid) {
      let warningStr = ''
      createForm.value.extra = {}
      createForm.value.dynamicCodeMap.forEach((el, index) => {
        if (el.key && el.value) {
          createForm.value.extra[el.key] = el.value
        } else {
          warningStr += index + 1 + ','
        }
      })
      if (warningStr) {
        ElMessage.error(`第${warningStr}条数据,key或value为空，请检查`)
        return
      }
      const keys = tree.value.getCheckedKeys().splice(-1, 1)
      if (keys.length) {
        createForm.value.parentId = Number(keys.join(','))
      }
      if (createForm.value.id) {
        editConfirm()
      } else {
        createPermission(JSON.stringify(createForm.value)).then((res) => {
          if (res.code === 200) {
            ElMessage({ type: 'success', message: t('messages.sys_$message_success_save') })
            create_visible.value = false
            createForm.value = JSON.parse(JSON.stringify(defaultCreatForm))
            fetchData()
          } else {
            ElMessage({ type: 'error', message: '创建失败' })
          }
        })
      }
    } else {
      console.log('error submit!!')
      return false
    }
  })
}

const handleEdit = async (a, b) => {
  create_visible.value = true
  const p = new Promise((resolve, reject) => {
    getTreePerm().then((res) => {
      createTreeData.value = res.data
      resolve(createTreeData.value)
    })
  })
  const q = new Promise((resolve, reject) => {
    getListAllPerm().then((res) => {
      createList.value = res.data || []
      resolve(createList.value)
    })
  })

  const r = new Promise((resolve, reject) => {
    getPerminssionById(b.id).then((res) => {
      if (!res.data.extra) {
        res.data.extra = {}
      }
      const keys = Object.keys(res.data.extra)
      keys.forEach((ele) => {
        createForm.value.dynamicCodeMap.push({
          key: ele,
          value: res.data.extra[ele],
        })
      })
      Object.assign(createForm.value, res.data)
      console.log('createForm', createForm.value)
      resolve(createForm.value.parentId)
    })
  })

  const result = await Promise.all([p, q, r])
  console.log('result=>', result)
  result[1].forEach((ele) => {
    if (ele.id === result[2]) {
      expandKeys.value = [ele.id]
      tree.value.setCheckedNodes([ele])
    }
  })
}

const handleEditcheckClick = (data, checked, node) => {
  i_tree.value++
  if (i_tree.value % 2 == 0) {
    if (checked) {
      tree.value.setCheckedNodes([data])
    } else {
      tree.value.setCheckedNodes([])
    }
  }
}

const editCancel = () => {
  create_visible.value = false
  createForm.value = {}
}

const editConfirm = () => {
  const keys = tree.value.getCheckedKeys().splice(-1, 1)
  if (keys.length) {
    createForm.value.parentId = Number(keys.join(','))
  }
  let warningStr = ''
  createForm.value.dynamicCodeMap.forEach((el, index) => {
    if (el.key && el.value) {
      createForm.value.extra[el.key] = el.value
    } else {
      warningStr += index + 1 + ','
    }
  })
  if (warningStr) {
    ElMessage.error(`第${warningStr}条数据,key或value为空，请检查`)
    return
  }
  updatePermission(createForm.value).then((res) => {
    if (res.code === 200) {
      ElMessage({ type: 'success', message: '修改成功' })
      create_visible.value = false
      createForm.value = JSON.parse(JSON.stringify(defaultCreatForm))
      fetchData()
    }
  })
}

onMounted(() => {
  fetchData()
})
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
  color: #409eff;
  font-size: 16px;
}

.tree-wrap {
  height: 46vh;
  width: 600px;
  overflow-y: scroll;
  border: 1px solid #e4dcdc;
  border-radius: 6px;
  padding: 10px 0;
}
.inputStyle {
  width: 230px;
}
.extraContain {
  width: 100%;
  margin: 0 40px;
  margin-bottom: 10px;
}
.noticeStyle {
  font-size: 16px;
  font-weight: bold;
}
.btnStyle {
  width: 90%;
  background: #409eff;
  height: 40px;
  line-height: 40px;
  text-align: center;
  font-size: 16px;
  color: white;
  border-radius: 4px;
}
</style>
