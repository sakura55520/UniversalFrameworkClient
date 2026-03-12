<template>
    <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? $t('messages.edit') : $t('messages.common_add')}`" width="700px" destroy-on-close>
        <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="130px">
            <el-form-item :label="$t('messages.CassetteSet_i18')" prop="bindCarrierGroup">
                <el-select v-model="saveForm.bindCarrierGroup" @change="changeBindCarrierGroup" filterable style="width:184px" :disabled="saveForm.id">
                    <el-option v-for="item in carrierGroupList" :key="item.id" :label="item.carrierGroupName" :value="item.id"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.VehicleModel_i18')" prop="carrierTypeCode">
                <el-select v-model="saveForm.carrierTypeCode" @change="getTypeName" style="width:184px" :disabled="saveForm.id">
                    <el-option v-for="item in carrierModelList" :key="item.id" :label="item.carrierTypeName" :value="item.carrierTypeCode"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.SpecialCodingRule_i18')" v-if="!saveForm.id">
                <el-input v-model="saveForm.clearTime" @change="changeCode('')" style="width:184px"/>
            </el-form-item>
            <el-form-item :label="$t('messages.CradleID_i18')">
                <div style="width: 184px;">{{carrierId}}</div>
            </el-form-item>
            <el-form-item :label="$t('messages.VehicleNo_i18')" :prop="!saveForm.id ? 'code1' : ''">
                <div style="display:flex" v-if="!saveForm.id">
                    <el-input v-model="saveForm.code" disabled style="width:120px"/> - 
                    <el-input v-model="saveForm.code1" type='number' :controls="false" :disabled="saveForm.id" style="width:90px"/>
                </div>
                <el-input v-else v-model="saveForm.code" disabled style="width:184px"/>
            </el-form-item>
            <el-form-item :label="$t('messages.VehicleState_i18')" prop="status">
                <el-select v-model="saveForm.status" @change="getMaintenanceCountdown" style="width:150px">
                    <el-option v-for="item in carrierStatusMap" :key="item.id" :label="item.name" :value="Number(item.value)"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.TimeNextMaintenance_i18')" label-width="140px" prop="maintenanceCountdown">
                <el-input-number v-model="saveForm.maintenanceCountdown" style="width:174px"/>
            </el-form-item>
            <el-form-item :label="$t('messages.DistanceMaintenanceUnit_i18')">
                <div style="width: 184px;">{{getUsageUnit(saveForm.maintenanceCountdownUnit)}}</div>
            </el-form-item>
            <el-form-item :label="$t('messages.residualLife_i18')" prop="remainingUsefulLife">
                <el-input-number v-model="saveForm.remainingUsefulLife" :disabled="saveForm.id" style="width:184px"/>
            </el-form-item>
            <el-form-item :label="`${$t('messages.residualLife_i18')}${$t('messages.unit')}`">
                <div style="width: 184px;">{{getUsageUnit(saveForm.usageUnit)}}</div>
            </el-form-item>
            <el-form-item :label="$t('messages.NumberCarriers_i18')" prop="num">
                <el-input-number v-model="saveForm.num" :disabled="saveForm.id" style="width:184px" :min="1"/>
            </el-form-item>
            <el-form-item :label="$t('messages.VehicleCapacity_i18')">
                <div style="width: 184px;">{{saveForm.capacity}}</div>
            </el-form-item>
            <el-form-item :label="$t('messages.UnitCapacity_i18')" prop="capacityUnit">
                <div style="width: 184px;">{{saveForm.capacityUnit}}</div>
            </el-form-item>
            <el-form-item :label="$t('messages.BoxPosition_i18')" prop="location">
                <el-input v-model="saveForm.location" style="width: 184px;"></el-input>
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">{{ $t('messages.sys_button_Cancle') }}</el-button>
                <el-button type="primary" @click="saveConfirm">
                {{$t('messages.sys_button_Confirm')}}
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script>
import { getSelecteDatas } from '@/utils/select'
import * as currencyApi from '@/api/currencyApi'
export default {
    data(){
        return{
            saveForm:{},
            trackMap:[],
            dialogVisible:false,
            carrierGroupCodeMap:[],
            usageUnitMap:[],
            code1:'',
            carrierId:'',
            carrierGroupList:[],
            carrierStatusMap:[],
            carrierModelList:[],
            rules:{
                bindCarrierGroup: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                code1: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                carrierTypeCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                status: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                num: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                maintenanceCountdown: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
                clearTime: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            }
        }
    },
    methods:{
        init(value){
            if(!value){
                this.saveForm = {status:2}
            }else{
                this.saveForm = JSON.parse(JSON.stringify(value))
                this.getModel(this.saveForm.bindCarrierGroup)
                this.saveForm.maintenanceCountdown = value.maintenanceCountdown
                this.getCode(true)
            }
            this.saveForm.code1 = ''
            this.dialogVisible = true
        },
        getMaintenanceCountdown(status){
            if(status == 2 && this.saveForm.bindCarrierGroup && this.saveForm.id){
                const data = this.carrierGroupList.find(item => item.id === this.saveForm.bindCarrierGroup)
                if(data){
                    this.saveForm.maintenanceCountdown = data.pmPeriod
                }
            }
        },
        getUsageUnit(val){
          const data = this.usageUnitMap.find(item => item.value == val)
          return data ? data.name : ''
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
                this.saveForm.usageUnit = data.lifeUnit
                this.saveForm.capacityUnit = data.capacityUnit
                this.getCode()
            }
        },
        getModel(id){
            if(!id)return
            const data = this.carrierGroupList.find(item => item.id === id)
            if(data){
                this.saveForm.bindCarrierGroupName = data.carrierGroupName
                this.saveForm.maintenanceCountdown = data.pmPeriod
                this.saveForm.maintenanceCountdownUnit = data.pmPeriodUnit
            }
            currencyApi.currencyGet(`/CarrierGroupController/${id}`).then(res => {
                this.carrierModelList = res.data.carrierModellingBOList || []
                const data = this.carrierModelList.find(item => item.carrierTypeCode === this.saveForm.carrierTypeCode)
                if(data){
                    this.saveForm.usageUnit = data.lifeUnit
                }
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
        changeCode(bol=false){
            if(!bol)this.saveForm.code = (this.saveForm.dictCode || '') + (this.saveForm.clearTime || '')
            currencyApi.currencyGet('/CarrierController/findCarrierCodeByCode',{code:this.saveForm.code}).then(res => {
                this.carrierId = res.data || ''
            })
        },
        getCode(bol=false){
            if(this.saveForm.carrierSize && this.saveForm.bindCarrierGroup){
                const data = this.carrierGroupList.find(item => item.id === this.saveForm.bindCarrierGroup)
                const carrierData = this.carrierGroupCodeMap.find(item => item.key === data.carrierGroupName && item.value == this.saveForm.carrierSize)
                if(carrierData){
                    this.saveForm.dictCode = carrierData.valueName
                    this.changeCode(bol)
                }
            }
        },
        getCarrier(){
            currencyApi.currencyPost('GeneralController/selectList?pageKey=10649bc0',{pageKey:'10649bc0'}).then(res => {
                this.carrierGroupList = res.data
            })
        },
        saveConfirm(){
            this.$refs.saveForm.validate((valid) => {
                if (valid) {
                    const data = JSON.parse(JSON.stringify(this.saveForm))
                    if(!data.dictCode)return this.$message.warning(this.$t('messages.CarrierSaveRule_i18'))
                    if((data.code1 + '').length !== 4 && !this.saveForm.id)return this.$message.warning(this.$t('messages.CodeMustFourDigits_i18'))
                    data.code += data.code1
                    currencyApi.currencyPost(`CarrierController/${this.saveForm.id ? 'update' : 'save'}CarrierInfo`,data).then(res => {
                        this.dialogVisible = false
                        this.$message.success(this.$t('messages.sys_$message_success_save'))
                        this.$emit('getList')
                    })
                }
            });
            
        }
    },
    mounted(){ 
        getSelecteDatas('carrierGroupCode',this.carrierGroupCodeMap)
        getSelecteDatas('carrierStatus',this.carrierStatusMap)
        getSelecteDatas('usage_unit',this.usageUnitMap)
        this.getCarrier()
    }
}
</script>
<style scoped>
.row-form{
    display:flex;
}
</style>