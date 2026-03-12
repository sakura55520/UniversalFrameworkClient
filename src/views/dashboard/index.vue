<template>
  <div class="w-container">
    <div class="index-main">
      <div class="w-head">
        <div class="w-user clearfix">
          <div class="head-title-img" style="position: relative;">
            <img :src="App.appLogoMini" height="45" alt="" />
          </div>
          <div style="float: left">
            <div class="username">Hi~{{ $store.state.user.realName }}！</div>
            <div>{{ $t('messages.dashboard_Welcome') }}{{ App.appName }}</div>
          </div>
        </div>
        <ul class="w-alarm">
          <li>
            <div class="head-title-img">
              <img
                src="@/assets/index/icon-user.png"
                width="64"
                height="64"
                :alt="$t('messages.dashboard_todayUserNumber')"
              />
            </div>
            <div class="w-count" style="float: left">
              <div>{{ $t('messages.dashboard_todayUserNumber') }}</div>
              <div>{{ onlineCount }}</div>
            </div>
          </li>
        </ul>
      </div>
      <div class="w-row">
        <div style="display: flex; justify-content: center">
          <img :src="getDashboardBanner()" style="height: 225px; object-fit: cover" />
        </div>
        <div class="app-down">
          <h3>{{ $t('messages.dashboard_mobileApplications') }}</h3>
          <!-- <el-button type="primary" icon="el-icon-right" class="w-btn qrcode-btn">{{$t('messages.current_download')}}</el-button> -->
          <el-button type="primary" class="btnPosition qrcode-btn">
            <el-icon style="vertical-align: middle">
              <Right />
            </el-icon>
            <span style="vertical-align: middle">{{ $t('messages.current_download') }}</span>
          </el-button>
          <img class="w-qrcode" src="@/assets/logo/android.png" width="100%" />
          <canvas class="w-qrcode" ref="qrcodeCanvas"></canvas>
        </div>
      </div>
      <div class="w-row w-bottom">
        <div class="left">
          <div class="w-item-top">
            <span class="w-title">{{ $t('messages.dashboard_commonEntrances') }}</span>
            <el-button type="primary" class="w-btn" size="small" @click="handleCreateGroup">
              <el-icon style="vertical-align: middle">
                <Plus />
              </el-icon>
              <span style="vertical-align: middle">
                {{ `${$t('messages.current_create')}${$t('messages.current_group')}` }}
              </span>
            </el-button>
          </div>
          <div class="w-left-content">
            <div
              v-for="(group, index) in list"
              :key="index"
              :class="['w-content', group.isMine ? 'w-content-mine' : '']"
            >
              <div class="w-content-top">
                <span class="w-content-title">{{ group.name }}</span>
                <span class="w-dash"></span>
                <!-- <span class="w-content-operate"> -->
                <span>
                  <!-- 修改分组 -->
                  <el-button
                    type="primary"
                    class="w-btn"
                    size="small"
                    @click="handleUpdateGroup(group)"
                  >
                    <el-icon style="vertical-align: middle">
                      <Edit />
                    </el-icon>
                    <span style="vertical-align: middle">
                      {{ `${t('messages.current_update')}${t('messages.current_group')}` }}
                    </span>
                  </el-button>
                  <!-- 删除分组 -->
                  <el-button
                    type="primary"
                    class="w-btn"
                    size="small"
                    @click="handleDeleteGroup(group)"
                  >
                    <el-icon style="vertical-align: middle">
                      <Delete />
                    </el-icon>
                    <span style="vertical-align: middle">
                      {{ `${$t('messages.sys_button_Delete')}${$t('messages.current_group')}` }}
                    </span>
                  </el-button>
                </span>
              </div>
              <div class="w-content-link clearfix">
                <div
                  v-for="(navItem, navIndexParams) in group.extra.list || []"
                  :key="navItem.id"
                  class="w-router-link"
                >
                  <router-link :to="{ name: navItem.url }">
                    <span>
                      <img
                        v-if="navItem.iconUrl"
                        :src="navItem.iconUrl"
                        alt=""
                        width="26"
                        onerror="this.style.opacity=0"
                        class="icon"
                      />
                      <!-- <i v-if="!navItem.iconUrl" class="el-icon-menu" /> -->
                      <div class="iconAndNameContain" v-if="!navItem.iconUrl">
                        <!-- <i v-if="!navItem.iconUrl"> -->
                        <Menu
                          style="width: 1em; height: 1em; margin-right: 8px; vertical-align: middle"
                        />
                        <!-- </i> -->
                        <span>{{ navItem.name }}</span>
                      </div>
                    </span>
                  </router-link>
                  <div class="oper">
                    <!-- 修改项目 -->
                    <i
                      class="w-edit-link"
                      :title="$t('messages.sys_button_Delete')"
                      @click.stop="handleUpdateLink(group, navIndexParams)"
                    >
                      <EditPen style="width: 1em; height: 1em; margin-right: 4px" />
                    </i>
                    <!-- 删除项目 -->
                    <i
                      class="w-delete-link"
                      :title="$t('messages.sys_button_Delete')"
                      @click.stop="handleDeleteLink(group, navIndexParams)"
                    >
                      <!-- <Delete /> -->
                      <CircleClose style="width: 1em; height: 1em; margin-right: 4px" />
                    </i>
                  </div>
                </div>
                <!-- 添加项目 -->
                <el-button
                  class="w-icon-add"
                  :title="$t('messages.current_create') + t('messages.current_link')"
                  size="small"
                  style="background: transparent"
                  @click="handleCreateLink(group)"
                >
                  <el-icon style="vertical-align: middle">
                    <Plus />
                  </el-icon>
                </el-button>
              </div>
            </div>
          </div>
        </div>
        <div class="right">
          <div class="message">
            <div>
              <div class="w-item-top">
                <span class="w-title">{{ $t('messages.dashboard_groupNotice') }}</span>
                <el-button
                  v-permission="'nav_addNotice_button'"
                  type="primary"
                  icon="el-icon-plus"
                  class="w-btn"
                  size="small"
                  @click="noticeAddVisible = true"
                >
                  {{ $t('messages.dashboard_announcement') }}
                </el-button>
              </div>
            </div>

            <div class="message-content">
              <template v-if="noticeList.length === 0">
                <el-empty
                  :image="imgEmpty"
                  :image-size="170"
                  :description="$t('messages.dashboard_notNotice')"
                />
              </template>

              <ul class="w-notice">
                <li v-for="(item, index) in noticeList" :key="index" class="w-notice-item">
                  <a
                    href="javascript:void(0)"
                    :title="item.title"
                    @click="handleNoticeDetail(item)"
                  >
                    <div :class="['wn-level', item.level === 1 ? 'wn-level-danger' : '']">
                      {{
                        item.level === 1
                          ? $t('messages.current_emergent')
                          : $t('messages.current_remind')
                      }}
                    </div>
                    <div class="wn-info">
                      <span
                        :style="{ color: userId === item.userIdCreate ? '#DEB85C' : 'inherit' }"
                        >{{ item.userCreate }}</span
                      >
                      <span>{{ $t('messages.current_release') }}</span>
                      <time>{{ item.gmtCreate }}</time>
                    </div>
                    <h3 class="wn-tittle">{{ item.title }}</h3>
                    <p class="wn-summary">{{ item.synopsis }}</p>
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div
            class="bottomMore"
            :title="$t('messages.dashboard_moreNotice')"
            @click="noticeListVisible = true"
          >
            MORE+
          </div>
        </div>
      </div>
    </div>
    <!-- 新增编辑分组的弹窗-->
    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" width="510">
      <el-form
        ref="dataFormRef"
        :model="temp"
        :rules="rules"
        label-width="120px"
        style="max-width: 510px"
      >
        <!-- <el-form-item :label="$t('messages.current_type')" prop="type">
            <el-radio-group v-model="temp.type">
              <el-radio v-for="item in typeOptions" :label="item.value" :key="item.value">{{ item.label }}</el-radio>
            </el-radio-group>
          </el-form-item> -->
        <el-form-item :label="$t('messages.dashboard_groupName')" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>
        <el-form-item :label="$t('messages.current_Priority')" prop="priority">
          <el-input v-model="temp.priority" type="number" />
        </el-form-item>
      </el-form>
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{
            $t('messages.current_close')
          }}</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : editData()">
            {{ $t('messages.current_confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 新增编辑链接项目的弹窗-->
    <ReportSetItemDialog
      v-model:visible="linkDialogVisible"
      :dialog-status="linkDialogStatus"
      :data="linkTemp"
      :navIndex="navIndex"
      @has-finished="fetchList"
    />

    <!-- 公告列表的弹窗 -->
    <NoticeListDialog v-model:visible="noticeListVisible" />

    <!-- 发布公告的弹窗 -->
    <!-- 由于升级vue3，原有markdown组件已不再支持，目前暂不开放发布公告功能 -->
    <NoticeAddDialog v-model:visible="noticeAddVisible" @has-create-done="fetchNotice" />

    <!-- 公告详情的弹窗 -->
    <NoticeDetailDialog v-model:visible="noticeDetailVisible" :detail="noticeDetail" />
  </div>
</template>

<script setup>
import * as Api from '@/api/reportManage/reportNav'
// import { getLastVersionApk } from '@/api/system'
import { fetchNotice as fetchNoticeAsync } from '@/api/reportManage/notice'
import ReportSetItemDialog from './reportSetItemDialog'
import NoticeListDialog from './NoticeListDialog'
import NoticeAddDialog from './NoticeAddDialog'
import NoticeDetailDialog from './NoticeDetailDialog'
import { getSelecteDatas } from '@/utils/select'
import { mapState } from 'vuex'
import imgEmpty from '@/assets/index/empty2.png'
import * as App from '@/utils/app'
import QRCode from 'qrcode'
import { cloneDeep } from 'lodash-es'
import {
  computed,
  onActivated,
  onBeforeUnmount,
  onDeactivated,
  onMounted,
  ref,
  watch,
  nextTick,
} from 'vue'
import { useI18n } from 'vue-i18n'
import { useStore } from 'vuex'
import { ElMessageBox, ElMessage } from 'element-plus'
const store = useStore()
const { t } = useI18n()

const defaultForm = {
  type: null, // 类型（0：公用的，1：私有的）
  name: null, // 分组名称
  priority: null, // 优先级
}

// export default {
//   name: 'Dashboard',
//   components: {
//     ReportSetItemDialog,
//     NoticeListDialog,
//     NoticeAddDialog,
//     NoticeDetailDialog,
//   },
// data() {
//   return {

// App
// imgEmpty
const dataFormRef = ref(null)
const intervalTimer = ref(null)
const alarmCount = ref(0)
const alarmCountFb = ref(0)
const onlineCount = ref(0)
const imageInfo = ref([])
const publicList = ref([])
const list = ref([])
const navIndex = ref(0)
const temp = ref(cloneDeep(defaultForm))
const dialogFormVisible = ref(false)
const dialogStatus = ref('')
const textMap = ref({
  create: t('messages.current_create'),
  update: t('messages.current_update'),
})
const rules = ref({
  type: [{ required: true, message: t('messages.current_required'), trigger: 'change' }],
  name: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
  priority: [{ required: true, message: t('messages.current_required'), trigger: 'blur' }],
})
const apkUrl = ref('')
const linkDialogStatus = ref('')
const linkDialogVisible = ref(false)
const linkTemp = ref({})
const qrVisible = ref(false) // app二维码
const noticeAddVisible = ref(false) // 发布公告
const noticeList = ref([])
const noticeDetailVisible = ref(false)
const noticeDetail = ref({})
const noticeListVisible = ref(false)
//   }
// },
const userId = computed(() => Number(store.state.user.id))
const arrReportMenu = computed(() => store.state.permission.arrMenu)
const arrReportButton = computed(() => store.state.permission.arrButton)
const sideBarOpened = computed(() => store.state.permission.opened)
const hasCreateGroupPerms = computed(() => arrReportButton.value.includes('nav_addGroup_button'))
const hasUpdateGroupPerms = computed(() => arrReportButton.value.includes('nav_updateGroup_button'))
const hasDeleteGroupPerms = computed(() => arrReportButton.value.includes('nav_deleteGroup_button'))
const hasCreateLinkPerms = computed(() => arrReportButton.value.includes('nav_addLink_button'))
const hasUpdateLinkPerms = computed(() => arrReportButton.value.includes('nav_updateLink_button'))
const hasDeleteLinkPerms = computed(() => arrReportButton.value.includes('nav_deleteLink_button'))
const typeOptions = computed(() => {
  // 类型（0：公用的，1：私用的）
  const arr = [{ value: 1, label: '仅自己可见' }]
  return hasCreateGroupPerms.value ? arr.concat({ value: 0, label: '所有人可见' }) : arr
})
const dialogIsOpen = computed(() => {
  return (
    dialogFormVisible.value &&
    linkDialogVisible.value &&
    noticeListVisible.value &&
    noticeAddVisible.value &&
    noticeDetailVisible.value
  )
})
watch(noticeListVisible, (visible) => {
  if (!visible) {
    fetchNotice()
  }
})
// onActivated(() => {
//   console.log('onActivated')
//   window.clearInterval(intervalTimer.value)
//   fetchInfo()
//   intervalTimer.value = window.setInterval(
//     () => {
//       if (!dialogIsOpen.value) {
//         fetchInfo()
//       }
//     },
//     10 * 60 * 1000,
//   ) // 10分钟
// })
// onDeactivated(() => {
//   window.clearInterval(intervalTimer.value)
// })
onMounted(() => {
  window.clearInterval(intervalTimer.value)
  fetchInfo()
  intervalTimer.value = window.setInterval(
    () => {
      if (!dialogIsOpen.value) {
        fetchInfo()
      }
    },
    10 * 60 * 1000,
  ) // 10分钟
  fetchList()
  fetchBanner()
})
onBeforeUnmount(() => {
  window.clearInterval(intervalTimer.value)
})
// methods: {
function fetchInfo() {
  setAlarmCount()
  setOnlineCount()
  fetchNotice()
}
function fetchList() {
  Api.groupListAll({ 'table.create_user_id.EQ': userId.value }).then((res) => {
    if (!res.data) return
    res.data.map((item) => (item.isMine = true))
    list.value = res.data
  })
}
// 添加分组
function handleCreateGroup() {
  temp.value = cloneDeep(defaultForm)
  temp.value.type = hasCreateGroupPerms.value ? 0 : 1
  dialogStatus.value = 'create'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function handleUpdateGroup(group) {
  temp.value = Object.assign({}, defaultForm, group)
  dialogStatus.value = 'update'
  dialogFormVisible.value = true
  nextTick(() => {
    dataFormRef.value.clearValidate()
  })
}
function createData() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      Api.createData(temp.value).then((data) => {
        ElMessage({
          type: 'success',
          message: t('messages.sys_$message_success_save'),
        })
        dialogFormVisible.value = false
        fetchList()
      })
    }
  })
}
function editData() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      Api.editData(temp.value)
        .then(() => {
          dialogFormVisible.value = false
          ElMessage({
            type: 'success',
            message: t('messages.sys_$message_success_save'),
          })
        })
        .then(fetchList)
    }
  })
}
function handleDeleteGroup(group) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_close'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      Api.deleteData(group.id).then((res) => {
        ElMessage({
          type: 'success',
          message: t('messages.current_page_del_success'),
        })
        fetchList()
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
    })
}
// 链接项目
function handleCreateLink(group) {
  linkDialogStatus.value = 'create'
  linkDialogVisible.value = true
  linkTemp.value = group
}
function handleUpdateLink(navItem, navIndexParams) {
  navIndex.value = navIndexParams
  linkDialogStatus.value = 'update'
  linkDialogVisible.value = true
  linkTemp.value = navItem
}
function handleDeleteLink(navItem, navIndexParams) {
  ElMessageBox.confirm(t('messages.current_page_del_alert'), t('messages.current_message_box'), {
    confirmButtonText: t('messages.current_close'),
    cancelButtonText: t('messages.current_close'),
    type: 'warning',
  })
    .then(() => {
      const data = JSON.parse(JSON.stringify(navItem))
      data.extra.list.splice(navIndexParams, 1)
      Api.editData(data).then((res) => {
        ElMessage({
          type: 'success',
          message: t('messages.current_page_del_success'),
        })
        fetchList()
      })
    })
    .catch(() => {
      ElMessage({ type: 'info', message: t('messages.current_page_del_clear') })
    })
}
function setAlarmCount() {
  // Api.getAlarmCount().then((data) => {
  //   this.alarmCount = data.data
  // })
  // Api.getAlarmCount({ type: 1 }).then((data) => {
  //   this.alarmCountFb = data.data
  // })
}
function setOnlineCount() {
  console.log('setOnlineCount')
  Api.getOnlineCount().then((data) => {
    onlineCount.value = data.data
  })
}
function fetchNotice() {
  fetchNoticeAsync({
    rows: 4,
    page: 1,
  }).then((res) => {
    noticeList.value = res.data
  })
}
function fetchBanner() {
  getSelecteDatas('global_image', imageInfo.value)
}
function getDashboardBanner() {
  return imageInfo.value.find((item) => item.name === 'dashboard_banner')?.value || ''
}
function handleNoticeDetail(item) {
  noticeDetail.value = item
  noticeDetailVisible.value = true
}
// },
// },
</script>
<style lang="less" scoped>
.iconAndNameContain {
  display: flex;
  height: 100%;
  align-items: center;
}
.btnPosition {
  position: absolute;
  top: 50%;
  left: 5.5%;
  background: linear-gradient(270deg, #2aa8fb 0%, #3860f3 100%) !important;
  @media screen and (max-width: 768px) {
    top: auto;
    bottom: 10px;
  }
}
.app-down {
  background: url('@/assets/index/mobile.jpg') right;
  background-size: cover;
}
</style>
