<template>
  <div class="admin_wrapper">
    <el-form :inline="true" :model="searchForm" @keyup.enter.native="handleSearch">
      <div class="search-header-style">
        <el-form-item :label="t('messages.current_loginName')">
          <el-input v-trim v-model="searchForm['login_name.LIKE']" />
        </el-form-item>
        <el-form-item :label="t('messages.current_realName')">
          <el-input v-model="searchForm['real_name.LIKE']" />
        </el-form-item>
        <el-form-item :label="t('messages.current_workNo')">
          <el-input v-model="searchForm['work_no.LIKE']" />
        </el-form-item>
        <el-form-item :label="t('messages.current_post')">
          <el-input v-model="searchForm['post.LIKE']" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">{{
              t('messages.current_search')
            }}</el-button>
          <el-button :icon="RefreshLeft" @click="resetData">{{
              t('messages.current_clear')
            }}</el-button>
          <upload-excel :action="importUrl" :callback="handleSearch" style="margin-left: 10px">{{
              t('messages.current_import')
            }}</upload-excel>
        </el-form-item>
      </div>
    </el-form>

    <div class="admin-table-wrap">
      <el-button type="primary" style="margin-bottom: 8px" :icon="Plus" @click="handleCreate">{{
          t('messages.current_create')
        }}</el-button>
      <el-table
        :data="tableData"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
        @current-change="tableCurrentChange"
      >
        <el-table-column type="index" width="50" />
        <el-table-column prop="loginName" :label="t('messages.current_loginName')" />
        <el-table-column prop="realName" :label="t('messages.current_realName')" />
        <el-table-column prop="status" :label="t('messages.current_status')" min-width="100">
          <template v-slot="scope">
            <span class="status-icon">
              <div v-if="scope.row.status === 'enable'">
                <el-tag type="success"
                ><el-icon><Select /></el-icon>{{t('messages.enable')}}</el-tag
                >
              </div>
              <div v-if="scope.row.status === 'disable'">
                <el-tag type="error"
                ><el-icon><CloseBold /></el-icon>{{t('messages.disable')}}</el-tag
                >
              </div>
              <div v-if="scope.row.status === 'original'">
                <el-tag type="primary"
                ><el-icon><Warning /></el-icon>{{t('messages.status_original')}}
                  <el-tooltip
                    effect="dark"
                    placement="top"
                    :content="t('messages.status_original_tooltip')"
                  >
                    <el-icon class="tooltip-icon"><InfoFilled /></el-icon> </el-tooltip
                  ></el-tag>
              </div>
            </span>
          </template>
        </el-table-column>
        <el-table-column :label="t('messages.CharacterDescription_i18')" class-name="role-description" min-width="150">
          <template v-slot="scope">
            <span v-if="scope.row.roles && scope.row.roles.length">
              {{ scope.row.roles.map((role) => role.description).join(', ') }}
            </span>
            <span v-else>{{t('messages.NoRole_i18')}}</span>
          </template>
        </el-table-column>
        <el-table-column prop="post" :label="t('messages.current_post')" />
        <el-table-column prop="workNo" :label="t('messages.current_workNo')" />
        <!--        <el-table-column prop="className" :label="t('messages.current_className')" />-->
        <!--        <el-table-column prop="classTeam" :label="t('messages.current_classTeam')" />-->
        <!--        <el-table-column prop="functionRoleNames" :label="t('messages.user_functionRoleNames')" />-->
        <!--        <el-table-column prop="phoneNo" :label="t('messages.current_phoneNo')" />-->
        <!--        <el-table-column prop="email" :label="t('messages.current_email')" />-->
        <el-table-column
          prop="gmtCreate"
          :label="t('messages.current_createTime')"
          min-width="120"
        />
        <el-table-column :label="t('messages.sys_table_Handle')" min-width="320" fixed="right">
          <template v-slot="scope">
            <el-button
              class="table-textBtn"
              type="text"
              @click="handlUserGroup(scope.row)"
            >{{ t('messages.AssignUserGroup_i18') }}
            </el-button>
            <el-button
              class="table-textBtn"
              type="text"
              @click="handlAllot(scope.$index, scope.row)"
            >{{ t('messages.user_assigningRoles') }}
            </el-button>

            <!-- 启用按钮 - 只在状态为disable时显示 -->
            <el-button
              v-if="scope.row.status === 'disable' && scope.row.loginName !== 'admin'"
              type="text"
              @click="handleEnable(scope.row)"
              class="table-textBtn"
            >
              <el-icon style="vertical-align: middle">
                <Check />
              </el-icon>
              {{ t('messages.enable') }}
            </el-button>

            <!-- 禁用按钮 - 只在状态为enable时显示 -->
            <el-button
              v-if="scope.row.status !== 'disable' && scope.row.loginName !== 'admin'"
              type="text"
              @click="handleDisable(scope.row)"
              class="table-textBtn"
            >
              <el-icon style="vertical-align: middle">
                <Close />
              </el-icon>
              {{ t('messages.disable') }}
            </el-button>

            <template v-if="scope.row.loginName !== 'admin'">
              <el-button
                type="text"
                @click="handleEdit(scope.$index, scope.row)"
                class="table-textBtn"
              >
                <el-icon style="vertical-align: middle">
                  <EditPen />
                </el-icon>
              </el-button>
              <el-button type="text" @click="handleDelete(scope.$index, scope.row)">
                <el-icon style="vertical-align: middle" class="table-delBtn">
                  <Delete />
                </el-icon>
              </el-button>
            </template>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        :current-page="currentPage"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="pageSize"
        :total="total"
        class="admin_pagination"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
    <el-dialog
      draggable
      v-model="dialogFormVisible"
      :title="t(`messages.${textMap[dialogStatus]}`)"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="dataFormRef"
        :model="temp"
        :rules="rules"
        :inline="true"
        class="user-form-dialog"
        label-width="120px">
        <el-form-item :label="t('messages.current_loginName')" prop="loginName">
          <el-input v-trim v-model="temp.loginName" class="inputStyle" auto-complete="off" />
        </el-form-item>
        <el-form-item :label="t('messages.current_realName')" prop="realName">
          <el-input v-model="temp.realName" maxlength="20" class="inputStyle" auto-complete="off" />
        </el-form-item>
        <el-form-item :label="t('messages.current_password')" prop="password">
          <el-input
            v-model="temp.password"
            type="password"
            class="inputStyle"
            :placeholder="t('messages.user_password_rules')"
            auto-complete="off"
          />
        </el-form-item>
        <el-form-item :label="t('messages.current_post')" prop="post">
          <el-input v-model="temp.post" auto-complete="off" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="t('messages.current_phoneNo')">
          <el-input v-model="temp.phoneNo" auto-complete="off" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="t('messages.current_workNo')" prop="workNo">
          <el-input v-model="temp.workNo" auto-complete="off" class="inputStyle" />
        </el-form-item>
        <el-form-item :label="t('messages.current_className')" prop="className">
          <el-select
            v-model="temp.className"
            :placeholder="t('messages.current_select_placeholder')"
            class="inputStyle"
          >
            <el-option
              v-for="(item, index) in classNameList"
              :key="index"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('messages.current_classTeam')" prop="classTeam">
          <el-select
            v-model="temp.classTeam"
            :placeholder="t('messages.current_select_placeholder')"
            class="inputStyle"
          >
            <el-option
              v-for="(item, index) in classNoList"
              :key="index"
              :label="item.name"
              :value="item.name"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="t('messages.current_email')">
          <el-input v-model="temp.email" auto-complete="off" class="inputStyle" />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{
              t('messages.current_close')
            }}</el-button>
          <el-button
            type="primary"
            @click="dialogStatus === 'create' ? createConfirm() : editConfirm()"
          >{{ t('messages.current_confirm') }}</el-button
          >
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="editRole_visible" :title="t('messages.bindRole')" width="800px">
      <el-checkbox
        :indeterminate="isIndeterminate"
        v-model="checkAll"
        @change="handleCheckAllChange"
      >{{ t('messages.sys_button_All') }}</el-checkbox
      >
      <el-form label-position="top">
        <el-form-item :label="t('messages.user_roleList')">
          <el-checkbox-group v-model="editRoleForm" @change="handleRoleCheckChange">
            <el-checkbox v-for="item in roleList" :key="item.id" :label="item.id" border>
              {{item.name}} / {{ item.description }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="editRoleCancel">{{ t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="editRoleConfirm">{{
              t('messages.current_confirm')
            }}</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="userGroup_visible" :title="t('messages.AssociatedUserGroup_i18')" width="800px">
      <el-checkbox
        :indeterminate="isIndeterminate"
        v-model="checkAll"
        @change="handleCheckAllChange"
      >{{ t('messages.sys_button_All') }}</el-checkbox
      >
      <el-form label-position="top">
        <el-form-item :label="t('messages.UserGroupList_i18')">
          <el-checkbox-group v-model="editUserGroupList" @change="handleUserGroupCheckChange">
            <el-checkbox v-for="item in userGroupList" :key="item.id" :label="item.id" border>
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="userGroup_visible = false;userGroupList=[]">{{ t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="editUserGroupConfirm">{{
              t('messages.current_confirm')
            }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { Check, Close, Delete, EditPen, Plus, RefreshLeft, Search, Warning } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createUser,
  deleteUser,
  downloadExcelUrl,
  getRoleListAll,
  getRolesByUserId,
  getUserById,
  getUserListByPage,
  importUrl,
  updateUser,
  userEditRole,
  getUserGroup,
  batchSaveUserGroup
} from '@/api/system.js'
import { downLoadExcel, formDataExportExcel } from '@/utils/exportExcel.js'
import * as currencyApi from '@/api/currencyApi'
import UploadExcel from '@/components/File/UploadExcel.vue'
import { validPassword } from '@/utils/validate.js'
import { className, classNo } from '@/api/login.js'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const defaultSearchForm = {
  'login_name.LIKE': '',
  'real_name.LIKE': '',
  'work_no.LIKE': '',
  'post.LIKE': '',
}
const defaultForm = {
  loginName: null,
  realName: null,
  password: null,
  phoneNo: null,
  workNo: null,
  post: null,
  // cardNumber: null,
  className: null,
  classTeam: null,
  email: null,
}
const searchForm = reactive({ ...defaultSearchForm })
let classNameList = reactive([])
let classNoList = reactive([])
const tableData = ref([])
const currentRow = ref(null)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogFormVisible = ref(false)
const dialogStatus = ref('')
const activeName = ref('1')
const textMap = ref({
  create: 'current_create',
  update: 'current_update',
})
const temp = ref({ ...defaultForm })
const editRole_visible = ref(false)
const userGroup_visible = ref(false)
const editRoleForm = ref([])
const roleList = ref([])
const userGroupList = ref([])
const editUserGroupList = ref([])
const userId = ref(0)
const isIndeterminate = ref(true)
const checkAll = ref(false)
const downloadUrl = ref(downloadExcelUrl)
const dataFormRef = ref(null)
// let importUrl = ref(importUrl)
//   }
// },
const rules = computed(() => {
  const validatePass = (rule, value, callback) => {
    if (!value) {
      callback(new Error(t('messages.current_required')))
    } else if (!validPassword(value)) {
      callback(new Error(t('messages.user_password_rules')))
    } else {
      callback()
    }
  }
  return {
    loginName: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
    realName: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
    password: [
      { required: true, message: t('messages.current_required'), trigger: 'blur' },
      { validator: validatePass, trigger: 'blur' },
    ],
    workNo: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
    post: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
    className: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
    classTeam: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  }
})
onMounted(() => {
  fetchData()
  getClassNameAndclassNo()
})
// methods: {
// 下载导入模板
function downloadTemplate() {
  const baseUrl = import.meta.env.VITE_BASE_API
  formDataExportExcel(`${downloadUrl.value}`, {}).then((res) => {
    downLoadExcel(res, `${t('messages.user_importName')}.xlsx`)
  })
}
//班组和班次下拉框数据获取
function getClassNameAndclassNo() {
  className().then((res) => {
    classNameList = res.data
  })
  classNo().then((res) => {
    classNoList = res.data
  })
}
function resetData() {
  Object.assign(searchForm, defaultSearchForm)
  currentPage.value = 1
  fetchData()
}
function handleCheckAllChange(val) {
  editRoleForm.value = val ? roleList.value.map((item) => item.id) : []
  isIndeterminate.value = false
}
function handleRoleCheckChange(value) {
  const checkedCount = value.length
  const length = roleList.value.length
  checkAll.value = checkedCount === length
  isIndeterminate.value = checkedCount > 0 && checkedCount !== length
}
function fetchData(p = 1) {
  currentPage.value = p
  const form = {
    rows: pageSize.value,
    page: p,
    ...searchForm,
  }
  getUserListByPage(form).then((res) => {
    tableData.value = res.data
    total.value = res.total
  })
}
function handleSearch() {
  fetchData()
}
function handleDelete(a, b) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      deleteUser(b.id).then((res) => {
        if (res.code === 200) {
          ElMessage({
            type: 'success',
            message: t('messages.current_page_del_success'),
          })
          fetchData()
        }
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
    })
}
function tableCurrentChange(val) {
  currentRow.value = val
}
function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}
function handleCurrentChange(val) {
  currentPage.value = val
  fetchData(val)
}
//  新建
function handleCreate() {
  temp.value = {}
  dialogFormVisible.value = true
  dialogStatus.value = 'create'
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function createConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      createUser(JSON.stringify(temp.value)).then((res) => {
        if (res.code === 200) {
          const language = localStorage.getItem('locale')
          ElMessage.success(
            t('messages.success', { operate: language == 'zh' ? '创建' : 'Create' }),
          )
          dialogFormVisible.value = false
          fetchData()
        } else {
          const language = localStorage.getItem('locale')
          ElMessage.success(t('messages.error', { operate: language == 'zh' ? '创建' : 'Create' }))
        }
      })
    }
  })
}
// 编辑
function handleEdit(a, b) {
  getUserById({ ['id.EQ']: b.id }).then((res) => {
    if (res.code === 200 && res.data.length > 0) {
      dialogFormVisible.value = true
      dialogStatus.value = 'update'
      temp.value = Object.assign({}, defaultForm, res.data[0])
      $nextTick(() => {
        dataFormRef.value.clearValidate()
      })
    } else {
      ElMessage.warning(t('messages.returnInfo_error'))
    }
  })
}
function editConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      updateUser(temp.value).then((res) => {
        if (res.code === 200) {
          fetchData()
          dialogFormVisible.value = false
          const language = localStorage.getItem('locale')
          ElMessage.success(t('messages.success', { operate: language == 'zh' ? '编辑' : 'Edit' }))
        }
      })
    }
  })
}
// 禁用用户
function handleDisable(row) {
  ElMessageBox.confirm(
    t('messages.user_disable_confirm', { name: row.realName || row.loginName }),
    t('messages.current_message_box'),
    {
      confirmButtonText: t('messages.current_confirm'),
      cancelButtonText: t('messages.current_close'),
      type: 'warning',
    }
  )
    .then(() => {
      const userData = { ...row, status: 'disable' }
      updateUser(userData).then((res) => {
        if (res.code === 200) {
          ElMessage.success(t('messages.success'))
          fetchData()
        } else {
          ElMessage.error(t('messages.fail'))
        }
      })
    })
    .catch(() => {
      ElMessage.info(t('messages.cancel'))
    })
}
// 启用用户
function handleEnable(row) {
  ElMessageBox.confirm(
    t('messages.user_enable_confirm', { name: row.realName || row.loginName }),
    t('messages.current_message_box'),
    {
      confirmButtonText: t('messages.confirm'),
      cancelButtonText: t('messages.cancel'),
      type: 'warning',
    }
  )
    .then(() => {
      const userData = { ...row, status: 'original' }
      updateUser(userData).then((res) => {
        if (res.code === 200) {
          ElMessage.success(t('messages.success'))
          fetchData()
        } else {
          ElMessage.error(t('messages.fail'))
        }
      })
    })
    .catch(() => {
      ElMessage.info(t('messages.cancel'))
    })
}
// 关联 角色
function handlAllot(a, b) {
  userId.value = b.id
  activeName.value = '1'
  editRole_visible.value = true
  getRoleListAll().then((res) => {
    roleList.value = res.data
    getRolesByUserId({ ['user_id.EQ']: b.id }).then((res) => {
      if (res.data) {
        editRoleForm.value = res.data.map((item) => item.roleId)
        handleRoleCheckChange(editRoleForm.value)
      } else {
        editRoleForm.value = []
      }
    })
  })
}

