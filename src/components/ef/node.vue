<template>
  <div
    ref="node"
    :style="nodeContainerStyle"
    style="user-select: none;"
    @click="clickNode"
    @mouseup="changeNodeSite"
    :class="nodeContainerClass"
  >
    <!-- 最左侧的那条竖线 -->
    <div class="ef-node-left" v-if="node.type === 4"></div>
    <!-- 节点类型的图标 -->
    <div class="ef-node-left-ico flow-node-drag">
      <el-icon class="flow-node-drag"><Setting :class="nodeIcoClass" v-if="node.type === 4"/><Share :class="nodeIcoClass" v-else/></el-icon>
    </div>
    <!-- 节点名称 -->
    <el-tooltip class="item" effect="dark" placement="top">
      <template #content>
        {{ node.name }}<br/>
        <template v-if="node.productSwitch?.newProcess">
          {{$t('messages.NewProduct_i18')}}:{{node.productSwitch?.productSwitch?.newProductName +":"+ node.productSwitch?.productSwitch?.newVersion}}<br/>
          {{$t('messages.NewSite_i18')}}:{{node.productSwitch?.productSwitch?.newProcessName}}<br/>
          {{$t('messages.NewSite_i18')}}code:{{node.productSwitch?.productSwitch?.newProcessCode}}
        </template>
        <template v-if="node.productSwitch?.oldProcess">
          {{$t('messages.OldProduct_i18')}}:{{node.productSwitch?.productSwitch?.oldProductName +":"+ node.productSwitch?.productSwitch?.oldVersion}}<br/>
          {{$t('messages.OldSite_i18')}}:{{node.productSwitch?.productSwitch?.oldProcessName}}<br/>
          {{$t('messages.OldSite_i18')}}code:{{node.productSwitch?.productSwitch?.oldProcessCode}}
        </template>
      </template>
      <div class="ef-node-text">
        {{node.name}}
      </div>
    </el-tooltip>
    <!-- 节点状态图标 -->
    <div class="ef-node-right-ico" :key="node.processId">
      <el-icon v-show="node.state === 'success'"><SuccessFilled></SuccessFilled></el-icon>
      <i class="el-icon-circle-close el-node-state-error" v-show="node.state === 'error'"></i>
      <i class="el-icon-warning-outline el-node-state-warning" v-show="node.state === 'warning'"></i>
      <i class="el-icon-loading el-node-state-running" v-show="node.state === 'running'"></i>
    </div>
  </div>
</template>

<script>
  export default {
    props: {
      node: Object,
      activeElement: Object
    },
    data() {
      return {}
    },
    computed: {
      nodeContainerClass() {
        return {
          'ef-node-container': true,
          'ef-node-active': this.activeElement.type == 'node' ? this.activeElement.nodeId === this.node.id : false,
          'ef-node-passed': this.node.passed == 2,
          'ef-node-current': this.node.passed == 1,
          'ef-node-switch2': this.node.productSwitch?.newProcess,
          'ef-node-switch1': this.node.productSwitch?.oldProcess,
        }
      },
      // 节点容器样式
      nodeContainerStyle() {
        return {
          top: this.node.top,
          left: this.node.left
        }
      },
      nodeIcoClass() {
        var nodeIcoClass = {}
        // 添加该class可以推拽连线出来，viewOnly 可以控制节点是否运行编辑
        nodeIcoClass['flow-node-drag'] = this.node.viewOnly ? false : true
        return nodeIcoClass
      }
    },
    methods: {
      // 点击节点
      clickNode() {
        this.$emit('clickNode', this.node.id)
      },
      // 鼠标移动后抬起
      changeNodeSite() {
        // 避免抖动
        if (this.node.left == this.$refs.node.style.left && this.node.top == this.$refs.node.style.top) {
          return
        }
        this.$emit('changeNodeSite', {
          nodeId: this.node.id,
          left: this.$refs.node.style.left,
          top: this.$refs.node.style.top
        })
      }
    }
  }
</script>
