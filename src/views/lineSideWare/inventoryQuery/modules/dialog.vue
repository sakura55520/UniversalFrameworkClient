<template>
  <div>
    <el-dialog
      :title="formData.id ? $t('messages.edit') : $t('messages.add')"
      :modelValue="dialogVisible"
      class="admin_table"
      width="600px"
      :before-close="closeDialog">
      <el-form ref="formDataRef" :model="formData" :rules="changeFormRules" style="width:100%" label-width="120px">
        <el-form-item :label="$t('messages.factoryArea')" prop="factory">
          <!-- <el-select v-model="formData.materialTypeId">
            <el-option v-for="item in materialTypeMap" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select> -->
          <el-input v-trim v-model="formData.factory" disabled/>
        </el-form-item>
        <el-form-item :label="$t('messages.warehouse')" prop="warehouse">
          <el-input v-trim v-model="formData.warehouse"/>
        </el-form-item>
        <el-form-item :label="$t('messages.storageArea')" prop="area">
          <el-input v-trim v-model="formData.area" maxlength="50"/>
        </el-form-item>
        <el-form-item :label="$t('messages.storageLocation')" prop="name">
          <el-input v-trim v-model="formData.name" maxlength="50"/>
        </el-form-item>

      </el-form>
      <template #footer class="dialog-footer">
        <el-button @click="closeDialog">{{$t('messages.current_close')}}</el-button>
        <el-button type="primary" @click="confirmReceive">{{$t('messages.current_confirm')}}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import * as Api from '@/api/lineSideWare/warehouseStructure'
import * as unit from '@/api/factory/unit.js'

export default {
  props: {
    dialogVisible: {
      type: Boolean,
      required: true
    },
    formData:{
      type:Object,
      require:true
    }
  },
  data() {
    return {
      unitMap:[],
      changeFormRules: {
        materialTypeId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        code: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        // name: [{ required: true, message: '请填写物料名称', trigger: 'blur' }],
        xh: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        th: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }],
        unitId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'change' }]
      }
    }
  },
  watch: {
    // 弹框弹出获取基础数据
    dialogVisible(val, oldVal) {
      if (val) {
        this.getUnitList()
        this.$nextTick().then(()=>{
            this.$refs.formDataRef.clearValidate()
        })
      }
    }
  },
  methods: {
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
    //新增
    confirmReceive(){
        this.$refs['formDataRef'].validate((valid) => {
          if (valid) {
            let apiName = this.formData.id ? 'update' : 'create'
            Api[apiName](this.formData).then(res => {
                this.$message.success(this.$t('messages.sys_$message_success_save'))
                this.closeDialog()
            })
          }
        });
    },
    closeDialog() {
      this.$emit('changeDialog')
    }
  }
}
</script>
