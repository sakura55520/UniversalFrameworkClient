<template>
    <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? $t('messages.edit') : $t('messages.common_add')}`" width="700px" destroy-on-close>
        <el-form :model="saveForm" ref="saveForm" inline :rules="rules" label-width="110px">
            <el-form-item label='name' prop="name">
                <el-input style="width:184px" v-model="saveForm.name"/>
            </el-form-item>
            <el-form-item :label="$t('messages.ProductInfo_i18')" prop="productId">
                <el-select v-model="saveForm.productId" @change="saveForm.startProcess = '',saveForm.endProcess=''" filterable multiple style="width:184px">
                    <el-option v-for="item in processList" :key="item.id" :label="`${item.productCode}`" :value="item.id"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.StartingStation_i18')" prop="startProcess">
              <!-- <el-input v-if='saveForm.id' style="width:184px" v-model="saveForm.startProcessName"></el-input> -->
                <el-select v-model="saveForm.startProcess" @change="getCode(saveForm.startProcess,'startProcessName')" style="width:184px" filterable>
                    <el-option v-for="item in filterStationList" :key="item.id" :label="item.name" :value="item.code"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.StartTransitType_i18')" prop="track">
                <el-select v-model="saveForm.track" style="width:184px">
                    <el-option v-for="item in trackMap" :key="item.id" :label="item.name" :value="Number(item.value)"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.EndSite_i18')" prop="endProcess">
              <!-- <el-input v-if='saveForm.id' style="width:184px" v-model="saveForm.endProcessName"></el-input> -->
                <el-select v-model="saveForm.endProcess" style="width:184px" @change="getCode(saveForm.endProcess,'endProcessName')" filterable>
                    <el-option v-for="item in filterStationList" :disabled="saveForm.startProcess > item.code" :key="item.id" :label="item.name" :value="item.code"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.EndTransitType_i18')" prop="endTrack">
                <el-select v-model="saveForm.endTrack" style="width:184px">
                    <el-option v-for="item in trackMap" :key="item.id" :label="item.name" :value="Number(item.value)"/>
                </el-select>
            </el-form-item>
            <el-form-item :label="$t('messages.crystalReport_growthRecord_pullOutTime')" prop="time">
                <el-time-picker style="width:184px"
                    v-model="saveForm.time" value-format="HH:mm:ss">
                </el-time-picker>
            </el-form-item>
            <el-form-item :label="$t('messages.TimeConsumingType_i18')" prop="timeType">
                <el-select v-model="saveForm.timeType" style="width:184px">
                    <el-option v-for="item in timeTypeMap" :key="item.id" :label="item.name" :value="Number(item.value)"/>
                </el-select>
            </el-form-item>
        </el-form>
        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
                <el-button type="primary" @click="saveConfirm">
                {{ $t('messages.common_confirm') }}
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
        processList:[],
        stationList:[],
        timeTypeMap:[],
        qTimeDefaultConfigMap:[],
        rules:{
            productId: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            startProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            endProcess: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            time: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
            name: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        }
    }
  },
  computed:{
    filterStationList(){
      if(this.saveForm.productId?.length > 0){
        const ids = this.saveForm.productId.join(',')
        if(ids.includes(-1)){
          return this.stationList
        }else{
          const pList = this.processList.filter(item  => ids.includes(item.id))
          let list = []
          pList.forEach(p => {
              list = list.concat((p.mainRoute.processList || p.mainRoute.processes))
          })
          const seen = new Map();
          return list.filter(item => {
              if (!seen.has(item.code)) {
              seen.set(item.code, true);
              return true;
              }
              return false;
          });
        }
      }
      return []
    }
  },
  methods:{
      init(value){
          if(!value){
              this.saveForm = {productId:[]}
          }else{
              this.saveForm = value
              this.saveForm.productId = (value?.productId || '').split(",").filter(Boolean).map(id => Number(id))
          }
          this.dialogVisible = true
      },
      getStation(){
          currencyApi.currencyGet('/routerx/v2/process/list').then(res => {
              this.stationList = res.data
          })
      },
      getCode(val,name){
        if(name === 'startProcessName')this.saveForm.endProcess = ''
        const data = this.filterStationList.find(item => item.code === val)
        if(data)this.saveForm[name] = data.name || data.processName
      },
      getProcessList(){
        currencyApi.currencyPost(`/ProductModelController/selectLatest?page=1&rows=1000`,
          {productStatus:2}
        ).then(res => {
          res.data.forEach(item => {
            item.oldProductCode = item.productCode
            item.productCode = `${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`
          })
          const list = [{id:-1,name:this.$t('messages.Whole_i18'),oldProductCode:-1,productName:-1,productCode:this.qTimeDefaultConfigMap[0]?.name || '-1'},...res.data]
          this.processList = list
        })
      },
      saveConfirm(){
        this.$refs.saveForm.validate((valid) => {
          if (valid) {
            const fList = this.processList.filter(item => this.saveForm.productId.includes(item.id))
            const codes = fList.map(item => item.oldProductCode).join(',')
            const names = fList.map(item => item.productName).join(',')
            const params = {
              ...this.saveForm,
              productId: this.saveForm.productId.join(','),
              productCode: codes,
              productName: names
            }
            currencyApi.currencyPost(`/QTimeController/${this.saveForm.id ? 'update' : 'save'}`,params).then(res => {
              this.dialogVisible = false
              this.$emit('getList')
            })
          }
        });
      }
  },
  mounted(){ 
    getSelecteDatas('track',this.trackMap)
    getSelecteDatas('time_type',this.timeTypeMap)
    getSelecteDatas('QTimeDefaultConfig',this.qTimeDefaultConfigMap)
    this.getStation()
    this.getProcessList()
  }
}
</script>