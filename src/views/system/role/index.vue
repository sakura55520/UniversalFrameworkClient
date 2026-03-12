<template>
  <div class="admin_wrapper">
    <!-- 原有搜索表单 -->
    <el-form :inline="true" :model="searchForm" @keyup.enter.native="handleSearch" @submit.native.prevent>
      <div class="search-header-style">
        <el-form-item :label="t('messages.user_functionRoleNames')">
          <el-input v-model="searchForm['name.EQ']" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">{{
              t('messages.current_search')
            }}</el-button>
          <el-button :icon="RefreshLeft" @click="resetData">{{
              t('messages.current_clear')
            }}</el-button>
        </el-form-item>
      </div>
    </el-form>

    <!-- 原有表格 -->
    <div class="admin-table-wrap">
      <div style="margin-bottom: 8px">
        <el-button type="primary" :icon="Plus" @click="handleCreate">{{
            t('messages.current_create')
          }}</el-button>
        <!-- 新增：复制按钮 -->
        <el-button type="success" :icon="DocumentCopy" @click="handleCopy">{{
            t('messages.current_copy')
          }}</el-button>
      </div>
      <el-table
        :data="tableData"
        auto-fit-column
        border
        stripe
        fit
        highlight-current-row
        class="admin_table"
      >
        <el-table-column type="index" width="50" />
        <el-table-column prop="name" :label="t('messages.user_functionRoleNames')" />
        <el-table-column prop="description" :label="t('messages.current_description')" />
        <el-table-column :label="t('messages.sys_table_Handle')" min-width="180">
          <template v-slot="scope">
            <el-button
              class="table-textBtn"
              type="text"
              @click="sharePermission(scope.$index, scope.row)"
            >{{ t('messages.role_menuPermissions') }}</el-button
            >
            <el-button class="table-textBtn" type="text" @click="handleEdit(scope.row)">{{
                t('messages.role_dataPermissions')
              }}</el-button>
            <el-button class="table-textBtn" type="text" @click="showUserList(scope.row)">{{
                t('messages.User_Management')
              }}</el-button>
            <el-button
              class="table-textBtn"
              type="text"
              @click="handleDelete(scope.$index, scope.row)"
            >
              <el-icon>
                <Delete />
              </el-icon>
            </el-button>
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

    <!-- 原有角色编辑弹窗 -->
    <FiledRole
      v-model:dialogFormVisible="dialogVisible"
      :rowData="rowData"
      :dialogStatus="title"
      @fetchData="fetchData"
    />

    <!-- 原有权限编辑弹窗 -->
    <el-dialog
      v-model="editPerm_visible"
      :title="t('messages.role_associatePermissions')"
      width="800px"
      @opened="opened"
      @close="openedVisible = false"
    >
      <el-form>
        <el-form-item :label="t('messages.role_permissionName')" label-width="140px">
          <el-tree
            v-if="permData.length > 0"
            ref="permTreeRef"
            :data="permData"
            :props="defaultProps"
            @check-change="handleCheckChange"
            :check-strictly="true"
            style="width: 450px; fontsize: 16px"
            show-checkbox
            node-key="id"
          >
          </el-tree>
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="editPermCancel">{{ t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="editPermConfirm">{{
              t('messages.current_confirm')
            }}</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 用户列表对话框 -->
    <el-dialog
      v-model="userListVisible"
      :title="t('messages.User_Management')"
      width="80%"
      top="5vh"
    >
      <div class="user-list-container">
        <!-- 添加用户按钮 -->
        <div style="margin-bottom: 15px">
          <el-button type="primary" @click="showAddUserDialog">{{
              t('messages.role_add_user')
            }}</el-button>
        </div>

        <el-table
          :data="userTableData"
          border
          stripe
          fit
          highlight-current-row
          class="admin_table"
          v-loading="userLoading"
        >
          <el-table-column type="index" width="50" />
          <el-table-column
            prop="loginName"
            :label="t('messages.current_loginName')"
            min-width="120"
          />
          <el-table-column
            prop="realName"
            :label="t('messages.current_realName')"
            min-width="120"
          />
          <el-table-column prop="workNo" :label="t('messages.current_workNo')" min-width="100" />
          <el-table-column
            prop="className"
            :label="t('messages.current_className')"
            min-width="80"
          />
          <el-table-column
            prop="classTeam"
            :label="t('messages.current_classTeam')"
            min-width="100"
          />
          <el-table-column prop="post" :label="t('messages.current_post')" min-width="120" />
          <el-table-column prop="status" :label="t('messages.current_status')" min-width="100">
            <template v-slot="scope">
              <span class="status-icon">
                <div v-if="scope.row.status === 'enable'">
                  <el-tag type="success"
                  ><el-icon><Select /></el-icon>启用</el-tag
                  >
                </div>
                <div v-if="scope.row.status === 'disable'">
                  <el-tag type="error"
                  ><el-icon><CloseBold /></el-icon>禁用</el-tag
                  >
                </div>
                <div v-if="scope.row.status === 'original'">
                  <el-tag type="primary"
                  ><el-icon><Warning /></el-icon>需要修改密码</el-tag
                  >
                </div>
              </span>
            </template>
          </el-table-column>
          <el-table-column :label="t('messages.sys_table_Handle')" width="100">
            <template v-slot="scope">
              <el-button class="table-textBtn" type="text" @click="deleteUser(scope.row)">
                <el-icon>
                  <Delete />
                </el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-pagination
          :current-page="userCurrentPage"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="userPageSize"
          :total="userTotal"
          class="admin_pagination"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleUserSizeChange"
          @current-change="handleUserCurrentChange"
        />
      </div>
    </el-dialog>

    <!-- 新增：添加用户对话框 -->
    <el-dialog v-model="addUserDialogVisible" :title="t('messages.role_add_user')" width="700px">
      <!-- 搜索和选择用户 -->
      <el-form>
        <el-form-item :label="t('messages.role_search_user')">
          <el-select
            v-model="selectedUser"
            filterable
            remote
            reserve-keyword
            :remote-method="searchUsers"
            :loading="userSearchLoading"
            :placeholder="t('messages.role_search_user_placeholder')"
            style="width: 100%"
            @change="addToSelectedList"
          >
            <el-option
              v-for="item in userSearchResults"
              :key="item.id"
              :value="item"
              :label="`${item.loginName} - ${item.realName}`"
            >
              <div style="display: flex; justify-content: space-between">
                <span>{{ item.loginName }}</span>
                <span style="color: #8492a6; margin-left: 15px">{{ item.realName }}</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>

      <!-- 已选用户列表 -->
      <el-divider>{{ t('messages.role_selected_users') }}</el-divider>
      <el-table :data="selectedUsers" border style="width: 100%">
        <el-table-column :label="t('messages.current_loginName')" prop="loginName" />
        <el-table-column :label="t('messages.current_realName')" prop="realName" />
        <el-table-column :label="t('messages.sys_table_Handle')" width="80">
          <template v-slot="scope">
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              circle
              @click="removeSelectedUser(scope.$index)"
            />
          </template>
        </el-table-column>
      </el-table>

      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="addUserDialogVisible = false">{{
              t('messages.current_close')
            }}</el-button>
          <el-button type="primary" @click="saveSelectedUsers" :loading="saveLoading">
            {{ t('messages.current_save') }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 新增：复制角色对话框 -->
    <el-dialog v-model="copyDialogVisible" :title="t('messages.role_copy_title')" width="500px">
      <el-form :model="copyForm" label-width="120px">
        <el-form-item :label="t('messages.user_functionRoleNames')" required>
          <el-input v-model="copyForm.name" />
        </el-form-item>
        <el-form-item :label="t('messages.current_description')">
          <el-input
            v-model="copyForm.description"
          />
        </el-form-item>
        <el-form-item :label="t('messages.role_copy_source')" required>
          <el-select
            v-model="copyForm.fromRoleId"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="item in roleOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="copyDialogVisible = false">{{ t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="confirmCopy" :loading="copyLoading">
            {{ t('messages.current_confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import * as Api from '@/api/role/role'
import * as RoleUser from '@/api/role/roleUser'
import {
  getRoleById,
  getTreePerm,
  getUserListByPage,
  roleEditPermission,
  userAddRole,
  userEditRole,
} from '@/api/system.js'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, DocumentCopy, Plus, RefreshLeft, Search } from '@element-plus/icons-vue'
import FiledRole from './components/filedRole'
import { cloneDeep } from 'lodash-es'
import { defineProps, onMounted, ref,nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const props = defineProps({
  type: {
    type: Number,
    default: 1,
  },
})
const searchForm = ref({})
const tableData = ref([])
const title = ref('')
const rowData = ref({})
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const dialogVisible = ref(false)
const editPerm_visible = ref(false)
const permData = ref([])
const roleId = ref(null)
const permTreeRef = ref(null)
const defaultProps = ref({
  children: 'children',
  label: 'name',
})

// 用户列表相关变量
const userListVisible = ref(false)
const userTableData = ref([])
const userCurrentPage = ref(1)
const userPageSize = ref(10)
const userTotal = ref(0)
const userLoading = ref(false)
const currentRole = ref(null)

// 新增：添加用户对话框相关变量
const addUserDialogVisible = ref(false)
const userSearchResults = ref([])
const userSearchLoading = ref(false)
const selectedUser = ref(null)
const selectedUsers = ref([])
const saveLoading = ref(false)

// 新增：复制角色相关变量
const copyDialogVisible = ref(false)
const openedVisible = ref(false)
const copyForm = ref({
  name: '',
  description: '',
  fromRoleId: null
})
const roleOptions = ref([])
const copyLoading = ref(false)

onMounted(() => {
  fetchData()
})
function fetchData(p = currentPage.value) {
  currentPage.value = p
  Api.listByPage({
    ...searchForm.value,
    ['type.EQ']: props.type.value,
    rows: pageSize.value,
    page: p,
  }).then((res) => {
    tableData.value = res.data
    total.value = res.total
  })
}
async function sharePermission(a, b) {
  roleId.value = b.id
  editPerm_visible.value = true
  openedVisible.value = false
  const res = await getTreePerm()
  permData.value = res.data
  nextTick(()=>{
    getRoleById(b.id).then((res) => {
      const temp = res.data.authPermissions.map((el) => el.id)
      permTreeRef.value.setCheckedKeys(temp)
    })
  })
}
function opened() {
  setTimeout(() => {
    openedVisible.value = true
  }, 800)
}
function editPermCancel() {
  editPerm_visible.value = false
  permData.value = []
}
function editPermConfirm() {
  const permForm = {}
  permForm.permissionIds = permTreeRef.value.getCheckedKeys().join(',')
  permForm.roleId = roleId.value
  roleEditPermission(permForm).then((res) => {
    if (res.code === 200) {
      ElMessage({
        type: 'success',
        message: t('messages.role_associatePermissions') + t('messages.current_success'),
      })
      editPerm_visible.value = false
      permData.value = []
      fetchData()
    }
  })
}
function resetData() {
  searchForm.value = {}
  fetchData()
}
function handleSearch() {
  fetchData(1)
}
function handleSizeChange(val) {
  pageSize.value = val
  fetchData()
}
function handleCurrentChange(val) {
  currentPage.value = val
  fetchData(val)
}
// 创建
function handleCreate() {
  rowData.value = {}
  title.value = 'create'
  dialogVisible.value = true
}
// 编辑
function handleEdit(row) {
  dialogVisible.value = true
  title.value = 'update'
  rowData.value = cloneDeep(row)
}
function handleDelete(a, b) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteByIds(b.id).then((res) => {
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

// 显示用户列表
function showUserList(row) {
  currentRole.value = row
  userListVisible.value = true
  userCurrentPage.value = 1
  fetchUserData()
}

// 获取用户列表数据
function fetchUserData() {
  userLoading.value = true
  RoleUser.getUsersByRoleId(currentRole.value.id, {
    rows: userPageSize.value,
    page: userCurrentPage.value,
  })
    .then((res) => {
      if (res.code === 200) {
        userTableData.value = res.data.data
        userTotal.value = res.data.total
      } else {
        ElMessage.error(res.msg)
      }
    })
    .catch((error) => {
      ElMessage.error(t('messages.fail'))
      console.error('Fetch user data error:', error)
    })
    .finally(() => {
      userLoading.value = false
    })
}

// 用户列表分页大小变化
function handleUserSizeChange(val) {
  userPageSize.value = val
  fetchUserData()
}

// 用户列表页码变化
function handleUserCurrentChange(val) {
  userCurrentPage.value = val
  fetchUserData()
}

//设置选中父节点后选中全部子节点
function handleCheckChange(node, checked){
  if(!openedVisible.value)return
  // 递归设置子节点的选中状态
  const setChildrenChecked = (childrenNodes, checkedStatus) => {
    if (childrenNodes && childrenNodes.length > 0) {
      childrenNodes.forEach((childNode) => {
        permTreeRef.value.setChecked(childNode, checkedStatus, false);
        setChildrenChecked(childNode.children, checkedStatus);
      });
    }
  };

  setChildrenChecked(node.children, checked);
};
// 删除用户
function deleteUser(user) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_confirm'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      return RoleUser.deleteByRoleIdAndUserId(currentRole.value.id, user.id)
    })
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success(t('messages.role_remove_user_success'))
        fetchUserData()
      } else {
        ElMessage.error(res.msg || t('messages.role_remove_user_failed'))
      }
    })
    .catch((error) => {
      if (error && (error === 'cancel' || error.message === 'cancel')) {
        // 用户取消操作
      } else {
        ElMessage.error(t('messages.role_remove_user_failed'))
        console.error('Delete user error:', error)
      }
    })
}

// 新增：显示添加用户对话框
function showAddUserDialog() {
  addUserDialogVisible.value = true
  userSearchResults.value = []
  selectedUsers.value = []
  selectedUser.value = null
}

// 新增：搜索用户
function searchUsers(query) {
  if (!query) {
    userSearchResults.value = []
    return
  }

  userSearchLoading.value = true
  getUserListByPage({
    'real_name.LIKE': query,
    rows: 10,
    page: 1,
  })
    .then((res) => {
      if (res.code === 200) {
        userSearchResults.value = res.data
      } else {
        ElMessage.error(res.msg || t('messages.current_search_failed'))
      }
    })
    .catch((error) => {
      ElMessage.error(t('messages.current_search_failed'))
      console.error('Search users error:', error)
    })
    .finally(() => {
      userSearchLoading.value = false
    })
}

// 新增：添加用户到已选列表
function addToSelectedList(user) {
  if (!user || selectedUsers.value.some((u) => u.id === user.id)) {
    selectedUser.value = null
    return
  }

  selectedUsers.value.push(user)
  selectedUser.value = null
}

// 新增：从已选列表中移除用户
function removeSelectedUser(index) {
  selectedUsers.value.splice(index, 1)
}

// 新增：保存已选用户
function saveSelectedUsers() {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning(t('messages.role_no_user_selected'))
    return
  }

  saveLoading.value = true

  const params = selectedUsers.value.map((user) => ({
    userId: user.id,
    roleId: currentRole.value.id,
  }))

  userAddRole(params)
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success(t('messages.success'))
        addUserDialogVisible.value = false
        fetchUserData() // 刷新用户列表
      } else {
        ElMessage.error(res.msg || t('messages.fail'))
      }
    })
    .catch((error) => {
      ElMessage.error(t('messages.fail'))
      console.error('Save selected users error:', error)
    })
    .finally(() => {
      saveLoading.value = false
    })
}

