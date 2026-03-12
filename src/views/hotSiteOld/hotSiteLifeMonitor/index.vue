<template>
  <div>
    <div class="search-header-style">
      <el-form :inline="true" :model="formData">
        <el-form-item :label="$t('messages.fillTask_equipmentNo')">
          <el-select
            v-model="formData['equipmentCode']"
            clearable
            filterable
            remote
            reserve-keyword
            :placeholder="$t('messages.lifeMonitor_pleaseInputKeyWord')"
            :remote-method="remoteMethod"
            :loading="loading">
            <el-option
              v-for="item in equipmentMap"
              :key="item.id"
              :label="item.code"
              :value="item.code">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.lifeMonitor_materialCode')">
          <el-input v-model="formData['materialCode']" clearable/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitSearch">{{$t('messages.common_search')}}</el-button>
          <upload-excel :action="importUrl" :callback="submitSearch" style="margin-left: 10px;">{{$t('messages.commom_upload')}}</upload-excel>
          <el-link target="_blank" :href="downloadUrl" :underline="false" style="margin-left:15px">
            <el-button type="primary" style="margin-bottom: 8px"> 
              <el-icon>
                <Download></Download>
              </el-icon>
              {{$t('messages.commom_downloadTemplate')}}</el-button>
          </el-link>
        </el-form-item>
      </el-form>
    </div>
    <div class="operationContain">
      <div class="btnContain">
        <el-button @click="showDialog('add')" icon="el-icon-plus" type="primary">{{$t('messages.lifeMonitor_addBatch')}}</el-button>
        <el-button @click="showDialog('switch')">{{$t('messages.lifeMonitor_switch')}}</el-button>
        <el-button @click="showDialog('remove')">{{$t('messages.lifeMonitor_remove')}}</el-button>
      </div>
    </div>
    <div>
      <!-- 列表显示 -->
      <TableComponent
        v-if="model === 'list'"
        :tableData="tableData"
        :getList="getList"
        :submitSearch="submitSearch"
        :materialStatusMap="filterMaterialStatusMap"
      />
      <!-- 卡片显示 -->
      <CardList
        v-else
        class="cardContain"
        :cardListData="cardListData"
        :submitSearch="submitSearch"
        :materialStatusMap="filterMaterialStatusMap"
      />
    </div>
    <!-- 新增绑定关系 -->
    <AddBatchRelation
      v-model:replaceDialogVisible="addBatchRelationVisible"
      :submitSearch="submitSearch"
      :deviceTypeNames="deviceTypeNames"
      :materialStatusMap="filterMaterialStatusMap"
    />
    <!-- 移除 -->
    <RemoveItemDialog
      v-model:replaceDialogVisible="removeVisible"
      :submitSearch="submitSearch"
      :deviceTypeNames="deviceTypeNames"
      :materialStatusMap="filterMaterialStatusMap"
    />
    <!-- 对调 -->
    <SwitchingItemDialog
      v-model:replaceDialogVisible="switchVisible"
      :submitSearch="submitSearch"
      :deviceTypeNames="deviceTypeNames"
      :materialStatusMap="materialStatusMap"
    />
  </div>
</template>

