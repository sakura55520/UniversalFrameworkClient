<template>
  <el-dialog
    v-model="dialogVisible"
    :title="$t(`messages.${textMap[dialogStatus]}`)"
    fullscreen>
    <el-tabs v-model="activeName">
      <el-tab-pane :label="$t('messages.pageConfig_baseConfig')" name="baseInfo">
        <el-form ref="dataForm" :rules="rules" :model="saveForm" label-width="135px">
          <el-row>
            <el-col :span="8">
              <el-form-item :label="$t('messages.SiteID_i18')" prop="code">
                <el-input v-model="saveForm.code" clearable @change="getFromCode" class="my-input" :disabled="dialogStatus === 'update' || dialogStatus === 'updateData'"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.current_siteName')" prop="name">
                <el-input v-model="saveForm.name" clearable :disabled="dialogStatus === 'updateData'" class="my-input"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.current_description')" prop="description">
                <el-input v-model="saveForm.description" clearable class="my-input"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.TargetSite_i18')" prop="targetProcess">
                <el-select v-model="saveForm.targetProcess" class="my-input" clearable multiple>
                  <el-option :label="item.name" :value="item.code" v-for="item in targetStationist" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.SiteCategory_i18')" prop="processType">
                <el-select v-model="saveForm.processType" clearable class="my-input">
                  <el-option :label="item.name" :value="Number(item.value)" v-for="item in siteTypeList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.EquipmentGroup_i18')" prop="equipmentGroupList">
                <el-select v-model="saveForm.equipmentGroupList" clearable multiple class="my-input">
                  <el-option :label="`${item.equipmentGroupName}(${item.equipmentGroupDesc})`" :value="item.id" v-for="item in equipmentGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.StationEntryVehicle_i18')" prop="loadCarrierGroup">
                <el-select v-model="saveForm.loadCarrierGroup" clearable class="my-input">
                  <el-option :label="item.carrierGroupName" :value="item.id" v-for="item in arrierGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.OutboundVehicle_i18')" prop="unloadCarrierGroup">
                <el-select v-model="saveForm.unloadCarrierGroup" clearable class="my-input">
                  <el-option :label="item.carrierGroupName" :value="item.id" v-for="item in arrierGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.VehicleSwitching_i18')" prop="carrierSwitching">
                <el-select v-model="saveForm.carrierSwitching" clearable class="my-input">
                  <el-option :label="item.name" :value="item.value" v-for="item in carrierSwitchingList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.process_param_group_menu')" prop="processDataGroupList">
                <el-select v-model="saveForm.processDataGroupList" clearable multiple class="my-input" :disabled="dialogStatus === 'updateData'">
                  <el-option :label="item.paramGroupName" :value="item.id" v-for="item in processGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.meas_group_menu')" prop="measurementDataGroupList">
                <el-select v-model="saveForm.measurementDataGroupList" clearable multiple class="my-input" :disabled="dialogStatus === 'updateData'">
                  <el-option :label="item.paramGroupName" :value="item.id" v-for="item in measurementGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.defectRsnCodeGroup_menu')" prop="rejectCodeGroup">
                <el-select v-model="saveForm.rejectCodeGroup" clearable class="my-input">
                  <el-option :label="item.name" :value="item.id" v-for="item in rejectCodeGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.holdRsnCodeGroup_menu')" prop="holdCodeGroup">
                <el-select v-model="saveForm.holdCodeGroup" clearable class="my-input">
                  <el-option :label="item.name" :value="item.id" v-for="item in holdCodeGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.ReleaseCodeGroup_i18')" prop="releaseCodeGroup">
                <el-select v-model="saveForm.releaseCodeGroup" clearable class="my-input">
                  <el-option :label="item.name" :value="item.id" v-for="item in releaseGroupList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="$t('messages.Department_i18')" prop="department">
                <el-select v-model="saveForm.department" clearable class="my-input">
                  <el-option :label="item.name" :value="item.value" v-for="item in departmentList" :key="item.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="Groovy Process Config" prop="process_value_config_groovy" style="width: 100%;">
                <el-select v-model="saveForm.extra.process_value_config_groovy"  :placeholder="$t('messages.current_select_placeholder')" clearable style="width: 100%;margin-bottom: 10px;" @change="showDraft">
                  <el-option v-for="item in groovyActionletList" :label="`${item.versionKey} - ${item.version} - ${item.type} - ${item.description}`" :value="item.versionKey + '#' + item.version" :key="item.versionKey"/>
                </el-select>
                <br>
                <codemirror v-model="groovyCode" style="width: 100%;height: 150px;" :disabled="true"/>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <h3 class="title">{{$t('messages.TransitForm_i18')}}</h3>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('messages.EntryForm_i18')" :required="true">
                <el-select v-model="inFormInfo" clearable class="my-input" filterable>
                  <el-option :label="`${page.name}-${page.version}`" :value="`${page.versionKey}-${page.version}`" v-for="page in pageList" :key="page.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="$t('messages.OutboundForm_i18')" :required="true">
                <el-select v-model="outFormInfo" clearable class="my-input" filterable>
                  <el-option :label="`${page.name}-${page.version}`" :value="`${page.versionKey}-${page.version}`" v-for="page in pageList" :key="page.id"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-tab-pane>
      <el-tab-pane :label="$t('messages.ProcessSpec_i18')" name="processSpec">
        <ProcessSpec ref="processSpecRef" :formData="saveForm" :dialogStatus="dialogStatus" :processInfo="targetStationist" :pluginRelationList="pluginRelationList"></ProcessSpec>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="" @click="dialogVisible = false">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="saveConfirm">{{$t('messages.current_confirm')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as Api from '@/api/dataConfig/siteConfigV2'
import * as currency from '@/api/currencyApi'
import {getSelecteDatas} from '@/utils/select'
import * as codeOperate from '@/api/codeOperate/index'
import {selectList} from '@/api/dataConfig/codeExecute'
import ProcessSpec from './processSpec.vue'
import {cloneDeep} from 'lodash-es'

const defaultFrom = {
  name: '',
  code: '',
  description: '',
  processType: '',
  equipmentGroupList: [],
  unloadCarrierGroup: '',
  loadCarrierGroup: '',
  recipeGroup: '',
  processDataGroupList: [],
  measurementDataGroupList: [],
  rejectCodeGroup: '',
  holdCodeGroup: '',
  saveBatch:0,
  saveBatchNum: undefined,
  lotMixCat: undefined,
  processUnit: undefined,
  lotMixTrue: undefined,
  extra:{carrierSwitching:'',process_value_config_groovy:''}
}
export default {
  name: "ProcessSpecDialog",
  components: {ProcessSpec},
  props:{
    visible:{
      type:Boolean
    },
    row:{
      type:Object
    }
  },
  data() {
    return {
      textMap:{
        update:'current_update',
        save:'current_create',
        copy:'craft_materialMatchingPlan_status_copy',
        updateData:'current_update'
      },
      activeName:'baseInfo',
      dialogStatus:'save',
      inFormInfo:'',
      outFormInfo:'',
      groovyCode:'',
      pageList:[],
      processGroupList:[],
      groovyActionletList:[],
      measurementGroupList:[],
      holdCodeGroupList:[],
      rejectCodeGroupList:[],
      arrierGroupList:[],
      equipmentGroupList:[],
      releaseGroupList:[],
      siteTypeList:[],
      targetStationist:[],
      carrierSwitchingList:[],
      departmentList:[],
      pluginRelationList:[],
      saveForm: {
        extra:{
          process_value_config:'',
          process_value_config_groovy:''
        },
      }
    };
  },
  computed:{
    dialogVisible:{
      get(){
        return this.visible
      },
      set(val){
        this.$emit('update:visible',val)
      }
    },
    rules(){
      const validateSiteCode = (rule, value, callback) => {
        if(!value){
          callback(this.$t('messages.common_necessaryInput'));
        }else{
          const reg = new RegExp("[\\u4E00-\\u9FFF]+", "g");
          if(reg.test(value)){
            callback(new Error(this.$t('messages.siteConfig_tip2')))
          }else{
            callback();
          }
        }
      };
      return {
        name: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        code: [{ required: true, validator:validateSiteCode, trigger: 'blur' }],
        nametype: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        loadCarrierGroup: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        unloadCarrierGroup: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        lotMixCat: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        processUnit: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        lotMixTrue: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
        department: [{ required: true, message: this.$t('messages.common_necessaryInput'), trigger: 'blur' }],
      }
    },
  },
  mounted() {
    getSelecteDatas('ProcessType', this.siteTypeList)
    getSelecteDatas('siterCarrierSwitching', this.carrierSwitchingList)
    getSelecteDatas('department', this.departmentList)
    this.getFormPageList()
    this.init()
  },
  methods: {
    //初始化弹框数据
    initData(row,title) {
      this.dialogStatus = title
      if(title === 'save'){
        //为新增
        this.saveForm = cloneDeep(defaultFrom)
        return
      }
      Api.getDetailById(row.id).then(res => {
        this.saveForm = cloneDeep(res.data)

        if(!this.saveForm.extra) {
          this.saveForm.extra = {
            carrierSwitching:'',
          }
        }
        this.saveForm.inFormCode = res.data.inForm ? res.data.inForm.code : null
        this.saveForm.outFormCode = res.data.outForm ? res.data.outForm.code : null
        this.saveForm.processType = res.data.processType?.key
        this.saveForm.productNum = res.data.productNum
        this.saveForm.productUnit = res.data.productUnit
        this.saveForm.saveBatch = res.data.saveBatch
        this.saveForm.saveBatchNum = res.data.saveBatchNum
        this.saveForm.equipmentGroupList = res.data.equipmentGroupList?.map(item => item.id)
        this.saveForm.processDataGroupList = res.data.processDataGroupList?.map(item => item.id)
        this.saveForm.measurementDataGroupList = res.data.measurementDataGroupList?.map(item => item.id)
        this.saveForm.unloadCarrierGroup = res.data.unloadCarrierGroup?.id
        this.saveForm.loadCarrierGroup = res.data.loadCarrierGroup?.id
        this.saveForm.holdCodeGroup = res.data.holdCodeGroup?.id
        this.saveForm.recipeGroup = res.data.recipeGroup?.id
        this.saveForm.rejectCodeGroup = res.data.rejectCodeGroup?.id
        this.saveForm.releaseCodeGroup = res.data.releaseCodeGroup?.id
        this.saveForm.carrierSwitching = this.saveForm.extra.carrierSwitching
        this.saveForm.department = this.saveForm.extra.department
        this.saveForm.extra.process_value_config_groovy = res.data.extra.process_value_config_groovy
        this.saveForm.pageRelationList = res.data.pageRelationList
        this.saveForm.subRoute = res.data.subRoute || []
        this.saveForm.pluginRelationList = (res.data.pluginRelationList || []).map(item => item.pluginId).filter(Boolean)
        const pageRelationList = res.data.pageRelationList || []
        pageRelationList.forEach(element => {
          if(element.type === 0){
            //为进站
            this.inFormInfo = `${element.pageKey}-${element.pageVersion}`
          }else if(element.type === 1){
            this.outFormInfo = `${element.pageKey}-${element.pageVersion}`
          }
        });
        if(title === 'copy') {
          delete this.saveForm.id
          this.saveForm.code = undefined
        }
        this.getFromCode()
      })
    },
    //获取可选页面数据
    getFormPageList(){
      codeOperate.selectPage({row:100,page:1}).then(res => {
        this.pageList = res.data
      })
    },
    init(){
      //制程参数组
      currency.currencyPost('GeneralController/selectList?pageKey=c5247bbe',{pageKey:'c5247bbe'}).then(res => {
        this.processGroupList = res.data
      })
      currency.currencyPost('GeneralController/selectList?pageKey=7ffe0f57',{pageKey:'7ffe0f57'}).then(res => {
        this.pluginRelationList = res.data
      })
      //量测参数组
      currency.currencyPost('GeneralController/selectList?pageKey=fe951c0c',{pageKey:'fe951c0c'}).then(res => {
        this.measurementGroupList = res.data
      })
      //目标站点
      currency.currencyGet('routerx/v2/process/list').then(res => {
        this.targetStationist = res.data
      })
      //设备
      currency.currencyPost('GeneralController/selectList?pageKey=eqp_group',{pageKey:'eqp_group'}).then(res => {
        this.equipmentGroupList = res.data
      })
      //载具
      currency.currencyPost('GeneralController/selectList?pageKey=10649bc0',{pageKey:'10649bc0'}).then(res => {
        this.arrierGroupList = res.data
      })
      //不良原因
      currency.currencyPost('GeneralController/selectList?pageKey=6dfb0c56',{pageKey:'6dfb0c56'}).then(res => {
        this.rejectCodeGroupList = res.data
      })
      // //Hold原因
      currency.currencyPost('GeneralController/selectList?pageKey=81e70b6b',{pageKey:'81e70b6b'}).then(res => {
        this.holdCodeGroupList = res.data
      })
      // //release原因
      currency.currencyPost('GeneralController/selectList?pageKey=9adfae45',{pageKey:'9adfae45'}).then(res => {
        this.releaseGroupList = res.data
      })
      this.getGroovyConfigList()
    },
    getGroovyConfigList(){//获取groovy列表
      selectList({'language.EQ':"groovy"}).then(res=>{
        if (res.code == 200) {
            this.groovyActionletList = res.data
         }
      })
    },
    showDraft(val) {
      if(!val) return this.groovyCode = ''
      const data = this.groovyActionletList.find(item => (item.versionKey+'#'+item.version) === val) 
      this.groovyCode = data.code
    },
    //生成fromCode
    getFromCode(){
      const random = Math.floor(Math.random() * (999999 - 100000 + 1)) + 100000
      if(!this.saveForm.inFormCode) this.saveForm.inFormCode = `inForm${random}`
      if(!this.saveForm.outFormCode) this.saveForm.outFormCode = `outForm${random}`
    },
    async saveConfirm() {
      let allValid = true
      if(!await this.$refs.dataForm.validate().catch(()=>{})){
        this.activeName = 'baseInfo'
        allValid = false
        return
      }
      if(!await this.$refs.processSpecRef.returnFormRule()){
        this.activeName = 'processSpec'
        return allValid = false
      }
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          if(!this.inFormInfo || !this.outFormInfo)return this.$message.error(this.$t('messages.NewSiteConfigTip_i18'))
          const {code,name,description,processType,pluginRelationList,saveBatch,saveBatchNum,eqpRestriction,productNum,productUnit,targetProcess,equipmentGroupList,processDataGroupList,measurementDataGroupList,unloadCarrierGroup,loadCarrierGroup,holdCodeGroup,rejectCodeGroup,releaseCodeGroup,carrierSwitching,recipeGroup,id,lotMixCat,processUnit,lotMixTrue,subRoute} = this.saveForm
          const pageRelationList = []
          if(this.inFormInfo){
            const data = this.pageList.find(item => `${item.versionKey}-${item.version}` === this.inFormInfo)
            if(data){
              pageRelationList.push({
                pageId:data.id,
                pageKey:data.versionKey,
                pageVersion:data.version,
                type:0
              })
            }else if(this.saveForm.id){
              const p = this.saveForm.pageRelationList.find(item => item.type === 0)
              pageRelationList.push({
                pageId:p.pageId,
                pageKey:p.pageKey,
                pageVersion:p.pageVersion,
                type:0,
              })
            }
          }
          if(this.outFormInfo){
            const data = this.pageList.find(item => `${item.versionKey}-${item.version}` === this.outFormInfo)
            if(data){
              pageRelationList.push({
                pageId:data.id,
                pageKey:data.versionKey,
                pageVersion:data.version,
                type:1
              })
            }else if(this.saveForm.id){
              const p = this.saveForm.pageRelationList.find(item => item.type === 1)
              pageRelationList.push({
                pageId:p.pageId,
                pageKey:p.pageKey,
                pageVersion:p.pageVersion,
                type:1,
              })
            }
          }
          const saveData = {
            id,
            code,
            name,
            description,
            targetProcess,
            processType:{key:processType},
            equipmentGroupList:equipmentGroupList.map(item => ({id:item})),
            processDataGroupList:processDataGroupList.map(item => ({id:item})),
            measurementDataGroupList:measurementDataGroupList.map(item => ({id:item})),
            unloadCarrierGroup:{id:unloadCarrierGroup},
            loadCarrierGroup:{id:loadCarrierGroup},
            recipeGroup:{id:recipeGroup},
            holdCodeGroup:{id:holdCodeGroup},
            rejectCodeGroup:{id:rejectCodeGroup},
            releaseCodeGroup:{id:releaseCodeGroup},
            lotMixTrue,
            processUnit,
            eqpRestriction,
            lotMixCat,
            pageRelationList,
            productNum,
            productUnit,
            saveBatch,
            saveBatchNum,
            subRoute,
            pluginRelationList:pluginRelationList.map(pId=>{
              const pdata = this.pluginRelationList.find(p => p.id == pId)
              return {
                pluginId:pId,
                pluginCode:pdata.code,
                type:pdata.type,
                processId:id
              }
            }),
            extra:{
              carrierSwitching:carrierSwitching,
              department:this.saveForm.department,
              process_value_config_groovy:this.saveForm.extra.process_value_config_groovy
            }
          }
          Api[this.dialogStatus === 'updateData' ? 'update' : 'save'](saveData).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t(`messages.${this.textMap[this.dialogStatus]}`) + this.$t('messages.current_success'))
            this.$emit('fetchData')
            if(this.dialogStatus === 'update')this.$emit('refresh',saveData.code)
          })
        }
      })
    },
  }
}
</script>

<style scoped>
.my-input {
  width: 95%;
}
</style>
