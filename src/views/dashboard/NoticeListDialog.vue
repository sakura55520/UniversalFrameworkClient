<!-- 公告列表 弹窗 -->
<template>
  <el-dialog
    v-model="dialogFormVisible"
    :title="$t('messages.current_notice')"
    width="90%"
    top="0"
    append-to-body
  >
    <el-tabs v-model="activeName">
      <el-tab-pane label="ALL" name="all"> </el-tab-pane>
      <el-tab-pane v-if="hasAddNoticePerms" :label="$t('messages.notice_posted')" name="mine">
      </el-tab-pane>
    </el-tabs>
    <div class="clearfix">
      <el-button
        v-permission="'nav_addNotice_button'"
        type="primary"
        icon="el-icon-plus"
        class="w-btn"
        size="small"
        @click="handleCreate"
      >
        发布公告
      </el-button>
    </div>

    <template v-if="noticeList.length === 0">
      <el-empty
        :image="imgEmpty"
        :image-size="170"
        :description="$t('messages.dashboard_notNotice')"
      />
    </template>

    <ul class="w-notice">
      <li v-for="(item, index) in noticeList" :key="index" class="w-notice-item">
        <a href="javascript:void(0)" title="点击查看详情" @click="handleNoticeDetail(item)">
          <div :class="['wn-level', item.level === 1 ? 'wn-level-danger' : '']">
            {{ item.level === 1 ? $t('messages.current_emergent') : $t('messages.current_remind') }}
          </div>
          <div class="wn-main">
            <div class="wn-info">
              <span :style="{ color: userId === item.userIdCreate ? '#DEB85C' : 'inherit' }">{{
                item.userCreate
              }}</span>
              <span>{{ $t('messages.current_release') }}</span>
              <time>{{ item.gmtCreate }}</time>
            </div>
            <h3 class="wn-tittle">{{ item.title }}</h3>
            <p class="wn-summary">{{ item.synopsis }}</p>
          </div>
        </a>
        <div v-if="userId === item.userIdCreate" class="w-ni-tool">
          <i
            v-permission="'nav_updateNotice_button'"
            class="el-icon-edit wn-edit"
            :title="$t('messages.current_update')"
            @click.stop="handleUpdate(item)"
          />
          <!-- 删除分组 -->
          <i
            v-permission="'nav_deleteNotice_button'"
            class="el-icon-delete wn-delete"
            :title="$t('messages.current_delete')"
            @click.stop="handleDelete(item)"
          />
        </div>
      </li>
    </ul>
    <el-pagination
      :total="total"
      :current-page="currentPage"
      :page-sizes="[10, 20, 30, 40]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      class="admin_pagination"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogFormVisible = false">{{ $t('messages.current_close') }}</el-button>
      </div>
    </template>

    <!-- 发布公告的弹窗 -->
    <NoticeAddDialog
      v-model:visible="noticeAddVisible"
      :status="dialogStatus"
      :detail="noticeDetail"
      @has-create-done="searchRows"
      @has-edit-done="fetchData"
    />

    <!-- 公告详情的弹窗 -->
    <NoticeDetailDialog v-model:visible="noticeDetailVisible" :detail="noticeDetail" />
  </el-dialog>
</template>

<script>
import NoticeAddDialog from './NoticeAddDialog.vue'
import NoticeDetailDialog from './NoticeDetailDialog.vue'
import * as Api from '@/api/reportManage/notice.js'
import imgEmpty from '@/assets/index/empty2.png'
import { mapState } from 'vuex'

const defaultSearchList = {
  type: '', // 类型 (0: 查询所有, 1: 查询自己发布的)
}

export default {
  name: 'NoticeListDialog',
  components: {
    NoticeAddDialog,
    NoticeDetailDialog,
  },
  props: {
    visible: {
      required: true,
      type: Boolean,
    },
  },
  data() {
    return {
      imgEmpty,
      activeName: 'all',
      searchList: Object.assign({}, defaultSearchList),
      currentPage: 1,
      pageSize: 10,
      total: 0,
      dialogStatus: '',
      noticeVisible: false, // 发布公告
      noticeList: [],
      noticeAddVisible: false,
      noticeDetailVisible: false,
      noticeDetail: {},
      noticeListVisible: false,
    }
  },
  computed: {
    dialogFormVisible: {
      get() {
        return this.visible
      },
      set(visible) {
        this.$emit('update:visible', visible)
      },
    },
    ...mapState({
      userId: (state) => Number(state.user.id),
    }),
    hasAddNoticePerms() {
      return this.$store.state.permission.arrButton.includes('nav_addNotice_button')
    },
  },
  watch: {
    visible: {
      immediate: true,
      handler(visible) {
        if (visible) this.init()
      },
    },
    activeName: {
      handler(val) {
        this.searchList['createUserId.EQ'] = val === 'mine' ? sessionStorage.userId : ''
        this.searchRows()
      },
    },
  },
  methods: {
    init() {
      this.activeName = 'all'
      this.temp = Object.assign({}, defaultSearchList)
      this.searchRows()
    },
    fetchData() {
      Api.fetchNotice({
        ...this.searchList,
        rows: this.pageSize,
        page: this.currentPage,
      }).then((res) => {
        this.noticeList = res.data
        this.total = parseInt(res.total)
      })
    },
    handleUpdate(item) {
      this.dialogStatus = 'update'
      this.noticeDetail = item
      this.noticeAddVisible = true
    },
    handleDelete(item) {
      this.$confirm(
        this.$t('messages.current_page_del_alert'),
        this.$t('messages.current_message_box'),
        {
          confirmButtonText: this.$t('messages.current_close'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
        },
      )
        .then(() => {
          Api.deleteNotice({ ids: item.id }).then((res) => {
            this.$message({
              type: 'success',
              message: this.$t('messages.current_page_del_success'),
            })
            this.fetchData()
          })
        })
        .catch(() => {
          this.$message({ type: 'info', message: this.$t('messages.current_page_del_clear') })
        })
    },
    handleCreate() {
      this.dialogStatus = 'create'
      this.noticeAddVisible = true
    },
    handleNoticeDetail(item) {
      this.noticeDetail = item
      this.noticeDetailVisible = true
    },
    searchRows() {
      this.currentPage = 1
      this.fetchData()
    },
    handleSizeChange(val) {
      this.pageSize = val
      this.fetchData()
    },
    handleCurrentChange(val) {
      this.currentPage = val
      this.fetchData()
    },
  },
}
</script>

<style lang="less" scoped>
.w-notice {
  padding: 0;
  margin-bottom: 60px;
}
.wn-info > time {
  color: #909399;
}
.wn-tittle {
  font-size: 16px;
}
.w-notice-item > a:hover .wn-tittle {
  color: #409eff;
  text-decoration: underline;
}
.w-notice-item > a:hover .wn-summary {
  color: #409eff;
  text-decoration: underline;
}
.w-notice-item:hover .w-ni-tool {
  display: block;
}
.w-btn {
  float: right;
}
.w-notice-item {
  display: flex;
  > a {
    flex: 1;
  }
}
.w-ni-tool {
  display: none;
  font-size: 16px;
  i {
    cursor: pointer;
  }
  i + i {
    margin-left: 6px;
  }
}
.wn-edit:hover {
  color: #409eff;
}
.wn-delete:hover {
  color: #f56c6c;
}
</style>