<script>
import TableComponent from './modules/TableComponent.vue'
import Pagination from '@/components/Pagination/indexPageSize.vue'
import * as Api from '@/api/hotSite/hotSiteLifeMonitor.js'
import * as deviceApi from '@/api/factory/deviceModel.js'
import CardList from './modules/CardList.vue'
import UploadExcel from '@/components/File/UploadExcel' //导入组件
import { getSelecteDatas } from '@/utils/select' //字典接口
import AddBatchRelation from './modules/AddBatchRelation.vue'
import ReplaceItemDialog from './modules/ReplaceItem.vue'
import RemoveItemDialog from './modules/RemoveItem.vue'
import SwitchingItemDialog from './modules/SwitchItem.vue'
import * as PositionApi from '@/api/dataConfig/accessoryPosition'
import ExportFile from '@/components/File/ExportFile'
export default {
  components: {
    UploadExcel,
    TableComponent,
    Pagination,
    CardList,
    ReplaceItemDialog,
    RemoveItemDialog,
    SwitchingItemDialog,
    AddBatchRelation,
    ExportFile
  },
  props: {
    deviceTypeNames: {
      type: String
    }
  },
  provide() {
    return {
      equipmentTypeMap:this.equipmentTypeMap
    }
  },
  computed: {
    filterMaterialStatusMap(){
      return this.materialStatusMap.filter(item => item.value !== '2')
    }
  },
  data() {
    return {
      importUrl: Api.importUrl,
      model: 'board', // 当前模式
      formData: {}, // 搜索栏数据
      tableData: [], // 表格数据
      pageData: { // 分页数据参数
        page: 1,
        size: 10,
        total: 0
      },
      warnStatusMap: [], // 预警状态字典
      addBatchRelationVisible: false, // 新增绑定关系弹窗
      removeVisible: false, // 移除绑定弹窗
      replaceDialogVisible: true, // 更换弹窗
      switchVisible: false, // 对调弹窗
      cardListData: [], // 卡片数据
      materialStatusMap: [], // 辅料状态
      equipmentTypeMap: [], // 设备类别
      downloadUrl: Api.downloadTemplateUrl,
      loading: false,
      equipmentMap: [], // 设备号Map
    }
  },
  mounted() {
    // this.getList()
    // this.thatRefs = this.$refs
    getSelecteDatas('warnStatus',this.warnStatusMap)
    getSelecteDatas('materialStatus', this.materialStatusMap) // 辅料的物料状态
    this.submitSearch()
    this.getDeviceType()
  },
  methods: {
    remoteMethod(query) {
      if (query !== '') {
        this.loading = true;
        const temp = {'table.code.LIKE': query};
        if (!!this.deviceTypeNames){
          temp["table.type.IN"] = this.deviceTypeNames
        }else{
          delete temp["table.type.IN"]
        }
        deviceApi.getDeviceAllWithDeviceType(temp).then(res => {
        // Api.getDeviceAll({'table.equipment_code.LIKE': query}).then(res => {
          if(res.code === 200) {
            this.equipmentMap = res.data
            this.loading = false;
          }
        })
      } else {
        this.equipmentMap = [];
      }
    },
    showDialog(val) {
      if(val === 'add') {
        this.addBatchRelationVisible = true
      } else if(val === 'remove') {
        this.removeVisible = true
      } else if(val === 'switch') {
        this.switchVisible = true
      }
    },
    // 获取设备类型
    getDeviceType(){
      PositionApi.getDeviceTypeAsync().then(res => {
        this.equipmentTypeMap = res.data
      })
    },
    // 查询
    submitSearch() {
      this.pageData.page = 1
      if(this.model === 'list') {
        this.getList()
      } else {
        this.getCardPage()
      }
    },
    // 获取列表形式数据
    getList() {
      const temp = {
        ...this.formData,
        // 'table.equipment_code.NE':"",
        'table.equipment_code.NE':"",
        page: this.pageData.page,
        rows:this.pageData.size,
      }
      if(this.formData['table.equipment_code.EQ']) {
        delete temp['table.equipment_code.NE']
      }
      console.log('temp', temp)
      // 直接按照物料查询
      // Api.listDevicePageAsync(temp).then(res => {
      Api.listMaterialByPage(temp).then(res => {
        if(res.code === 200) {
          // this.tableData = JSON.parse(JSON.stringify(res.records))
          this.tableData = JSON.parse(JSON.stringify(res.rows))
          // this.tableData = JSON.parse(JSON.stringify(res.data))
          this.pageData.total = res.total
        }
      })
    },
    // 获取卡片数据
    getCardPage() {
      const temp = {
        deviceTypeName: this.deviceTypeNames || undefined,
        ...this.formData
      }
      
      Api.listAllByCard(temp).then(res => {
        if(res.code === 200) {
          this.cardListData = res.data || []
        }
      })

      // const temp = {
      //   ...this.formData,
      //   page: this.pageData.page,
      //   rows:this.pageData.size,
      // }
      // if (!!this.deviceTypeNames){
      //   temp["table.device_type_name.IN"] = this.deviceTypeNames
      // }else{
      //   delete temp["table.device_type_name.IN"]
      // }
      // // 卡片模式特殊处理逻辑
      // if(temp['table.life_warn_status.EQ'] == 1) {
      //   temp['table.early_warning_count.GE'] = 1
      // } else {
      //   temp['table.early_warning_count.EQ'] = 0
      // }
      // delete temp['table.life_warn_status.EQ']
      // Api.listByCardPageAsync(temp).then(res => {
      //   if(res.code === 200) {
      //     // this.cardListData = res.data || []
      //     this.cardListData = res.records || []
      //     this.pageData.total = res.total
      //   }
      // })
    },
    // 改变当前页面数据，供子组件调用
    changeParentData(key,value) {
      this[key] = JSON.parse(JSON.stringify(value))
    },
    // 修改页码
    changePageData(key, value) {
      this.pageData[key] = value
      if(this.model === 'list') {
        this.getList()
      } else {
        this.getCardPage()
      }
    },
    // 更改显示方式
    changeModel(model) {
      this.model = model
      // 重新查询数据
      this.submitSearch()
    },
    beforeExport() {
      return new Promise((resolve, reject) => {
        // if (!this.dateTime || !this.dateTime.length) {
        //   this.$message.error('请选择时间')
        //   return reject(false)
        // }
        resolve(true)
      })
    },
    handleExport() {
      return Api.urlExport + '?' + querystring.stringify(this.formData)
    },
  }
}
</script>
<style scoped>
.model-icon-selected {
  color: #409EFF;
}
.operationContain {
  display: flex;
  justify-content: space-between;
}
.cardContain{
  /* margin-top: 10px; */
  width: 100%;
  padding: 10px 0;
  min-height: 190px;
  display: flex;
  flex-wrap: wrap;
  background: white;
  justify-content: center;
  display: grid;
  grid-template-columns: repeat(auto-fill, 260px);
  grid-gap: 15px;
}
</style>

