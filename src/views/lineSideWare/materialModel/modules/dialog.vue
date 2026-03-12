<template>
  <div>
    <el-dialog
     v-if="dialogVisible"
      :title="formData.id ? $t('messages.edit') : $t('messages.add')"
      v-model="dialogVisible"
      class="admin_table"
      width="800px"
      :before-close="closeDialog">
      <el-form ref="formDataRef" :model="formData" :rules="changeFormRules" style="width:100%" label-width="150px">
        <el-form-item :label="$t('messages.current_materialCode')" prop="materialCode">
          <el-tag
            style="margin-left:5px ;"
            v-for="tag in selectList"
            :key="tag.id"
            type="">
            {{tag.materialNo}}
          </el-tag>
          <div style="font-size:12px;margin-left:5px;">{{$t('messages.notice_selected')}}<span style="color: rgb(0, 174, 255);">{{selectList.length}}</span>个</div>
          <el-button size="small" v-show="!formData.id"  type="primary" @click="selectClick" style="margin-left:5px;">{{$t('messages.select')}}</el-button>
        </el-form-item>
         <el-row>
          <el-col :span="12">
            <el-form-item :label="$t('messages.upperLimit')" prop="upperLimit">
              <el-input v-trim v-model.number="formData.upperLimit" maxlength="50"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.lowerLimit')" prop="lowerLimit">
               <el-input v-trim v-model.number="formData.lowerLimit" maxlength="50"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.subUnit')" prop="subUnit">
               <el-input v-trim v-model.number="formData.subUnit" maxlength="50"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('messages.conversionRate_i18')" prop="conversionRate">
               <el-input-number :min="0" v-trim v-model.number="formData.conversionRate" maxlength="50"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row >
          <el-col :span="12">
            <el-form-item :label="$t('messages.residenceTime')" prop="residenceTime">
              <el-input v-trim v-model="formData.residenceTime" maxlength="50"/>
            </el-form-item>
          </el-col>
          <el-col :span="12"  style="margin-left: -152px;">
            <el-form-item prop="timeUnit">
              <el-input v-model="formData.timeUnit"/>
              <!-- <el-select v-model="formData.timeUnit">
                <el-option v-for="item in unitMap" :key="item.id" :label="item.name" :value="item.name"></el-option>
              </el-select> -->
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('messages.defaultLocation')" prop="defaultLocationId">
           <treeselect
                v-model="formData.defaultLocationId"
                :options="factoryTree"
                :normalizer="normalizer"
                :default-expand-level="2"
                :limit="0"
                :limit-text="limitText"
                sort-value-by="INDEX"
                :disable-branch-nodes="true"
                :selectList="false"
                value-consists-of="ALL_WITH_INDETERMINATE"
                placeholder="请选择默认仓库地点"
                no-results-text="暂无数据"
                no-options-text="暂无数据"
                @select="handleNodeClick"
              />
        </el-form-item>
        <el-form-item :label="$t('messages.batchManagement')" prop="batch" style="margin-top: 40px;">
          <el-radio-group  v-model="formData.batch">
            <el-radio :label="true">{{$t('messages.pageConfig_index_open')}}</el-radio>
            <el-radio  :label="false">{{$t('messages.sys_button_Close')}}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item :label="$t('messages.uniqueCodeManagement')" prop="uniqueCode">
          <el-radio-group  v-model="formData.uniqueCode">
            <el-radio  :label="true">{{$t('messages.pageConfig_index_open')}}</el-radio>
           <el-radio  :label="false">{{$t('messages.sys_button_Close')}}</el-radio>
          </el-radio-group>

        </el-form-item>


      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary"  @click="confirmReceive">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
    <el-dialog
      v-if="dialogVisible"
      :title="formData.id ? $t('messages.edit') : $t('messages.add')"
      v-model="selectDialogVisible"
      class="admin_table"
      width="1300px"
      style="height: 700px;"
      :before-close="selectCloseDialog">
        <selectTable  ref="selectRef"/>
      <template #footer class="dialog-footer">
        <el-button @click="selectCloseDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="confirm">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import Treeselect from 'vue3-treeselect'
