<template>
  <div>
    <el-dialog
      :title="formData.id ? $t('messages.edit') : $t('messages.current_create')"
      v-model="dialogVisible"
      class="admin_table"
      width="600px"
      :before-close="closeDialog">
      <el-form ref="formDataRef" :model="formData" :rules="changeFormRules" style="width:100%" label-width="auto">
        <el-form-item :label="$t('messages.factory')" prop="factoryName">
          <!-- <el-select v-model="formData.materialTypeId">
            <el-option v-for="item in materialTypeMap" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select> -->
          <el-input v-trim v-model="formData.factoryName" disabled/>
        </el-form-item>
        <el-form-item :label="$t('messages.warehouse')" prop="warehouseName" >
          <el-input v-trim v-model="formData.warehouseName"  disabled/>
        </el-form-item>
        <el-form-item :label="$t('messages.storageArea')" prop="areaName">
          <el-input v-trim v-model="formData.areaName" maxlength="50"  disabled/>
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
    visible: {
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
        materialTypeId: [{ required: true, message: '请选择所属类型', trigger: 'change' }],
        code: [{ required: true, message: '请填写物料料号', trigger: 'blur' }],
        // name: [{ required: true, message: '请填写物料名称', trigger: 'blur' }],
        xh: [{ required: true, message: '请填写型号', trigger: 'blur' }],
        th: [{ required: true, message: '请填写图号', trigger: 'change' }],
        unitId: [{ required: true, message: '请填写单位', trigger: 'change' }]
      }
    }
  },
  watch: {
    // 弹框弹出获取基础数据
    dialogVisible(val, oldVal) {
      if (val) {
        // this.getUnitList()
        this.$nextTick().then(()=>{
            // this.$refs.formDataRef.clearValidate()
        })
      }
    }
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(visible) {
        this.$emit("update:visible", visible);
      },
    },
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
                this.$message.success('新增成功')
                this.closeDialog()
            })
          }
        });
    },
    closeDialog() {
      this.dialogVisible = false
      // this.$emit('changeDialog')
    }
  }
}
</script>
