<template>
  <div :style="'height:' + propValues.frameHight + 'px'" class="base-frame border-color">
    <div class="customTable-tittle">
      <div class="tittle el-col">
        <div v-for="item in tittleList" :key="item.label" :class="`el-col-${item.span}`">
          {{ item.label }}
        </div>
      </div>
      <div class="operate">{{$t('messages.common_operate')}}</div>
    </div>
    <div class="customTable-main">
      <div class="customTable-row">
        <draggable
          class="customTable-draggable"
          :list="propValues.frameList"
          :group="{ name: 'componentsGroup' }"
          animation="300"
          :sort="true"
          @add="addContainer"
          :key="i"
        >
          <el-form-item
            :prop="element.field"
            :rules="[{ required: element.required, message: $t('messages.current_required'), trigger: 'blur' }]"
            v-for="(element, index) in propValues.frameList"
            :key="element.code"
            class="components-item"
            :class="'el-col-' + element.span"
            :id="element['click_check']"
          >
            <i class="el-icon-delete-solid" @click.stop="deleteItem(index)"></i>
            <component
              :is="element.component"
              :saveTemp="saveTemp"
              @handleData="handleData"
              class="component"
              @click.stop.native="handleItemClick(index)"
              :propValues="element"
              :style="
                element.widthType == 0
                  ? `width:${element.percentageWidth}%`
                  : `width:${element.pxWidth}px`
              "
            />
          </el-form-item>
        </draggable>
        <div class="operate">
          <el-button class="table-delBtn" type="text" icon="el-icon-delete" @click="del()" />
        </div>
      </div>
      <el-button
        type="primary"
        size="small"
        icon="el-icon-plus"
        style="width: 100%"
        @click="add()"
      />
    </div>
  </div>
</template>

<script>
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
export default {
  name: 'BaseCustomTable',
  components: {
    draggable,
  },
  props: {
    saveTemp: {
      type: Object,
    },
    propValues: {
      type: Object,
    },
  },
  data() {
    return {
      i: 0,
    }
  },
  computed: {
    tittleList() {
      return this.propValues.frameList.map((item) => {
        return {
          label: item.label.replace(':', ''),
          span: item.span,
        }
      })
    },
  },
  methods: {
    //删除行
    del() {},
    //添加行
    add() {},
    handleData() {
      this.$emit('handleData', 'change')
    },
    addContainer(e) {
      if (this.propValues.frameList[e.newIndex].componentType === 'container') {
        this.propValues.frameList.splice(e.newIndex, 1)
        this.$message.warning('容器类型不允许嵌套')
        return
      }
      if (this.propValues.frameList[e.newIndex].componentType !== 'component') {
        this.propValues.frameList.splice(e.newIndex, 1)
        this.$message.warning('只允许添加基础组件')
        return
      }
      const data = cloneDeep(this.propValues.frameList[e.newIndex])
      data.code = this.generateUniqueId()
      this.$set(this.propValues.frameList, e.newIndex, data)
      console.log(this.propValues.frameList)
    },
    deleteItem(index) {
      this.propValues.frameList.splice(index, 1)
      this.getEvent(this.$parent, 'deleteContainer')
    },
    handleItemClick(index) {
      this.propValues.frameList.forEach((element) => {
        element.click_check = 'click-false'
      })
      this.propValues.frameList[index].click_check = 'click-true'
      this.getEvent(this.$parent, 'handleContainerClick', this.propValues.frameList[index])
    },
    //递归调用寻找顶级父级事件
    getEvent(parent, methodName, params) {
      if (!parent[methodName]) {
        this.getEvent(parent['$parent'], methodName, params)
      } else {
        parent[methodName](params)
      }
    },
    //生成唯一码
    generateUniqueId() {
      const timestamp = Date.now().toString()
      return `${timestamp}`
    },
  },
}
</script>
<style lang="scss" scoped>
.customTable-tittle {
  width: 100%;
  display: flex;
  .tittle {
    width: calc(100% - 30px);
    height: 40px;
    display: flex;
    line-height: normal;
    > div {
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid #ebeef5;
    }
  }
}
.operate {
  width: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ebeef5;
}
:deep(.el-form-item__content) {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ebeef5;
  line-height: none !important;
}
.customTable-main {
  height: calc(100% - 40px);
  width: 100%;
  .customTable-row {
    display: flex;
    .customTable-draggable {
      display: flex;
      flex: 1;
      .components-item {
        position: relative;
        .el-icon-delete-solid {
          display: none;
          position: absolute;
          top: 0px;
          right: 0px;
          z-index: 10;
        }
        .component {
          padding: 5px;
        }
      }
      .components-item:hover .el-icon-delete-solid {
        display: inline;
        color: red;
      }
    }
  }
}
.border-color {
  border: 1px solid #1890ff;
}
.base-frame {
  height: 100%;
  #click-true {
    background: rgba(24, 144, 255, 0.1);
    border: 1px solid #1890ff;
  }
  #click-false {
    background: #ffffff;
  }
}
</style>