import 'vue3-treeselect/dist/vue3-treeselect.css'
import * as Api from '@/api/lineSideWare/materialModel'
import * as unit from '@/api/factory/unit.js'
import * as Apio from '@/api/lineSideWare/warehouseStructure'
import selectTable from './selectTable.vue'
export default {
  components:{
    selectTable,
    Treeselect
  },
  props: {
    visible: {
      type: Boolean,
      required: true
    },
    formData:{
      type:Object,
      require:true
    },

    // selectList:{
    //   type:Array,
    //   require:true
    // },

  },
  data() {
    return {

      unitMap:[],
      selectDialogVisible:false,
       selectList:[],
       factoryTree:[],
      changeFormRules: {
        upperLimit: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        lowerLimit: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        residenceTime: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        defaultLocationId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        timeUnit: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }]
      }
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible
      },
      set(value) {
        this.$emit('update:visible', value)
      },
    },
  },
  watch: {
    // 弹框弹出获取基础数据
    dialogVisible(val, oldVal) {
      if (val) {
        // this.getUnitList()
        this.$nextTick().then(()=>{
            this.$refs.formDataRef.clearValidate()

        })
      }
    }
  },
  mounted(){
    this.getTree()
  },
  methods: {
    getTree(){
     Apio.getPermissionWarehouseTree().then(res => {
       console.log(res,"res");
        this.factoryTree = res.data
      })
    },
    //赋值后获取其余数据
    getName(key,id,list){
      const data = list.find(item => item.id === id)
      this.formData[key] = data ? data.name : ''
    },
    //获取所属类型集合
    getUnitList(){
      unit.listAll().then(res => {
        this.unitMap = res.data
      })
    },
    handleNodeClick(row){
      this.formData.defaultLocation = row.name
    },
    //新增
    confirmReceive(){
      // console.log(this.formData,"formData");
        this.$refs['formDataRef'].validate((valid) => {
          if (valid) {

            // this.formData.defaultLocation = (this.formData.defaultLocation || []).join(',')
            // console.log( this.formData.defaultLocation,' this.formData.defaultLocation');
            // let apiName = this.formData.id ? 'update' : 'create'
            console.log(this.formData,"this.formData");
            if(this.formData.upperLimit < this.formData.lowerLimit || this.formData.upperLimit == this.formData.lowerLimit ){
                this.$message.error(this.$t('messages.upperLimitMustGreater'))
                return
            }
            if (this.formData.id) {

              Api.update(
                {
                  ...this.formData,
                  materials:this.formData.materials.map(item=>{
                    return {
                      ...item,
                      name:item.materialName,
                      code: item.materialCode || item.materialNo,
                      specification: item.materialSpec,
                      materialTypeName: item.materialType,
                      version:item.materialModelVersion || item.materialVersion,
                      materialNo:undefined,
                      materialVersion:undefined,
                    }
                  })
                }
              ).then(res=>{
                this.$message.success(this.$t('messages.sys_$message_success_save'))
                this.closeDialog()

              })
            }else{
              // console.log(this.$refs,"this.$refs.selectRef.selectValueList");
              if(this.$refs.selectRef == undefined){
                this.$message.error(this.$t('messages.pleaseSelectMaterial'))
                return
              }
              Api.create({
                ...this.formData,
                materials:this.$refs.selectRef.selectValueList.map(item=>{
                  return {
                    ...item,
                    name:item.materialName,
                    code: item.materialCode || item.materialNo,
                    specification: item.materialSpec,
                    materialTypeName: item.materialType,
                    version:item.materialModelVersion || item.materialVersion,
                    materialNo:undefined,
                    materialVersion:undefined,
                  }
                })
              }).then(res=>{
                this.$message.success(this.$t('messages.sys_$message_success_save'))
                this.closeDialog()

              })
            }

          }
        });
    },
    closeDialog() {
      this.selectList=[]
      this.$emit('changeDialog')
    },
    selectClick(){
      this.selectDialogVisible = true
    },
    confirm(){
      // console.log(this.selectList,"this");
       this.selectList = this.$refs.selectRef.selectValueList
       this.selectDialogVisible = false
    },
    selectCloseDialog(){
      this.selectDialogVisible = false
    },
     limitText(count) {
      return ``
    },
     normalizer(node){
      // 去掉children=[]的children属性
      if(node.children && !node.children.length){
        delete node.children;
      }
      return {
        id: node.id,
        label: node.name,
        children: node.children
      }
    },

  }
}
</script>
