<!--https://gitee.com/xiaoka2017/easy-flow-->
<template>
  <div v-if="easyFlowVisible">
    <el-row>
      <!--顶部工具菜单-->
      <el-col :span="24">
        <div class="ef-tooltar">
          <!--<el-link type="primary" :underline="false">{{data.name}}</el-link>-->
          <!--<el-divider direction="vertical"></el-divider>-->
          <el-button
            link
            type="danger"
            size="large"
            @click="deleteElement"
            :disabled="!this.activeElement.type"
          >
          <el-icon><Delete></Delete></el-icon>
        </el-button>
          <div style="float: right; margin-right: 5px">
            <el-button
              type="info"
              plain
              round
              @click="openHelp"
              size="small"
              >
              <el-icon><Document></Document></el-icon>
              {{ $t('messages.current_help') }}</el-button
            >
          </div>
        </div>
      </el-col>
    </el-row>
    <div style="display: flex; height: 600px">
      <div style="width: 230px; border-right: 1px solid #dce3e8">
        <flow-node-form
          ref="nodeForm"
          @setLineLabel="setLineLabel"
          @repaintEverything="repaintEverything"
        ></flow-node-form>
        <node-menu @addNode="addNode" ref="nodeMenu" :menu-list="menuList" :isV2="isV2"></node-menu>
      </div>
      <div id="efContainer2" ref="efContainer2" class="container" v-flowDrag>
        <div v-for="node in data.nodeList" :key="node.id">
          <flow-node
            :id="node.id"
            :node="node"
            :activeElement="activeElement"
            @changeNodeSite="changeNodeSite"
            @nodeRightMenu="nodeRightMenu"
            @clickNode="clickNode"
          >
          </flow-node>
        </div>
        <!-- 给画布一个默认的宽度和高度 -->
        <div style="position: absolute; top: 800px; left: 2000px">&nbsp;</div>
      </div>
    </div>
    <!-- 流程数据详情 -->
    <flow-help v-if="flowHelpVisible" ref="flowHelp"></flow-help>
  </div>
</template>

<script>
import '@/components/ef/index.css'
import draggable from 'vuedraggable'
// import { jsPlumb } from 'jsplumb'
// 使用修改后的jsplumb
// import './jsplumb'
import { newInstance } from '@jsplumb/browser-ui'
import { easyFlowMixin } from '@/components/ef/mixins'
import flowNode from '@/components/ef/node'
import nodeMenu from '@/components/ef/node_menu'
import FlowHelp from '@/components/ef/help'
import FlowNodeForm from './node_form'
import lodash from 'lodash-es'
import * as siteConfig from '@/api/dataConfig/siteConfig'
import * as siteConfigV2 from '@/api/dataConfig/siteConfigV2'

