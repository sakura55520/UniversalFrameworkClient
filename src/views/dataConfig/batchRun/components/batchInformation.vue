<!-- 运行生成页面 -->
 <template>
  <div class="components-draggable el-row">
    <RunCode
      v-for="element in componentList"
      :class="`el-col-${!element.currencyConfigForm.span && element.currencyConfigForm.span !== 0 ? 24 : element.currencyConfigForm.span}`" :style="pageConfig"
      :code="element.code" :key="element.id"
      :pageVue="pageDataShareNode"
      :runElement="element"
      :lotInfo="lotInfo"
      :currencyConfigForm="element.currencyConfigForm"
      :pageConfig="element.config"
      :componentFunctionConfig="element.componentFunctionConfig || ''">
    </RunCode>
  </div>
 </template>
 <script>
 import RunCode from '@/views/runCode'
 import { execute } from '@/api/runCode'
 import * as codeOperate from '@/api/codeOperate/index'
 export default {
  components:{
    RunCode
  },
  data(){
    return{
      componentList:[],
      objConfigList:[],
      pageDataShareNode:{},
      pageConfig:'',
      lotInfo:{},
      widgetList:[]
    }
   },
   methods:{
    //渲染表单
    async initData(dynamicPageKey,version,widgetList,lotInfo){
      this.lotInfo = lotInfo
      this.widgetList = widgetList
      codeOperate.getDetail({versionKey:dynamicPageKey,version }).then(res => {
        const list = res.data ? res.data.components : []
        this.pageConfig = res.data.pageConfig
        if(list.length === 0)return this.$message.warning('未获取到页面内容,请联系管理员')
        const configList = res.data ? res.data.componentConfig : ''
        try{
          this.objConfigList = JSON.parse(configList)
        }catch(e){
          this.objConfigList = []
        }
        if(this.objConfigList.length > 0){
          list.forEach(element => {
            const data = this.objConfigList.find((item) =>item.currencyConfigForm.componentKey === element.componentKey)
            if (data) {
              element.config = data.config
              element.official = data.official
              element.version = data.version
              element.componentFunctionConfig = data.componentFunctionConfig
              element.currencyConfigForm = data.currencyConfigForm,
              element.componentKey = data.currencyConfigForm.componentKey
              if (data.official == 1) {
                element.name = data.name
              }
            }
          });
        }
        this.componentList = list
        this.$nextTick(()=>{
          this.setSiteData()
        })
      })
    },
    //设置显示数据
    setSiteData(){
      this.componentList.forEach(element => {
        const data = this.widgetList.find(item => item.code === element.componentKey)
        if(data && data.value && this.pageDataShareNode[element.componentKey]?.valueSet){
          this.pageDataShareNode[element.componentKey]?.valueSet(data.value)
        }
      });
    },
    //获取站点数据
    async getSiteData(){
      for (let index = 0; index < this.widgetList.length; index++) {
        const element = this.widgetList[index];
        const data = this.objConfigList.find((item) =>item.componentKey === element.code)
        if(this.pageDataShareNode[element.code] && this.pageDataShareNode[element.code].valueRule){
          try {
            const bol = await this.pageDataShareNode[element.code].valueRule()
            if(bol !== undefined && !bol)return false
          } catch (error) {
            const el = document.querySelectorAll('.el-form-item.is-error')?.[0];
            el && el.scrollIntoView({ block: 'center', behavior: 'smooth' });
            return false
          }
        }
        try {
          const value = await this.pageDataShareNode[element.code].valueGet()
          this.widgetList[index].value = value
        } catch (error) {

        }
      }
      return this.widgetList
    },
    //获取暂存数据,不验证数据
    getTemporaryStorageData(){
      const temporaryStorageList = []
      for (let index = 0; index < this.widgetList.length; index++) {
        const element = this.widgetList[index];
        const data = this.objConfigList.find(item => item.currencyConfigForm.componentKey === element.code)
        if(data.groovyExtend){
          const data = this.pageDataShareNode[element.code].valueGet()
          const list = data.groovyExtend.split('#')
          temporaryStorageList.push(execute(list[0],list[1],data))
        }
      }
      return temporaryStorageList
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
}
</style>
