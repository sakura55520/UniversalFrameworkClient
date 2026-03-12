<!-- 运行生成页面 -->
 <template>
  <draggable
    class="components-draggable el-row"
    :list="componentList"
    :style="pageConfig"
    :group="{ name: 'componentsGroup', put: true }"
    animation="300"
    item-key="id"
    @add="putComponent"
  >
    <template #item="{element,index}">
      <div class="code-main" :class="`el-col-${!element.currencyConfigForm.span && element.currencyConfigForm.span !== 0 ? 24 : element.currencyConfigForm.span} ${element.select ? 'select_true' : 'select_false'}`" @click="selectComponent(element)">
        <div class="code-button">
          <el-button type="text" style="margin-top: 10px" circle @click="changeVersion(element,index)">
            <el-icon><Sort></Sort></el-icon>
          </el-button>
          <el-button type="text" style="margin-top: 10px;color: red;" circle @click="deleteComponent(element,index)">
            <el-icon><Delete></Delete></el-icon>
          </el-button>
        </div>
        <RunCode
          :ref="element.currencyConfigForm.componentKey"
          :code="element.code" :key="element.currencyConfigForm.componentKey"
          :pageVue="pageDataShareNode"
          :runElement="element"
          :pageConfig="element.config"
          v-model:errorMessage="errorTip"
          :currencyConfigForm="element.currencyConfigForm"
          :componentFunctionConfig="element.componentFunctionConfig || ''">
        </RunCode>
      </div>
    </template>
  </draggable>
 </template>
 <script>
 import * as Api from '@/api/codeOperate/detail'
 import RunCode from '@/views/runCode/index.vue'
 import draggable from 'vuedraggable'
 import { cloneDeep } from 'lodash-es'
 import { ElMessageBox, ElSelect, ElOption } from 'element-plus'
 import { h } from 'vue'
 export default {
  components:{
    RunCode,
    draggable
  },
  props:{
    componentActiveName:{
      type:String
    }
  },
  watch:{
    errorTip(val){
      this.$emit('update:errorMessage',val)
    }
  },
  data(){
    return{
      componentList:[],
      pageDataShareNode:{},
      pageConfig:'',
      selectVersion:'',
      errorTip:''
    }
   },
   methods:{
    //选中显示
    selectComponent(element){
      this.componentList.forEach(item => {
        item.select = false
      });
      element.select = true
      this.changeActiveName(element)
    },
    //修改的情况下可以初始化列表
    initData(list){
      list.forEach(element => {
        if(!element.currencyConfigForm)element.currencyConfigForm = {componentKey:'componentKey_' + new Date().getTime() + Math.floor(Math.random() * 100)}
        if(!element.currencyConfigForm.componentKey)element.currencyConfigForm.componentKey = 'componentKey_' + new Date().getTime() + Math.floor(Math.random() * 100)
        if(element.official != 1)this.$emit('changeComponentList',element,'add')
      });
      this.componentList = list
    },
    //点击后切换到对应的代码编辑器
    changeActiveName(element){
      if(element.official != 1)this.$emit('update:activeName',`${element.versionKey}_${element.version}`)
      this.$emit('changeComponentConfig',element)
    },
    //添加到列表的事件,同步左侧可编辑列表
    putComponent(event){
      const newIndex = event.newIndex;
      const element = cloneDeep(this.componentList[newIndex])
      const key = 'componentKey_' + new Date().getTime() + Math.floor(Math.random() * 100)
      element.currencyConfigForm.componentKey = key
      this.componentList.splice(newIndex,1,element)

      if(this.componentActiveName === 'official')return
      const list = this.componentList.filter(item => item.versionKey === element.versionKey && item.version === (element.selectVersion || element.version))
      if(list && list.length > 1)return this.$emit('update:activeName',`${element.versionKey}_${element.version}`)
      Api.getDetail({versionKey:element.versionKey,version:element.selectVersion || element.version}).then(res => {
        res.data.version = element.selectVersion || element.version
        res.data.currencyConfigForm = element.currencyConfigForm
        this.componentList[newIndex] = res.data
        this.$emit('changeComponentList',res.data,'add')
      })
    },
    //删除组件
    deleteComponent(el,i){
      this.componentList.splice(i,1)
      if(el.official === 1 || !el.versionKey)return
      const data = this.componentList.find(item => item.versionKey === el.versionKey && item.version === el.version)
      if(!data)this.$emit('changeComponentList',el,'delete')
    },
    //更改组件或页面配置
    changeConfig(element){
      this.$emit('changeComponentConfig',element)
      if(element.official != 1)this.changeActiveName(element)
    },
    //更改版本
    async changeVersion(element,index){
      const res = await Api.selectList({'versionKey.LIKE':element.versionKey})
      this.selectVersion = element.version || element.selectVersion
      const recentVersions = res.data[0].recentVersions || []
      ElMessageBox({
        title: 'Message',
        message: () =>
          h(ElSelect, {
            modelValue: this.selectVersion,
            'onUpdate:modelValue': (val) => {
              this.selectVersion = val
            },
            style: {width: '300px'}
          },
          recentVersions.map(item => {
            return h(ElOption, { label: item.semanticVersion, value: item.version })
          })
        )}).then(() => {
          if(this.selectVersion === element.version)return this.$message.warning('请选择不同版本')
          const d = recentVersions.find(item => item.version === this.selectVersion)
          const list = this.componentList.filter(item => item.versionKey === element.versionKey && item.version === element.version)
          this.$emit('versionChange',element,list.length > 1 , this.selectVersion,d.semanticVersion,res.data[0].code)
          element.version = this.selectVersion
          element.semanticVersion = d.semanticVersion
          element.code = res.data[0].code
          this.runCode(element.currencyConfigForm.componentKey)
        })
    },
    //重新运行组件'
    runCode(ref){
      const refList = this.$refs[ref]
      refList.renderCode()
    }
   }
 }
</script>
<style lang="scss" scoped>
.components-draggable{
  width: 100%;
  height: 100%;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  align-items: center;
  .code-main{
    position: relative;
    min-height: 20px;
    .code-button{
      position: absolute;
      top: -20px;
      left: 0px;
      z-index: 100;
      opacity: 0;
    }
  }
  .select_true{
    background: rgba(24, 144, 255, 0.1);
    border: 1px solid #1890ff;
    padding: 0px 10px;
  }
  .select-false {
    background: #ffffff;
  }
  .code-main:hover{
    .code-button{
      opacity: 1;
    }
  }
}
</style>
