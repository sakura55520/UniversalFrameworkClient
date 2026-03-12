<!-- 物料弹框 -->
<template>
  <el-dialog
    :title="formData.id ? $t('messages.edit') : $t('messages.common_add')"
    v-model="dialogVisible"
    width="850px"
    append-to-body>
      <el-form :model="formData" :rules="rules" ref="saveForm" :inline="true" label-width="150">
        <el-form-item :label="$t('messages.current_materialCode')" prop="materialNo">
          <el-input v-model="formData.materialNo" :disabled="formData.id" clearable style="width: 214px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.current_materialName')" prop="materialName">
          <el-input v-model="formData.materialName" :disabled="formData.id" clearable style="width: 214px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialType')" prop="materialType">
          <el-input v-model="formData.materialType" clearable style="width: 214px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialVersion')" prop="materialVersion">
          <el-input v-model="formData.materialVersion" :disabled="formData.id" clearable style="width: 214px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.unit')" prop="unit">
          <el-input v-model="formData.unit" clearable style="width: 214px;"/>
        </el-form-item>
        <el-form-item :label="$t('messages.materialType')" prop="type">
          {{ materialTypeMap.find(item => item.value === formData.type)?.label }}
          <!-- <el-select v-model="formData.type" style="width: 214px;">
            <el-option :label="item.name" :value="item.value" v-for="item in materialTypeMap" :key="item.id"></el-option>
          </el-select> -->
        </el-form-item>
        <el-form-item :label="item.name" :prop="item.code" v-for="item in materialFormList" :key="item.id" 
        :rules="[{ required: item.required, message: $t('messages.current_required'), trigger: 'blur' }]">
          <component style="width: 214px;" :is="item.component" :propValues="item.propValues" :saveTemp="formData"> </component>
        </el-form-item>
      </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import { getSelecteDatas, getSelectList} from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
  data() {
    return {
      formData:{},
      materialTypeMap:[],
      materialFormList:[],
      dialogVisible:false,
      rules:{
        materialNo: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        materialName: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        materialType: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        materialVersion: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        unit: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        type: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
    }
  },
  methods: {
    // 初始化
    init(row = {},classifyId,tree,classifyCode){
      const cId = classifyId ? classifyId : row.classifyId
      const classifyIdList = []
      const list = this.findParentIds(tree,cId,classifyIdList)
      getSelecteDatas('materialType',this.materialTypeMap)
      currencyApi.currencyGet(`core/base/propertyModel/property-models`,{'relId':list.length > 0 ? list.join(',') : cId,'pageType':1,'enable':1}).then(async res => {
        const keyList = res.data.map(item => item.dictionaryItemKey).filter(Boolean)
        const dictionaryMap = {}
        if(keyList.length > 0)await getSelectList(keyList,dictionaryMap)
        this.materialFormList = []
        res.data.forEach(element => {
          let selectOptions = []
          if(element.extra && element.extra?.sourceType === 'dictionary' && !element.dictionaryItemKey){
            selectOptions = dictionaryMap[element.dictionaryItemKey] || []
          }else if(element.extra && element.extra.sourceType === 'manual'){
            selectOptions = element.extra.selectOptions || []
          }else{
            selectOptions = []
          }
          const value = row.id ? row.extra?.property?.[element.code] : element.defaultValue || undefined
          this.formData[element.code] = value
          element.propValues = {
            field:element.code,
            selectOptions,
            min:element.min,
            max:element.max,
            value:value
          }
          element.component = element.extra?.component || 'BaseInput'
          if(element.valueType === 'boolean'){
            element.component = 'BaseSelect'
            element.propValues.selectOptions = [{label:this.$t('messages.sys_$confirm_confirm'),value:'true'},{label:this.$t('messages.sys_$confirm_cancel'),value:'false'}]
          }
          element.required = element.required === 1
          this.materialFormList.push(element)
        });
      })
      this.formData = JSON.parse(JSON.stringify(row))
      this.formData.classifyId = cId
      this.formData.type = classifyCode || row.type
      if(!this.formData.extra || !this.formData.extra.property){
        this.formData.extra = {property:{}}
      }
      this.dialogVisible = true
    },
    //获取当前节点及其所有父节点ID
    findParentIds(tree, targetId, currentPath = []) {
      for (const node of tree) {
        const newPath = [...currentPath, node.id] // 记录当前路径
        if (node.id === targetId) {
          return newPath
        }
        if (node.children?.length) {
          const result = this.findParentIds(node.children, targetId, newPath)
          if (result) return result
        }
      }
      return [] // 未找到返回null
    },
    // 保存
    confirm(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          this.materialFormList.forEach(element => {
            this.formData.extra.property[element.code] = this.formData[element.code]
          });
          currencyApi.currencyPost(`MaterialController/${this.formData.id ? 'update' :'save'}?pageKey=df720eaf`,{...this.formData,pageKey:'df720eaf'}).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    }
  },
}
</script>

<style scoped lang="less"></style>
