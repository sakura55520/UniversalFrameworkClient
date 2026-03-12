<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen
  >
    <template #header>
      <div :style="{ fontSize: '18px' }">{{ title }}</div>
    </template>
    <div class="measurement-input">
      <el-row>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.fileVersion_menu')}}</legend>
            <el-table
              :data="tableData"
              auto-fit-column
              border
              stripe
              fit
              height="67x"
              style="width: 100%"
              highlight-current-row
            >
              <el-table-column :label="$t('messages.FileName_i18')" prop="fileName" min-width="120" />
              <el-table-column :label="$t('messages.current__operate')" fixed="right" width="150">
                <template #default="scope">
                  <el-button link type="primary" @click="downloadFile(scope.row)">{{$t('messages.current_download')}}</el-button>
                  <el-button link type="danger" @click="deleteData(scope.row)">{{$t('messages.sys_button_Delete')}}</el-button>
                </template>
              </el-table-column>
            </el-table>
          </fieldset>
        </el-col>
        <el-col>
          <fieldset class="batch-border">
            <legend>{{$t('messages.FileUpload_i18')}}</legend>
            <div>
              <el-upload
                style="width: 100%"
                ref="uploadRef"
                v-model:file-list="fileList"
                :action="action"
                :headers="headers"
                :on-success="handleSuccess"
                :show-file-list="false"
                multiple
                drag
              >
                <i class="el-icon-upload" />
                <div class="el-upload__text">
                  <em>{{ $t('messages.common_click_upload') }}</em>
                </div>
                <template v-slot:tip>
                  <div class="el-upload__tip"></div>
                </template>
              </el-upload>
            </div>
          </fieldset>
        </el-col>
      </el-row>
    </div>
  </el-dialog>
</template>

<script>
import * as ftpApi from '@/api/ftp'
import { ElMessage, ElMessageBox } from 'element-plus'
import { downloadByData } from '@/utils/filt.ts'

export default {
  name: 'UploadFile',
  components: {},
  props: {
    visible: {
      type: Boolean,
    },
    type: {
      type: String,
    },
    title: {
      type: String,
    },
    lotInfo: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      tableData: [],
      headers: { token: window.sessionStorage.getItem('Admin-Token') },
      fileList: [],
    }
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
    action() {
      return (
        ftpApi.uploadUrl +
        '?host=172.16.57.250&port=21&username=mes&password=Haina@123&rootDir=/MES'
      )
    },
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      this.getFileList()
    },
    getFileList() {
      ftpApi.fetchData({ remoteDir: '/MES' }).then((res) => {
        this.tableData = (res.data || []).map((item) => ({
          fileName: item,
        }))
      })
    },
    handleSuccess(response, file, fileList) {
      if (response.code == 200) {
        this.$message.success(response.msg)
        this.getFileList()
      } else this.$message.error(response.msg)
    },
    downloadFile(row) {
      ftpApi
        .download({
          fileName: row.fileName,
          remoteDir: '/MES',
        })
        .then((res) => {
          let url = res.data
          if (!url) return this.$message.warning(this.$t('messages.DownloadAddressDoesNotExist'))
          downloadByData(url, row.fileName)
        })
    },
    deleteData(row) {
      ElMessageBox.confirm(this.$t('messages.current_page_del_alert'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning',
      })
        .then(() => {
          ftpApi
            .deleteData({ fileName: row.fileName, remoteDir: '/MES' })
            .then(() => {
              ElMessage({
                type: 'success',
                message: this.$t('messages.current_page_del_success'),
              })
              this.getFileList()
            })
            .catch(() => {
              ElMessage({
                type: 'error',
                message: this.$t('messages.DeletionFailed_i18'),
              })
            })
        })
        .catch(() => {
          ElMessage({
            type: 'info',
            message: this.$t('messages.current_page_del_clear'),
          })
        })
    },
  },
}
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    min-width: 100%;
    border: 1px solid #333; /* 粗边框 */
    border-radius: 8px; /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
.flow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .tags {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  margin-bottom: 20px;
}
</style>
