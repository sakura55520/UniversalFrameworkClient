<template>
  <el-dialog
    :top="'5vh'"
    :title="title"
    v-model="visibleDialog"
    append-to-body
    modal-append-to-body
    fullscreen>
    <div class="measurement-input">
      <el-form ref="formRef" :model="saveFromData" label-width="70px" :inline="true">
        <template v-if="type === 1">
          <el-form-item :label="$t('messages.print_batchNo')">
            <el-input disabled v-model="this.lotInfo.routerxLot$currentLotCode" size="large" clearable/>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item :label="$t('messages.SiteCode_i18')">
            <el-input disabled v-model="this.lotInfo.routerxProcessConfig$code" size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.productNo')">
            <el-input disabled v-model="this.lotInfo.productCode" size="large" clearable placeholder="产品料号"/>
          </el-form-item>
          <el-form-item :label="$t('messages.current_productName')">
            <el-input disabled v-model="this.lotInfo.productName" size="large" style="width: 350px" clearable placeholder="产品名称"/>
          </el-form-item>
        </template>
        <el-form-item :label="$t('messages.NoteTime_i18')" v-if="type != 1">
          <el-date-picker
            v-model="dateTime"
            type="datetimerange"
            format="YYYY-MM-DD HH:mm:ss" 
            value-format="YYYY-MM-DD HH:mm:ss"
            clearable
            @change="init"
            @clear="init"
          >
          </el-date-picker>
        </el-form-item>
        <fieldset class="batch-border">
          <legend >{{$t('messages.RemarksList_i18')}}   |  {{ tableList.length }}{{$t('messages.Ttem_i18')}}</legend>
          <el-table 
            :data="tableList"
            auto-fit-column
            border
            style="width: 100%;">
            <el-table-column :label="$t('messages.AnnotatedTime_i18')" prop="gmtCreate" v-if="type != 1" min-width="140"/>
            <el-table-column :label="$t('messages.User_i18')" prop="createUser" v-if="type != 1" min-width="100"/>
            <el-table-column :label="$t('messages.AnnotationStie_i18')" prop="processName" min-width="100"/>
            <el-table-column :label="$t('messages.AnnotationTheme_i18')" prop="theme" min-width="140">
              <template #default="{row}">
                <el-input v-if="!row.id" v-model="row.theme"></el-input>
                <span v-else>{{ row.theme }}</span>
              </template>
            </el-table-column>
            <el-table-column :label="$t('messages.AnnotationContent_i18')" prop="value" min-width="100">
              <template #default="{row}">
                <el-input v-if="!row.id" v-model="row.value"></el-input>
                <span v-else>{{ row.value }}</span>
              </template>
            </el-table-column>
          </el-table>

          <el-button type="primary" v-if="type != 1" @click="addRow()">{{$t('messages.common_add')}}</el-button>
        </fieldset>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visibleDialog = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="configRule()" v-if="type != 1">
          {{$t('messages.common_confirm')}}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import {parseTime} from '@/utils'
export default {
  name: "BatchRemark",
  props:{
    visible: {
      type: Boolean
    },
    type:{
      type:String
    },
    title:{
      type:String
    },
    lotInfo:{
      type:Object,
      default:()=>{return {}}
    }
  },
  data() {
    return {
      saveFromData:{},
      dateTime:[],
      tableList:[]
    };
  },
  computed: {
    visibleDialog: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    }
  },
  mounted(){
    this.init()
  },
  methods: {
    init(){
      if(this.type === 2){
        const params = {
          ['gmtCreate.GE']:this.dateTime ? this.dateTime[0] : undefined,
          ['gmtCreate.LE']:this.dateTime ? this.dateTime[1] : undefined,
        }
        if(this.type == 1){
          params['productId.EQ'] = this.lotInfo.routerxLot$productId
          params['processCode.EQ'] = this.lotInfo.routerxProcessConfig$code
        }else{
          params['lotId.EQ'] = this.lotInfo.routerxLot$currentLotCode
        }
        currencyApi.currencyPost('GeneralController/selectList?pageKey=80c6d06f',params).then(res=>{
          this.tableList = res.data
        })
      }else{
        const params = {
          productModelId:this.lotInfo.routerxLot$productId,
          processId:this.lotInfo.routerxProcessConfig$id,
          lotId:this.lotInfo.routerxLot$currentLotCode,
          routeId:this.lotInfo.routerxRouterConfig$id,
        }
        //站点备注查询
        currencyApi.currencyGet('BizStationController/getRemark',params).then(res=>{
          this.tableList = res.data
        })
      }
    },
    addRow(){
      this.tableList.push({
        gmtCreate:parseTime(new Date()),
        createUser:sessionStorage.getItem('realName'),
        theme:'',
        value:'',
        processName:this.lotInfo.currentProcess?.name,
        processId:this.lotInfo.currentProcess?.id,
        processCode:this.lotInfo.currentProcess?.code,
      })
    },
    configRule(){
      const notList = this.tableList.filter(item => !item.theme || !item.value)
      const saveList = this.tableList.filter(item => item.theme && item.value)
      if(saveList.length === 0)return this.$message.warning(this.$t('messages.batchRemarkText_i18'))
      if(notList.length>0){
        this.$confirm(this.$t('messages.batchRemarkText1_i18'), this.$t('messages.tip'), {
          confirmButtonText: this.$t('messages.current_confirm'),
          cancelButtonText: this.$t('messages.current_close'),
          type: 'warning'
        }).then(() => {

          this.configForm()
        })
      }else{
        this.configForm()
      }
    },
    configForm(){
      const list = this.tableList.filter(item => !item.id)
      if(list.length === 0)return this.$message.warning(this.$t('messages.batchRemarkText_i18'))
      list.forEach(element => {
        element.pageKey = '80c6d06f'
        element.lotId = this.lotInfo.routerxLot$currentLotCode
        element.type=this.type
        element.processCode=this.lotInfo.routerxProcessConfig$code
        element.productId=this.lotInfo.routerxLot$productId
      });
      currencyApi.currencyPost('GeneralController/batchSave?pageKey=80c6d06f',list).then(res=>{
        this.$message.success(this.$t('messages.sys_$message_success_save'))
        this.visibleDialog = false
        this.$emit('fetchData')
      })
    }
  },
};
</script>

<style lang="scss" scoped>
.measurement-input {
  .batch-border {
    width: 100%;
    border: 1px solid #333;       /* 粗边框 */
    border-radius: 8px;           /* 圆角 */
    position: relative;
  }

  legend {
    font-weight: bold;
    padding: 0 10px;
    font-size: 20px;
    color: #444;
  }
}
</style>