export default {
  name: 'panel',
  props: {
    flowData: {
      required: true,
      type: Object,
    },
    isV2: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      // jsPlumb 实例
      jsPlumb: null,
      // 控制画布销毁
      easyFlowVisible: true,
      // 控制流程数据显示与隐藏
      // 是否加载完毕标志位
      loadEasyFlowFinish: false,
      flowHelpVisible: false,
      // 数据
      data: {
        nodeList: [],
        lineList: [],
      },
      // 激活的元素、可能是节点、可能是连线
      activeElement: {
        // 可选值 node 、line
        type: undefined,
        // 节点ID
        nodeId: undefined,
        // 连线ID
        sourceId: undefined,
        targetId: undefined,
      },
      zoom: 0.5,
      menuList: [{ name: '', open: true, children: [{}] }],
    }
  },
  watch: {
    flowData: {
      deep: true,
      immediate: true,
      handler(val) {
        const nodeList = val.nodeList.map((item) => ({
          ...item,
          id: item.id.toString(),
        }))
        const lineList = val.lineList.map((item) => ({
          ...item,
          from: item.from.toString(),
          to: item.to.toString(),
        }))
        const transferData = { nodeList, lineList }
        this.$nextTick(() => {
          this.dataReload(transferData)
        })
      },
    },
  },
  // 一些基础配置移动该文件中
  mixins: [easyFlowMixin],
  components: {
    draggable,
    flowNode,
    nodeMenu,
    FlowNodeForm,
    FlowHelp,
  },
  directives: {
    flowDrag: {
      beforeMount(el, binding) {
      // 逻辑
      if (!binding) {
        return
      }
      el.onmousedown = (e) => {
        if (e.button == 2) {
          // 右键不管
          return
        }
        //  鼠标按下，计算当前原始距离可视区的高度
        let disX = e.clientX
        let disY = e.clientY
        el.style.cursor = 'move'

        document.onmousemove = function (e) {
          // 移动时禁止默认事件
          e.preventDefault()
          const left = e.clientX - disX
          disX = e.clientX
          el.scrollLeft += -left

          const top = e.clientY - disY
          disY = e.clientY
          el.scrollTop += -top
        }

        document.onmouseup = function (e) {
          el.style.cursor = 'auto'
          document.onmousemove = null
          document.onmouseup = null
        }
      }
    }
    },
  },
  mounted() {
    this.$nextTick(()=>{
      this.jsplumbSetting.Container = 'efContainer2'
      this.jsPlumb = newInstance({container:this.$refs.efContainer2,...this.jsplumbSetting})
      this.p_processChoice()
    })
  },
  methods: {
    p_processChoice() {
      (this.isV2 ? siteConfigV2 : siteConfig).selectPage().then((res) => {
        res.data.forEach((element) => {
          element.children = []
          element.open = false
        })
        this.menuList = res.data
        this.$forceUpdate()
      })
    },
    // 返回唯一标识
    getUUID() {
      return Math.random().toString(36).substr(3, 10)
    },
    jsPlumbInit() {
      this.jsPlumb.ready(() => {
        // 导入默认配置
        this.jsPlumb.importDefaults(this.jsplumbSetting)
        // 会使整个jsPlumb立即重绘。
        this.jsPlumb.setSuspendDrawing(false, true)
        // 初始化节点
        this.loadEasyFlow()
        // 单点击了连接线, https://www.cnblogs.com/ysx215/p/7615677.html
        this.jsPlumb.bind('click', (conn, originalEvent) => {
          const { strokeWidth, stroke } = conn.getPaintStyle()
          this.activeElement.type = 'line'
          this.activeElement.sourceId = conn.sourceId
          this.activeElement.targetId = conn.targetId
          this.$refs.nodeForm.lineInit({
            from: conn.sourceId,
            to: conn.targetId,
            label: conn.getLabel(),
            strokeWidth,
            stroke,
          })
        })
        // 连线
        this.jsPlumb.bind('connection', (evt) => {
          const from = evt.source.id
          const to = evt.target.id
          if (this.loadEasyFlowFinish) {
            this.data.lineList.push({ from: from, to: to })
          }
        })

        // 删除连线回调
        this.jsPlumb.bind('connectionDetached', (evt) => {
          this.deleteLine(evt.sourceId, evt.targetId)
        })

        // 改变线的连接节点
        this.jsPlumb.bind('connectionMoved', (evt) => {
          this.changeLine(evt.originalSourceId, evt.originalTargetId)
        })

        // 连线右击
        this.jsPlumb.bind('contextmenu', (evt) => {
          // console.log('contextmenu', evt)
        })

        // 连线
        this.jsPlumb.bind('beforeDrop', (evt) => {
          const from = evt.sourceId
          const to = evt.targetId
          if (from === to) {
            this.$message.error(this.$t('messages.processPath_panel_tip1'))
            return false
          }
          if (this.hasLine(from, to)) {
            this.$message.error(this.$t('messages.processPath_panel_tip2'))
            return false
          }
          if (this.hashOppositeLine(from, to)) {
            // this.$message.error('不支持两个节点之间连线回环')
            // return false
          }
          this.$message.success(this.$t('messages.processPath_panel_tip3'))
          return true
        })

        // beforeDetach
        this.jsPlumb.bind('beforeDetach', (evt) => {
          // console.log('beforeDetach', evt)
        })
        this.jsPlumb.setContainer(this.$refs.efContainer2)
      })
    },
    // 加载流程图
    loadEasyFlow() {
      // 初始化节点
      for (var i = 0; i < this.data.nodeList.length; i++) {
        const node = this.data.nodeList[i]
        // 设置源点，可以拖出线连接其他节点
        this.jsPlumb.makeSource(node.id, lodash.merge(this.jsplumbSourceOptions, {}))
        // // 设置目标点，其他源点拖出的线可以连接该节点
        this.jsPlumb.makeTarget(node.id, this.jsplumbTargetOptions)
        if (!node.viewOnly) {
          this.jsPlumb.draggable(node.id, {
            stop: function (el) {
              // 拖拽节点结束后的对调
              // console.log('拖拽结束: ', el)
            },
          })
        }
      }
      // 初始化连线
      for (var i = 0; i < this.data.lineList.length; i++) {
        const line = this.data.lineList[i]
        const connParam = {
          source: line.from,
          target: line.to,
          label: line.label ? line.label : '',
          connector: line.connector ? line.connector : '',
          anchors: line.anchors ? line.anchors : undefined,
          paintStyle: line.paintStyle ? line.paintStyle : undefined,
        }
        this.jsPlumb.connect(connParam, this.jsplumbConnectOptions)
      }
      this.$nextTick(function () {
        this.loadEasyFlowFinish = true
      })
    },
    // 设置连线条件
    setLineLabel(from, to, label, paintStyle) {
      const conn = this.jsPlumb.getConnections({
        source: from,
        target: to,
      })[0]
      if (!label || label === '') {
        conn.removeClass('flowLabel')
        conn.addClass('emptyFlowLabel')
      } else {
        conn.addClass('flowLabel')
      }
      conn.setLabel({
        label: label,
      })
      conn.setPaintStyle(paintStyle)
      this.data.lineList.forEach(function (line) {
        if (line.from == from && line.to == to) {
          line.label = label
          line.paintStyle = paintStyle
        }
      })
    },
    // 删除激活的元素
    deleteElement() {
      if (this.activeElement.type === 'node') {
        this.deleteNode(this.activeElement.nodeId)
      } else if (this.activeElement.type === 'line') {
        this.$confirm(
          this.$t('messages.processPath_panel_tip4'),
          this.$t('messages.current_message_box'),
          {
            confirmButtonText: this.$t('messages.current_confirm'),
            cancelButtonText: this.$t('messages.current_close'),
            type: 'warning',
          },
        )
          .then(() => {
            const conn = this.jsPlumb.getConnections({
              source: this.activeElement.sourceId,
              target: this.activeElement.targetId,
            })[0]
            this.jsPlumb.deleteConnection(conn)
          })
          .catch(() => {})
      }
    },
    // 删除线
    deleteLine(from, to) {
      this.data.lineList = this.data.lineList.filter(function (line) {
        if (line.from == from && line.to == to) {
          return false
        }
        return true
      })
    },
    // 改变连线
    changeLine(oldFrom, oldTo) {
      this.deleteLine(oldFrom, oldTo)
    },
    // 改变节点的位置
    changeNodeSite(data) {
      for (let i = 0; i < this.data.nodeList.length; i++) {
        const node = this.data.nodeList[i]
        if (node.id === data.nodeId) {
          node.left = data.left
          node.top = data.top
        }
      }
    },
    /**
     * 拖拽结束后添加新的节点
     * @param evt
     * @param nodeMenu 被添加的节点对象
     * @param mousePosition 鼠标拖拽结束的坐标
     */
    addNode(evt, nodeMenu, mousePosition) {
      const screenX = evt.originalEvent.clientX,
        screenY = evt.originalEvent.clientY
      const efContainer = this.$refs.efContainer2
      const containerRect = efContainer.getBoundingClientRect()
      let left = screenX,
        top = screenY
      // 计算是否拖入到容器中
      if (
        left < containerRect.x ||
        left > containerRect.width + containerRect.x ||
        top < containerRect.y ||
        containerRect.y > containerRect.y + containerRect.height
      ) {
        this.$message.error(this.$t('messages.processPath_panel_tip5'))
        return
      }
      left = left - containerRect.x + efContainer.scrollLeft
      top = top - containerRect.y + efContainer.scrollTop
      // 居中
      left -= 85
      top -= 16
      const processId = nodeMenu.id
      const uid = this.getUUID()
      // 动态生成名字
      const origName = nodeMenu.name
      const nodeName = origName
      const type = nodeMenu.type
      const node = {
        ...nodeMenu,
        id: uid,
        processId: processId,
        name: nodeName,
        type: nodeMenu.type,
        left: left + 'px',
        top: top + 'px',
        ico: nodeMenu.ico,
        state: 'success',
        type,
      }
      /**
       * 这里可以进行业务判断、是否能够添加该节点
       */
      this.data.nodeList.push(node)
      this.$nextTick(function () {
        this.jsPlumb.makeSource(uid, this.jsplumbSourceOptions)
        this.jsPlumb.makeTarget(uid, this.jsplumbTargetOptions)
        this.jsPlumb.draggable(uid, {
          stop: function (el) {
            // 拖拽节点结束后的对调
            // console.log('拖拽结束: ', el)
          },
        })
      })
    },
    /**
     * 删除节点
     * @param nodeId 被删除节点的ID
     */
    deleteNode(nodeId) {
      this.$confirm(
        this.$t('messages.current_page_del_alert'),
        this.$t('messages.current_message_box'),
        {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning',
          closeOnClickModal: false,
        },
      )
        .then(() => {
          /**
           * 这里需要进行业务判断，是否可以删除
           */
          this.data.nodeList = this.data.nodeList.filter(function (node) {
            if (node.id === nodeId) {
              // 伪删除，将节点隐藏，否则会导致位置错位
              // node.show = false
              return false
            }
            return true
          })
          this.$nextTick(function () {
            this.jsPlumb.removeAllEndpoints(nodeId)
            this.dataReload(lodash.cloneDeep(this.data))
          })
        })
        .catch(() => {})
      return true
    },
    clickNode(nodeId) {
      this.activeElement.type = 'node'
      this.activeElement.nodeId = nodeId
      this.$refs.nodeForm.nodeInit(this.data, nodeId)
    },
    // 是否具有该线
    hasLine(from, to) {
      for (let i = 0; i < this.data.lineList.length; i++) {
        const line = this.data.lineList[i]
        if (line.from === from && line.to === to) {
          return true
        }
      }
      return false
    },
    // 是否含有相反的线
    hashOppositeLine(from, to) {
      return this.hasLine(to, from)
    },
    nodeRightMenu(nodeId, evt) {
      this.menu.show = true
      this.menu.curNodeId = nodeId
      this.menu.left = evt.x + 'px'
      this.menu.top = evt.y + 'px'
    },
    repaintEverything() {
      this.jsPlumb.repaint()
    },
    // 加载流程图
    dataReload(data) {
      this.easyFlowVisible = false
      this.data.nodeList = []
      this.data.lineList = []
      this.$nextTick(() => {
        data = lodash.cloneDeep(data)
        this.easyFlowVisible = true
        this.data = data
        this.$nextTick(() => {
          this.jsPlumb = jsPlumb.getInstance()
          this.$nextTick(() => {
            this.jsPlumbInit()
          })
        })
      })
    },
    openHelp() {
      this.flowHelpVisible = true
      this.$nextTick(() => {
        this.$refs.flowHelp.init()
      })
    },
  },
}
</script>
