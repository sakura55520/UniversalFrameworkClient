<template>
    <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? '修改' :'新增'}`" width="680px" destroy-on-close>
        <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="100px">
            <el-form-item label='片盒组' prop="bindCarrierGroup">
                <el-select v-model="saveForm.bindCarrierGroup" @change="changeBindCarrierGroup" filterable style="width:184px" :disabled="saveForm.id">
                    <el-option v-for="item in carrierGroupList" :key="item.id" :label="item.carrierGroupName" :value="item.id"/>
                </el-select>
            </el-form-item>
            <el-form-item label='载具模型' prop="carrierTypeCode">
                <el-select v-model="saveForm.carrierTypeCode" @change="getTypeName" style="width:184px" :disabled="saveForm.id">
                    <el-option v-for="item in carrierModelList" :key="item.id" :label="item.carrierTypeName" :value="item.carrierTypeCode"/>
                </el-select>
            </el-form-item>
            <el-form-item label="特殊编码规则" v-if="!saveForm.id">
                <el-input v-model="saveForm.clearTime" @change="changeCode" style="width:184px"/>
            </el-form-item>
            <el-form-item label='载具编号' :prop="!saveForm.id ? 'code1' : ''">
                <div style="display:flex" v-if="!saveForm.id">
                    <el-input v-model="saveForm.code" disabled style="width:130px"/> - 
                    <el-input v-model="saveForm.code1" type='number' :controls="false" :disabled="saveForm.id" style="width:90px"/>
                </div>
                <el-input v-else v-model="saveForm.code" disabled style="width:184px"/>
            </el-form-item>
            <el-form-item label='片篮ID'>
                {{carrierId}}
            </el-form-item>
            <el-form-item label='载具状态' prop="status">
                <el-select v-model="saveForm.status" @change="getMaintenanceCountdown" style="width:184px">
                    <el-option v-for="item in carrierStatusMap" :key="item.id" :label="item.name" :value="Number(item.value)"/>
                </el-select>
            </el-form-item>
            <el-form-item label='距离下次保养时间' label-width="140px" prop="maintenanceCountdown">
                <el-input-number v-model="saveForm.maintenanceCountdown" style="width:134px"/>
            </el-form-item>
            <el-form-item label='剩余寿命'>
                <el-input-number v-model="saveForm.remainingUsefulLife" :disabled="saveForm.id" style="width:184px"/>
            </el-form-item>
            <el-form-item label='载具数量' prop="num">
                <el-input-number v-model="saveForm.num" :disabled="saveForm.id" style="width:184px" :min="1"/>
            </el-form-item>
            <el-form-item label='载具容量'>
                {{saveForm.capacity}}
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="saveConfirm">
                确定
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script>
    export default {
        data(){
            return{
                saveForm:{},
                trackMap:[],
                dialogVisible:false,
                carrierGroupCodeMap:[],
                code1:'',
                carrierId:'',
                carrierGroupList:[],
                carrierStatusMap:[],
                carrierModelList:[],
                rules:{
                    bindCarrierGroup: [{ required: true, message: '必填项', trigger: 'blur' }],
                    code1: [{ required: true, message: '必填项', trigger: 'blur' }],
                    carrierTypeCode: [{ required: true, message: '必填项', trigger: 'blur' }],
                    status: [{ required: true, message: '必填项', trigger: 'blur' }],
                    num: [{ required: true, message: '必填项', trigger: 'blur' }],
                    maintenanceCountdown: [{ required: true, message: '必填项', trigger: 'blur' }],
                    clearTime: [{ required: true, message: '必填项', trigger: 'blur' }],
                }
            }
        },
        methods:{
            valueGet(key){
                return this.saveForm
            },
            valueSet(value){
                if(!value){
                    this.saveForm = {status:2}
                }else{
                    this.saveForm = value
                    this.getModel(this.saveForm.bindCarrierGroup)
                    if(this.saveForm.status == 1 && this.saveForm.id){
                        this.saveForm.maintenanceCountdown = value.maintenanceCountdown
                    }
                }
                this.saveForm.code1 = ''
                this.dialogVisible = true
            },
            getMaintenanceCountdown(){
                if(this.saveForm.status == 1 && this.saveForm.bindCarrierGroup){
                    const data = this.carrierGroupList.find(item => item.id === this.saveForm.bindCarrierGroup)
                    if(data){
                        this.saveForm.maintenanceCountdown = data.pmPeriod
                    }
                }
            },
            getTypeName(code){
                const data = this.carrierModelList.find(item => item.carrierTypeCode === code)
                if(data){
                    this.saveForm.carrierTypeName = data.carrierTypeName
                    this.saveForm.totalUse = data.totalUse
                    this.saveForm.typeCode = data.id
                    this.saveForm.remainingUsefulLife = data.totalUse
                    this.saveForm.carrierSize = data.carrierSize
                    this.saveForm.capacity = data.capacity
                    this.getCode()
                }
            },
            getModel(id){
                if(!id)return
                const data = this.carrierGroupList.find(item => item.id === id)
                if(data){
                    this.saveForm.bindCarrierGroupName = data.carrierGroupName
                    this.saveForm.maintenanceCountdown = data.pmPeriod
                }
                this.currencyApi.currencyGet(`/CarrierGroupController/${id}`).then(res => {
                    this.carrierModelList = res.data.carrierModellingBOList || []
                })
            },

            changeBindCarrierGroup(id){
                this.saveForm.dictCode = ''
                this.saveForm.code1 = ''
                this.saveForm.carrierTypeCode = ''
                this.saveForm.carrierTypeName = ''
                this.carrierId = ''
                this.getModel(id)
            },
            changeCode(){
                this.saveForm.code = (this.saveForm.dictCode || '') + (this.saveForm.clearTime || '')
                this.currencyApi.currencyGet('/CarrierController/findCarrierCodeByCode',{code:this.saveForm.code}).then(res => {
                    this.carrierId = res.data || ''
                })
            },
            getCode(){
                if(this.saveForm.carrierSize && this.saveForm.bindCarrierGroup){
                    const data = this.carrierGroupList.find(item => item.id === this.saveForm.bindCarrierGroup)
                    const carrierData = this.carrierGroupCodeMap.find(item => item.key === data.carrierGroupName && item.value == this.saveForm.carrierSize)
                    if(carrierData){
                        this.saveForm.dictCode = carrierData.valueName
                        this.changeCode()
                    }
                }
            },
            getCarrier(){
                this.currencyApi.currencyPost('GeneralController/selectList?pageKey=10649bc0',{pageKey:'10649bc0'}).then(res => {
                    this.carrierGroupList = res.data
                })
            },
            saveConfirm(){
                this.$refs.saveForm.validate((valid) => {
                    if (valid) {
                        const data = JSON.parse(JSON.stringify(this.saveForm))
                        if(!data.dictCode)return this.$message.warning('未配置片盒组对应编码前缀')
                        if((data.code1 + '').length !== 4)return this.$message.warning('编码必须为四位')
                        data.code += data.code1
                        this.currencyApi.currencyPost(`CarrierController/${this.saveForm.id ? 'update' : 'save'}CarrierInfo`,data).then(res => {
                            this.dialogVisible = false
                            this.$message.success(this.$t('messages.sys_$message_success_save'))
                            this.getList()
                        })
                    }
                });
                
            }
        },
        mounted(){ 
            this.getSelecteDatas('carrierGroupCode',this.carrierGroupCodeMap)
            this.getSelecteDatas('carrierStatus',this.carrierStatusMap)
            this.getCarrier()
        }
    }
</script>
<style scoped>
.row-form{
    display:flex;
}
</style>