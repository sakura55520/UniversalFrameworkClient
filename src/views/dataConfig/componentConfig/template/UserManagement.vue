<!-- 用户管理 -->
<template>
  <el-dialog
      v-model="userListVisible"
      :title="$t('messages.User_Management')"
      width="80%"
      top="5vh">
      <div class="user-list-container">
        <!-- 添加用户按钮 -->
        <div style="margin-bottom: 15px">
          <el-button type="primary" @click="showAddUserDialog">{{$t('messages.role_add_user')}}</el-button>
        </div>

        <el-table
          :data="userTableData"
          border
          stripe
          fit
          highlight-current-row
          class="admin_table">
          <el-table-column type="index" width="50" />
          <el-table-column prop="loginName" :label="$t('messages.current_loginName')" min-width="120"/>
          <el-table-column prop="realName" :label="$t('messages.current_realName')" min-width="120"/>
          <el-table-column prop="workNo" :label="$t('messages.current_workNo')" min-width="100" />
          <el-table-column prop="className" :label="$t('messages.current_className')" min-width="80"/>
          <el-table-column prop="classTeam" :label="$t('messages.current_classTeam')" min-width="100"/>
          <el-table-column prop="post" :label="$t('messages.current_post')" min-width="120" />
          <el-table-column prop="status" :label="$t('messages.current_status')" min-width="100">
            <template v-slot="scope">
              <span class="status-icon">
                <div v-if="scope.row.status === 'enable'">
                  <el-tag type="success"><el-icon><Select /></el-icon>启用</el-tag>
                </div>
                <div v-if="scope.row.status === 'disable'">
                  <el-tag type="error"><el-icon><CloseBold /></el-icon>禁用</el-tag>
                </div>
                <div v-if="scope.row.status === 'original'">
                  <el-tag type="primary"><el-icon><Warning /></el-icon>需要修改密码</el-tag>
                </div>
              </span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('messages.sys_table_Handle')" width="100">
            <template v-slot="scope">
              <el-button class="table-textBtn" type="text" @click="deleteUser(scope.row)">
                <el-icon> <Delete /></el-icon>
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

      <!-- 新增：添加用户对话框 -->
    <el-dialog v-model="addUserDialogVisible" :title="$t('messages.role_add_user')" width="700px">
        <!-- 搜索和选择用户 -->
        <el-form>
          <el-form-item :label="$t('messages.role_search_user')">
            <el-select
              v-model="selectedUser"
              filterable
              remote
              reserve-keyword
              :remote-method="searchUsers"
              :loading="userSearchLoading"
              :placeholder="$t('messages.role_search_user_placeholder')"
              style="width: 100%"
              @change="addToSelectedList">
              <el-option
                v-for="item in userSearchResults"
                :key="item.id"
                :value="item"
                :label="`${item.loginName} - ${item.realName}`">
                <div style="display: flex; justify-content: space-between">
                  <span>{{ item.loginName }}</span>
                  <span style="color: #8492a6; margin-left: 15px">{{ item.realName }}</span>
                </div>
              </el-option>
            </el-select>
          </el-form-item>
        </el-form>

        <!-- 已选用户列表 -->
        <el-divider>{{ $t('messages.role_selected_users') }}</el-divider>
        <el-table :data="selectedUsers" border style="width: 100%">
          <el-table-column :label="$t('messages.current_loginName')" prop="loginName" />
          <el-table-column :label="$t('messages.current_realName')" prop="realName" />
          <el-table-column :label="$t('messages.sys_table_Handle')" width="80">
            <template v-slot="scope">
              <el-button type="danger" size="small" circle @click="removeSelectedUser(scope.$index)">
                <el-icon><Delete></Delete></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <template v-slot:footer>
          <div class="dialog-footer">
            <el-button @click="addUserDialogVisible = false">{{
                $t('messages.current_close')
              }}</el-button>
            <el-button type="primary" @click="saveSelectedUsers">
              {{ $t('messages.current_save') }}
            </el-button>
          </div>
        </template>
      </el-dialog>
    </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import {
  getRoleById,
  getTreePerm,
  getUserListByPage,
  roleEditPermission,
  userAddRole,
  userEditRole,
} from '@/api/system.js'
export default {
  data() {
    return {
      userListVisible:false,
      addUserDialogVisible:false,
      userSearchLoading:false,
      userSearchResults:[],
      selectedUsers:[],
      userTableData:[],
      currentRole:{}
    }
  },
  methods: {
    //初始化数据
    init(row){
      this.currentRole = row
      currencyApi.currencyPost(`UserGroupRelationController/users/${this.currentRole.id}`).then(res => {
        this.userTableData = res.data
        this.userListVisible = true
      })
    },
    //新增用户弹框
    showAddUserDialog() {
      this.addUserDialogVisible = true
      this.userSearchResults = []
      this.selectedUsers = []
      this.selectedUser = null
    },
    //删除用户
    deleteUser(user) {
      this.$confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning',
      }).then(() => {
        currencyApi.currencyPost(`UserGroupRelationController/deleteGroupUser/${this.currentRole.id}/${user.id}`).then(res => {
          this.$message.success(this.$t('messages.current_page_del_success'))
          this.init(this.currentRole)
        })
      })
    },
    //保存用户
    saveSelectedUsers() {
      if (this.selectedUsers.length === 0) {
        this.$message.warning(this.$t('messages.role_no_user_selected'))
        return
      }
      const params = this.selectedUsers.map((user) => ({
        userId: user.id,
        groupId: this.currentRole.id,
      }))

      currencyApi.currencyPost('UserGroupRelationController/batchSave', params).then((res) => {
        if (res.code === 200) {
          this.$message.success(this.$t('messages.success'))
          this.addUserDialogVisible = false
          this.init(this.currentRole) // 刷新用户列表
        } else {
          this.$message.error(res.msg || this.$t('messages.fail'))
        }
      })
    },
    //查询用户
    searchUsers(query) {
      if (!query) {
        this.userSearchResults = []
        return
      }
      this.userSearchLoading = true
      getUserListByPage({
        'real_name.LIKE': query,
        rows: 10,
        page: 1,
      }).then((res) => {
        if (res.code === 200) {
          this.userSearchResults = res.data
        } else {
          this.$message.error(res.msg || this.$t('messages.current_search_failed'))
        }
      })
      .catch((error) => {
        this.$message.error(this.$t('messages.current_search_failed'))
      }).finally(() => {
        this.userSearchLoading = false
      })
    },
    addToSelectedList(user) {
      if (!user || this.selectedUsers.some((u) => u.id === user.id)) {
        this.selectedUser = null
        return
      }

      this.selectedUsers.push(user)
      this.selectedUser = null
    }
  },
}
</script>

<style scoped lang="less"></style>