// 关联 用户组
function handlUserGroup( b) {
  userId.value = b.id
  userGroup_visible.value = true
  currencyApi.currencyPost('GeneralController/selectPage?rows=10000&page=1&pageKey=7545611f',{pageKey:'7545611f'}).then((res) => {
    userGroupList.value = res.data
    getUserGroup(b.id).then((res) => {
      if (res.data) {
        editUserGroupList.value = res.data.map((item) => item.id)
      } else {
        editUserGroupList.value = []
      }
      handleUserGroupCheckChange(editUserGroupList.value)
    })
  })
}

function handleUserGroupCheckChange(value){
  const checkedCount = value.length
  const length = userGroupList.value.length
  checkAll.value = checkedCount === length
  isIndeterminate.value = checkedCount > 0 && checkedCount !== length
  console.log(isIndeterminate.value,'isIndeterminate.value');
  
}

function editUserGroupConfirm(){
  const saveList = editUserGroupList.value.map(groupId => {
    return {
      groupId,
      userId:userId.value
    }
  })
  batchSaveUserGroup(saveList).then(res => {
    ElMessage.success(t('messages.AssignUserGroup_i18')+t('messages.success'))
    userGroup_visible.value = false
    editUserGroupList.value = []
    fetchData()
  })
}

function editRoleConfirm() {
  const list = []
  editRoleForm.value.forEach((element) => {
    list.push({
      userId: userId.value,
      roleId: element,
    })
  })
  userEditRole(list).then((res) => {
    if (res.code === 200) {
      ElMessage.success(t('messages.pageConfig_associationSuccess'))
      editRole_visible.value = false
      editRoleForm.value = []
    }
  })
}
function editRoleCancel() {
  editRole_visible.value = false
  editRoleForm.value = []
}
// },
// }
</script>
<style lang="less" scoped>
.inputStyle {
  width: 268px !important;
}
.el-form-item {
  margin-bottom: 8px;
}

.admin_table {
  width: 100%;
}

.el-checkbox {
  // width: 150px;
  margin: 4px 10px;
}
.user-form-dialog :deep(.el-input__inner) {
  width: 246px;
}
:deep(.el-input__icon) {
  width: 70px;
}
</style>
