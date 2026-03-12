<template>
  <div id="">
    <!-- 工艺路径弹窗 -->
    <el-dialog
      v-model="formDialogVisible"
      :before-close="dialogClose"
      :title="dialogTitle"
      fullscreen
      class="admin_dialog"
    >
      <div style="font-size: 16px">{{ $t('messages.current_baseInfo') }}:</div>
      <el-form ref="admin_form" :model="c_pathProcess" :inline="true" class="admin_form">
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
          :label="$t('messages.processPath_code')"
          label-width="120px"
          prop="code"
        >
          <el-input
            v-model="c_pathProcess.code"
            :disabled="!!c_pathProcess.id"
            auto-complete="off"
          />
        </el-form-item>
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
          :label="$t('messages.processPath_name')"
          label-width="120px"
          prop="name"
        >
          <el-input v-model="c_pathProcess.name" auto-complete="off" :disabled="!!c_pathProcess.id"/>
        </el-form-item>
        <el-form-item
          :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
          :label="$t('messages.pathType_i18')"
          label-width="120px"
          prop="type.key"
        >
          <el-select v-model="c_pathProcess.type.key" style="width: 184px;" :disabled="!!c_pathProcess.id">
            <el-option v-for="item in routerTypeMap" :key="item.id" :label="item.name" :value="Number(item.value)"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.current_description')" label-width="120px">
          <el-input v-model="c_pathProcess.description" auto-complete="off" />
        </el-form-item>
      </el-form>
      <div style="font-size: 16px">
        {{ $t('messages.processPath_pathConfig') }}:
        <el-button type="primary" @click="handleFlowDialog">{{
          $t('messages.current_update')
        }}</el-button>
      </div>
      <ShowFlow
        v-show="flowData.nodeList.length"
        :show-data="flowData"
        @clickNode="handleChangeIndex"
      />

      <el-dialog
        v-model="dialogFlowVisible"
        :title="$t('messages.processPath_pathConfig')"
        fullscreen
        append-to-body
      >
        <FlowPanel ref="flowPanelTemp" :isV2="true" :flow-data="flowDataTemp" />
        <template v-slot:footer>
          <div class="dialog-footer">
            <el-button @click="dialogFlowVisible = false">{{
              $t('messages.current_close')
            }}</el-button>
            <el-button type="primary" @click="saveFlowData">{{
              $t('messages.current_confirm')
            }}</el-button>
          </div>
        </template>
      </el-dialog>
      <div class="path-content" v-if="stationData">
        <div>
          <el-form :model="stationData" :inline="true" label-width="80px" class="admin_form">
            <el-form-item :label="$t('messages.current_name')">
              {{ stationData.name }}
            </el-form-item>
            <el-form-item :label="$t('messages.current_code')">
              {{ stationData.code }}
            </el-form-item>
            <el-form-item :label="$t('messages.current_type')" v-if="stationData.type !== 4">
              <el-radio-group v-model="stationData.type">
                <el-radio
                  :value="1"
                  :disabled="flowData.nodeList.filter((item) => item.type === 1).length === 1"
                  >{{ $t('messages.current_start') }}</el-radio
                >
                <el-radio
                  :value="2"
                  :disabled="flowData.nodeList.filter((item) => item.type === 2).length === 1"
                  >{{ $t('messages.current_end') }}</el-radio
                >
                <el-radio :value="3">Gateway</el-radio>
              </el-radio-group>
            </el-form-item>
            <br />
            <!-- <el-form-item :label="$t('messages.current_notes')">
              <el-input
                v-model="stationData.expression.content"
                type="textarea"
                :autosize="{ minRows: 2, maxRows: 4 }"
                style="width: 500px"
              />
            </el-form-item> -->
          </el-form>
        </div>
      </div>
      <br />
      <template v-slot:footer>
        <div class="dialog-footer">
          <el-button @click="createCancel">{{ $t('messages.current_close') }}</el-button>
          <el-button type="primary" @click="createConfirm">{{
            $t('messages.current_confirm')
          }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import FlowPanel from '@/components/ef/panel'
import ShowFlow from '@/components/ef/show_flow'
import * as ProcessPath from '@/api/craft/processPathV3'

export default {
  // 引用模板
  components: {
    FlowPanel,
    ShowFlow,
  },
  props: {
    dialogVisible: {
      type: Boolean,
      default: false,
    },
    c_pathProcess: {
      type: Object,
      default: {},
    },
    routerTypeMap: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      flowDataTemp: {
        nodeList: [],
        lineList: [],
      },
      flowData: {
        nodeList: [],
        lineList: [],
      },
      dialogFlowVisible: false, // 路径配置弹窗
      leftTabsValueIndex: 0,
      processIndex: undefined, // 当前操作的工序。
    }
  },
  computed: {
    dialogTitle() {
      return this.c_pathProcess.id
        ? this.$t('messages.current_update')
        : this.$t('messages.current_create')
    },
    stationData() {
      return this.flowData.nodeList[this.processIndex] || false
    },
    formDialogVisible:{
      get(){
        return this.dialogVisible
      },
      set(val){
        return val
      }
    },
  },
  watch: {
    dialogVisible: {
      immediate: true,
      handler(visible) {
        if (visible) this.init()
      },
    },
  },
  methods: {
    //初始化数据
    init() {
      this.processIndex = undefined
      // 转换属性名
      const gateways = this.c_pathProcess.gateways.map((item) => ({
        ...item,
        id: item.layout.uuid,
        processId: item.id,
        name: item.layout.displayName,
        code: item.code,
        left: item.layout.y + 'px',
        top: item.layout.x + 'px',
        ico: 'el-icon-share',
        type: item.type,
      }))
      const stationList = this.c_pathProcess.processes.map((item) => ({
        ...item,
        id: item.layout.uuid,
        processId: item.id,
        name: item.layout.displayName,
        code: item.code,
        left: item.layout.y + 'px',
        top: item.layout.x + 'px',
        ico: 'el-icon-setting',
        type: item.type,
      }))
      const nodeList = stationList.concat(gateways)
      const lineList = this.c_pathProcess.flows.map((item) => ({
        ...item,
        id: item.layout.uuid,
        from: item.layout.fromUuid,
        to: item.layout.toUUid,
      }))
      this.flowData = { nodeList, lineList }
    },
    handleFlowDialog() {
      this.dialogFlowVisible = true
      this.flowDataTemp = JSON.parse(JSON.stringify(this.flowData))
    },
    saveFlowData() {
      const flowData = this.$refs.flowPanelTemp.data
      console.log(
        'JSON.parse(JSON.stringify(this.$refs.flowPanelTemp.data))',
        JSON.parse(JSON.stringify(flowData)),
      )
      // 判断有无站点,并且网关必须最少有两个(开始和结束)
      const { nodeList, lineList } = flowData
      if (Array.isArray(nodeList)) {
        const gateways = nodeList.filter((item) => item.type !== 4)
        const stations = nodeList.filter((item) => item.type === 4)
        if (gateways.length < 2)
          return this.$message.warning(this.$t('messages.processPathDialog_tip1'))
        if (stations.length < 1)
          return this.$message.warning(this.$t('messages.processPathDialog_tip2'))
        if (lineList.length < 1)
          return this.$message.warning(this.$t('messages.processPathDialog_tip3'))
      }
      this.dialogFlowVisible = false
      this.flowData = JSON.parse(JSON.stringify(flowData))
    },
    createCancel() {
      this.$confirm(
        `${this.$t('messages.current_confirm')}  ${this.$t('messages.current_close')}？`,
      )
        .then((_) => {
          this.$refs['admin_form'].resetFields()
          this.$emit('c_dialogclose')
        })
        .catch((_) => {})
    },
    createConfirm() {
      this.$refs['admin_form'].validate((valid) => {
        if (valid) {
          //处理保存数据
          const start = this.flowData.nodeList.filter((item) => item.type === 1)
          const end = this.flowData.nodeList.filter((item) => item.type === 2)
          if (start.length !== 1)
            return this.$message.warning(this.$t('messages.processPathDialog_tip4'))
          if (end.length !== 1)
            return this.$message.warning(this.$t('messages.processPathDialog_tip5'))
          const saveData = {
            ...this.c_pathProcess,
            processes: this.flowData.nodeList
              .filter((item) => item.type === 4)
              .map((item) => {
                return {
                  ...item,
                  id: item.processId,
                  type: item.type,
                  code: item.code,
                  layout: {
                    x: parseFloat(item.top),
                    y: parseFloat(item.left),
                    uuid: item.id,
                    displayName: item.name,
                  },
                }
              }),
            gateways: this.flowData.nodeList
              .filter((item) => item.type !== 4)
              .map((item) => {
                return {
                  ...item,
                  id: null,
                  type: item.type,
                  code: item.code,
                  layout: {
                    x: parseFloat(item.top),
                    y: parseFloat(item.left),
                    uuid: item.id,
                    displayName: item.name,
                  },
                }
              }),
            flows: this.flowData.lineList.map((item) => {
              return {
                id: null,
                startGatewayCode: this.flowData.nodeList.find((t) => t.id === item.from).code,
                endGatewayCode: this.flowData.nodeList.find((t) => t.id === item.to).code,
                code: item.code,
                layout: {
                  uuid: item.id,
                  fromUuid: item.from,
                  toUUid: item.to,
                  displayName: item.name,
                },
              }
            }),
          }
          ProcessPath[this.c_pathProcess.id ? 'update' : 'save'](saveData).then((res) => {
            this.$message({
              type: 'success',
              message: `${this.dialogTitle}  ${this.$t('messages.current_success')}`,
            })
            this.$refs['admin_form'].resetFields()
            this.$emit('c_dialogclose', this.c_pathProcess.id ? saveData.code : undefined)
          })
        }
      })
    },
    dialogClose() {
      this.$confirm(
        `${this.$t('messages.current_confirm')}  ${this.$t('messages.current_close')}？`,
      )
        .then((_) => {
          this.$emit('c_dialogclose')
        })
        .catch((_) => {})
    },
    handleChangeIndex(i) {
      console.log('click index:', i)
      this.processIndex = i
    },
    resetForm() {
      this.c_pathProcess.description = ''
      this.c_pathProcess.code = ''
      this.c_pathProcess.name = ''
    },
  },
}
</script>
<style lang="less" scoped>
.path-content {
  margin-top: 20px;
  border: 1px solid #eee;
  border-radius: 5px;
  width: 100%;
  box-sizing: border-box;
  padding: 20px;
  &-describe {
    padding-bottom: 10px;
    width: 60%;
    min-height: 80px;
    display: flex;
    flex-direction: column;
  }
}
</style>