// 新增：处理复制按钮点击
function handleCopy() {
  // 获取角色列表作为下拉选项
  Api.selectList().then(res => {
    if (res.code === 200) {
      roleOptions.value = res.data
      copyForm.value = {
        name: '',
        description: '',
        fromRoleId: null
      }
      copyDialogVisible.value = true
    }
  }).catch(error => {
    console.error('Fetch role list error:', error)
  })
}

// 新增：确认复制角色
function confirmCopy() {
  if (!copyForm.value.name) {
    ElMessage.warning(t('messages.role_name_required'))
    return
  }

  if (!copyForm.value.fromRoleId) {
    ElMessage.warning(t('messages.role_source_required'))
    return
  }

  copyLoading.value = true
  Api.copy(copyForm.value).then(res => {
    if (res.code === 200) {
      ElMessage.success(t('messages.role_copy_success'))
      copyDialogVisible.value = false
      fetchData() // 刷新角色列表
    } else {
      ElMessage.error(res.msg || t('messages.role_copy_failed'))
    }
  }).catch(error => {
    console.error('Copy role error:', error)
  }).finally(() => {
    copyLoading.value = false
    fetchData()
  })
}
</script>

<style scoped>
.user-list-container {
  padding: 10px 0;
}
.admin_table {
  margin-bottom: 20px;
}
.admin_pagination {
  text-align: right;
}
.table-textBtn {
  margin-right: 8px;
}

/* 新增：已选用户列表样式 */
.selected-user-list {
  margin-top: 15px;
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid #e6e6e6;
  border-radius: 4px;
}

.selected-user-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.selected-user-item:last-child {
  border-bottom: none;
}
</style>
