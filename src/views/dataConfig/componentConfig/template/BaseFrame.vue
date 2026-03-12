<template>
  <div :style="'height:' + propValues.frameHight + 'px'" class="base-frame border-color">
    <draggable class="components-draggable" :list="propValues.frameList" :group="{ name: 'componentsGroup' }" animation="300" :sort="true" @add='addContainer' :key="i">
      <el-form-item :label="element.label" :prop="element.field" :rules="[{ required: element.required, message: '必填项', trigger: 'blur' },{ type: element.rules ? element.rules.type : '', message: element.rules ? element.rules.message : '', trigger: ['blur', 'change'] }]"
      v-for="(element, index) in propValues.frameList" :key="element.code" @click.stop.native="handleItemClick(index)" class="el-col components-item"
      :class="'el-col-' + element.span" :id="element['click_check']">
      <i class="el-icon-delete-solid" @click.stop="deleteItem(index)"></i>
          <component :is="element.component" :saveTemp="saveTemp" @handleData="handleData" :propValues="element"/>
      </el-form-item>
    </draggable>
  </div>
</template>

<script>
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
export default {
  name: 'BaseFrame',
  props: {
    saveTemp: {
      type: Object
    },
    propValues: {
      type: Object
    }
  },
  data(){
      return{
          i:0
      }
  },
  components: {
    draggable
  },
  methods:{
      handleData(){
          this.$emit('handleData','change')
      },
      addContainer(e){
        if(this.propValues.frameList[e.newIndex].componentType === 'container'){
            this.propValues.frameList.splice(e.newIndex,1)
            this.$message.warning('容器类型不允许嵌套')
            return
        }
        let data = cloneDeep(this.propValues.frameList[e.newIndex])
        data.code = `${this.propValues.code}_${data.code}_${this.i++}`
        this.$set(this.propValues.frameList,e.newIndex,data)
      },
      deleteItem(index){
        this.propValues.frameList.splice(index,1)
        this.getEvent(this.$parent,'deleteContainer')
      },
      handleItemClick(index){
        this.propValues.frameList.forEach(element => {
            element.click_check = 'click-false'
        });
        this.propValues.frameList[index].click_check = 'click-true'
        this.getEvent(this.$parent,'handleContainerClick',this.propValues.frameList[index])
      },
      //递归调用寻找顶级父级事件
      getEvent(parent,methodName,params){
          if(!parent[methodName]){
              this.getEvent(parent['$parent'],methodName,params)
          }else{
              parent[methodName](params)
          }
      }
  }
}
</script>
<style lang='scss'>
.border-color{
    border: 1px solid #1890ff;
}
.base-frame{
    height: 100%;
    .components-draggable{
        height: 100%;
        display: flex;
        flex-wrap: wrap;
        flex-direction: row;
        align-content: flex-start;
    .components-item{
        position: relative;
        .el-icon-delete-solid{
            display: none;
            position: absolute;
            top: 0px;
            right: 0px;
            z-index: 10;
        }
    }
    .components-item:hover .el-icon-delete-solid {
        display: inline;
        color: red;
        }
    }
    #click-true {
        background: rgba(24, 144, 255, 0.1);
        border: 1px solid #1890ff;
    }
    #click-false {
        background: #ffffff;
    }
}
</style>
