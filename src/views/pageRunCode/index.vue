<!-- 运行生成页面 -->
 <template>
  <div class="components-draggable" :style="pageConfig">
    <RunCode
      v-for="element in componentList"
      :ref="getRefKey(element)"
      :code="element.code" :key="element.id"
      :pageVue="pageDataShareNode"
      :runElement="element"
      :pageConfig="element.config"
      :componentFunctionConfig="element.componentFunctionConfig || ''">
    </RunCode>
  </div>
 </template>
 <script>
 import * as Api from '@/api/codeOperate/index'
 import RunCode from '@/views/runCode'
 import { useRoute } from 'vue-router';
 import { useStore } from 'vuex'
 export default {
  components:{
    RunCode
  },
  props:{
    dynamicPageKey:{
      type:String,
      required:true
    },
    version:{
      type:String || Number,
      required:true
    },
  },
  data(){
    return{
      componentList:[],
      objConfigList:[],
      pageDataShareNode:{},
      pageConfig:''
    }
   },
   mounted(){
     const currentRoute = useRoute();
     const store = useStore()
     const componentAppMap = store.getters.componentAppMap
     const key = `page_${currentRoute.meta.code}`
     const componentAppMapList = componentAppMap[key] || []
     if(componentAppMapList.length > 0){
      //配合增加页面缓存后不做处理
      // return
      //现如今先做全部卸载
      componentAppMapList.forEach(element => {
        element.unmount();
        element.innerHTML = ''
      });
      componentAppMap[key] = []
      store.dispatch('SetcomponentAppMap',componentAppMap)
    }


    if(this.dynamicPageKey && this.version && this.version != 0){
    // if(this.dynamicPageKey ){
      this.initData()
    }else{
      this.$message.warning('请配置对应的页面唯一标识和版本号')
    }
   },
   methods:{
    getRefKey(element){
      if(element.currencyConfigForm && element.currencyConfigForm.componentKey){
        return element.currencyConfigForm.componentKey
      }else{
        return `${element.dynamicComponentKey}_${element.version}`
      }
    },
    async initData(){
      await Api.selectPage({versionKey:this.dynamicPageKey,version:this.version }).then(res => {
        const configList = res.data ? res.data.componentConfig : []
        this.pageConfig = res.data ? res.data.pageConfig : ''
        try{
          this.objConfigList = JSON.parse(configList)
        }catch(e){
          this.objConfigList = []
        }
      })
      Api.getDetail({versionKey:this.dynamicPageKey,version:this.version }).then(res => {
        const list = res.data ? res.data.components : []
        if(list.length === 0)return this.$message.warning('未获取到页面内容,请联系管理员')
        list.forEach(element => {
          const data = this.objConfigList.find((item) =>item.currencyConfigForm.componentKey === element.componentKey)
          if(data){
            element.currencyConfigForm = data.currencyConfigForm
          }
        });
        this.componentList = list
      })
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
}
</style>
