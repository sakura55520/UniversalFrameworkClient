<!-- 模型属性保存 -->
<template>
  <el-dialog
    :title="titleMap[detail]"
    v-model="dialogVisible"
    width="1100px"
    append-to-body>
      <el-form :model="formData" :rules="rules" ref="saveForm" :inline="true" label-width="80">
        <el-form-item :label="$t('messages.TemplateCode_i18')" prop="bomCode">
          <el-input v-model="formData.bomCode" :disabled="detail === 'detail'"/>
        </el-form-item>
        <el-form-item :label="$t('messages.TemplateName_i18')" prop="bomName">
          <el-input v-model="formData.bomName"  :disabled="detail === 'detail'"/>
        </el-form-item>
        <el-form-item :label="$t('messages.ProductInfo_i18')" prop="productCode">
          <el-select v-model="formData.productId" filterable style="width: 400px;" @change="getProductBomProcessBos" :disabled="detail !== 'createBom'">
            <el-option :label="`${item.productCode}/${item.productName}/${item.productBigCategories || ''}${item.version}/${item.materialVersion}`" :value="item.id" v-for="item in processList" :key="item.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('messages.Enable_i18')" prop="status">
          <el-select v-model="formData.status" style="width: 198px;" :disabled="detail === 'detail'">
            <el-option :label="$t('messages.sys_$confirm_confirm')" :value="true"></el-option>
            <el-option :label="$t('messages.sys_$confirm_cancel')" :value="false"></el-option>
          </el-select>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="6">
            <h3 style="font-weight: bold;">{{$t('messages.current_siteName')}}</h3>
            <div class="station_box">
              <div class="station_layout" v-for="(item,i) in formData.productBomProcessBos" :key="item.id" :class="selectI === i ? 'station_select' : ''" @click="selectI = i">
                <div class="station_name">{{item.processName}}</div>
                <div class="station_index">{{$t('messages.OperationNo_i18')}}:{{ i + 1 }}</div>
              </div>
            </div>
          </el-col>
          <el-col :span="18" v-if="selectI || selectI === 0">
            <div class="material_title">
              <div class="title_name">
                {{$t('messages.BillMaterials_i18')}} - {{ formData.productBomProcessBos[selectI].processName }}
              </div>
              <div class="title_button">
                <div class="title_text">{{$t('messages.TotalUnitProduct_i18')}}: ¥ {{ getTatolVlaue() }}</div>
                <el-button :disabled="detail === 'detail'" type="primary" color="#626aef" @click="addMateria">
                  <el-icon><Plus></Plus></el-icon>
                  {{$t('messages.ToAddMaterial_i18')}}
                </el-button>
              </div>
            </div>
            <div class="material_info">
              <div class="material_item" v-for="(materialItem,i) in formData.productBomProcessBos[selectI].productBomMaterialBos" :key="materialItem.id">
                <div class="item_title">
                  <div style="font-weight: bold;">
                    {{$t('messages.MainMaterials_i18')}} #{{ i + 1 }}  <span class="title_text" style="margin-left: 10px;">{{ formData.productBomProcessBos[selectI].processName }}</span>
                  </div>
                  <div>
                    <el-button :disabled="detail === 'detail'" type="primary" link @click="addMateriaDatial(i)">
                      <el-icon><Plus></Plus></el-icon>
                      {{$t('messages.AddSubstituteMaterial_i18')}}
                    </el-button>
                    <el-button :disabled="detail === 'detail'" type="danger" link @click="deleteMateria(i)">
                      <el-icon><Delete></Delete></el-icon>
                    </el-button>
                  </div>
                </div>
                <el-form-item :label="$t('messages.current_materialCode')" required label-position="top" class="top_flex">
                  <el-select v-model="materialItem.materialId" filterable @change="getMateriaInfo(materialItem,materialItem.materialId,formData.productBomProcessBos[selectI].productBomMaterialBos)" style="width: 184px;" :disabled="detail === 'detail'">
                    <el-option :label="`${item.materialName}/${item.materialNo}`" :value="item.id" v-for="item in materialList" :key="item.id"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.unit')" prop="unit" label-position="top" class="top_flex">
                  <el-select v-model="materialItem.unit" style="width: 120px;" :disabled="detail === 'detail'">
                    <el-option :label="item.name" :value="item.value" v-for="item in unitMap" :key="item.id"></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item :label="$t('messages.ProcessBomRule3_i18')" required label-position="top" class="top_flex">
                  <el-input-number v-model="materialItem.quantity" :min="0" :precision="0" style="width: 120px;" :controls="false" :disabled="detail === 'detail'"/>
                </el-form-item>
                <el-form-item :label="$t('messages.unitPrice_i18')" required label-position="top" class="top_flex">
                  <el-input-number v-model="materialItem.price" :min="0" style="width: 120px;" :controls="false" :disabled="detail === 'detail'"/>
                </el-form-item>
                <el-form-item :label="$t('messages.Subtotal_i18')" prop="status" label-position="top" class="top_flex">
                  ¥ {{ Number(materialItem.price || 0) * Number(materialItem.quantity || 0) }}
                </el-form-item>
                <template v-for="(materialDatialItem,j) in materialItem.productBomMaterialBos" :key="materialDatialItem.materialId">
                  <div class="item_title">
                    <div style="font-weight: bold;">
                      {{$t('messages.SubstituteMaterials_i18')}} #{{ j + 1 }}  
                    </div>
                    <div>
                      <el-button :disabled="detail === 'detail'" type="danger" link @click="deleteDatialMateria(i,j)">
                        <el-icon><Delete></Delete></el-icon>
                      </el-button>
                    </div>
                  </div>
                  <div class="detail_item">
                    <el-form-item :label="$t('messages.current_materialCode')" required label-position="top" class="top_flex">
                      <el-select v-model="materialDatialItem.materialId" @change="getMateriaInfo(materialDatialItem,materialDatialItem.materialId,materialItem.productBomMaterialBos,materialItem.materialId)" style="width: 184px;" :disabled="detail === 'detail'">
                        <el-option :label="`${item.materialName}/${item.materialNo}`" :value="item.id" v-for="item in materialList" :key="item.id"></el-option>
                      </el-select>
                    </el-form-item>
                    <el-form-item :label="$t('messages.unit')" prop="unit" label-position="top" class="top_flex">
                      <el-select v-model="materialDatialItem.unit" style="width: 120px;" :disabled="detail === 'detail'">
                        <el-option :label="item.name" :value="item.value" v-for="item in unitMap" :key="item.id"></el-option>
                      </el-select>
                    </el-form-item>
                    <el-form-item :label="$t('messages.ProcessBomRule3_i18')" required label-position="top" class="top_flex">
                      <el-input-number v-model="materialDatialItem.quantity" :min="0" :precision="0" style="width: 120px;" :controls="false" :disabled="detail === 'detail'"/>
                    </el-form-item>
                    <el-form-item :label="$t('messages.unitPrice_i18')" required label-position="top" class="top_flex">
                      <el-input-number v-model="materialDatialItem.price" :min="0" style="width: 120px;" :controls="false" :disabled="detail === 'detail'"/>
                    </el-form-item>
                    <el-form-item :label="$t('messages.Subtotal_i18')" prop="status" label-position="top" class="top_flex">
                      ¥ {{ Number(materialDatialItem.price || 0) * Number(materialDatialItem.quantity || 0) }}
                    </el-form-item>
                  </div>
                </template>
              </div>
            </div>
          </el-col>
        </el-row>
      </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{$t('messages.common_cancel')}}</el-button>
        <el-button type="primary" @click="confirm" v-if="detail !== 'detail'">{{ $t('messages.common_confirm') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'

const defualtMaterial = {
  mainMaterial: true,
  materialId: undefined,
  productId: undefined,
  productVersion: undefined,
  materialCode: undefined,
  materialName: undefined,
  materialType: undefined,
  materialCat: undefined,
  quantity: undefined,
  unit: undefined,
  price: undefined,
  supplier: undefined,
  productBomMaterialBos:[]
}
export default {
  data() {
    return {
      formData:{},
      processList:[],
      unitMap:[],
      productBomProcessBos:[],
      materialList:[],
      selectI:undefined,
      dialogVisible:false,
      detail:'createBom',
      titleMap:{
        createBom:this.$t('messages.common_add'),
        updateBom:this.$t('messages.edit'),
        detail:this.$t('messages.common_detail'),
        copyBom:this.$t('messages.copy'),
        orderBomUpdate:this.$t('messages.BOMEdit_i18'),
        orderBomSync:this.$t('messages.SyncBOM_i18'),
      },
      rules:{
        bomCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        bomName: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
        productCode: [{ required: true, message: this.$t('messages.current_required'), trigger: 'blur' }],
      }
    }
  },
  methods: {
     async init(row = {status:true},detail){
      this.detail = detail
      this.selectI = undefined
      const processRes = await currencyApi.currencyPost(`ProductModelController/selectLatest`,{productStatus:2})
      this.processList = processRes.data
      //为修改,同步站点数据
      this.formData = JSON.parse(JSON.stringify(row))
      if(row.id){
        if(this.detail !== 'orderBomUpdate' && this.detail !== 'orderBomSync'){
          const res = await currencyApi.currencyGet(`ProductBomController/detail?id=${row.id}`)
          this.formData = JSON.parse(JSON.stringify(res.data))
        }
        if(this.detail !== 'orderBomUpdate' && this.detail !== 'detail'){
          const data = this.processList.find(item => item.productCode === this.formData.productCode)
          if(data){
            data.mainRoute.processes.forEach(element => {
              const i = this.formData.productBomProcessBos.findIndex(p => p.processCode === (element.code || element.processCode))
              if(i !== -1){
                this.formData.productBomProcessBos[i].processName = element.processName || element.name
                this.formData.productBomProcessBos[i].productBomMaterialBos.forEach(p => {
                  if(!p.productBomMaterialBos)p.productBomMaterialBos = []
                })
              }else{
                //为新站点,补充进来
                this.formData.productBomProcessBos.push({
                  processName:element.processName || element.name,
                  processCode:element.processCode || element.code,
                  processId:element.id,
                  procemainRouteIdssCode:data.mainRoute.id,
                  subRouteId:undefined,
                  productBomMaterialBos:[]
                })
              }
            });
            const codeList = data.mainRoute.processes.map(item => (item.processCode || item.code))
            this.formData.productBomProcessBos.filter(item => { const code = item.processCode || item.code; return codeList.includes(code); });
          }
        }

        if(this.detail === 'copyBom'){
          this.formData.id = undefined
          this.formData.bomCode = undefined
          this.formData.bomName = undefined
          this.formData.updateUser = undefined
          this.formData.updateUserId = undefined
          this.formData.gmtCreate = undefined
          this.formData.gmtUpdate = undefined
          this.formData.createUser = undefined
          this.formData.createUserId = undefined
          this.formData.createUserClassName = undefined
          this.formData.createUserClassTeam = undefined
        }
        this.selectI = 0
      }
      getSelecteDatas('unit',this.unitMap)
      this.getMaterialList()
      this.dialogVisible = true
    },
    filteredList(list) {
      // 创建一个空对象用于存储每个 productCode 对应的对象数组
      const grouped = {};
      // 遍历 processList 数组
      list.forEach(item => {
        const { productCode, version } = item;
        // 如果 grouped 对象中没有该 productCode，则创建一个新的数组
        if (!grouped[productCode]) {
          grouped[productCode] = [];
        }
        // 将对象添加到对应的 productCode 数组中
        grouped[productCode].push(item);
      });

      // 创建一个空数组用于存储过滤后的数据
      const result = [];
      // 遍历 grouped 对象
      for (const productCode in grouped) {
        if (grouped.hasOwnProperty(productCode)) {
          const group = grouped[productCode];
          // 找出该 productCode 对应的对象数组中 version 最大的对象
          let maxVersionItem = group[0];
          group.forEach(item => {
            if (item.version > maxVersionItem.version) {
              maxVersionItem = item;
            }
          });
          // 将最大 version 的对象添加到结果数组中
          result.push(maxVersionItem);
        }
      }
      return result;
    },
    //获取站点信息
    getProductBomProcessBos(id){
      const data = this.processList.find(item => item.id === id)
      if(data){
        this.formData.productName = data.productName
        this.formData.productCode = data.productCode
        this.formData.productVersion = data.version
        this.formData.materialId = data.materialId
        this.formData.materialVersion = data.materialVersion
        this.formData.materialName = data.materialName
        this.formData.materialCode = this.formData.productCode = data.productCode
        this.formData.productBomProcessBos = (data.mainRoute.processes || data.mainRoute.processList).map(item => {
          return {
            processName:item.processName || item.name,
            processCode:item.processCode || item.code,
            processId:item.id,
            mainRouteId:data.mainRoute.id,
            subRouteId:undefined,
            productBomMaterialBos:[]
          }
        })
      }
    },
    //获取物料列表
    getMaterialList(){
      currencyApi.currencyPost(`GeneralController/selectList?pageKey=df720eaf`,{pageKey:'df720eaf','type.NE':'product,material,monitorrrr'}).then(res => {
        this.materialList = res.data.filter(item => !['product','material','monitorrrr'].includes(item.type))
      })
    },
    //获取物料信息
    getMateriaInfo(materialItem, id,list,mainId){
      if(mainId){}
      const fList = list.filter(item => item.materialId === id)
      const bol = (mainId && mainId === id)
      const bol2 = fList.length >= 2
      if(bol || bol2){
        materialItem.materialId = undefined
        materialItem.materialCode = undefined
        materialItem.materialName = undefined
        materialItem.materialType = undefined
        materialItem.materialCat = undefined
      }
      if(bol)return this.$message.warning(this.$t('messages.ProcessBomRule_i18'))
      if(bol2)return this.$message.warning(this.$t('messages.ProcessBomRule1_i18'))
      const data = this.materialList.find(item => item.id === id)
      if(data){
        materialItem.materialCode = data.materialNo
        materialItem.materialName = data.materialName
        materialItem.materialType = data.materialType
        materialItem.materialCat = materialItem.materialSpecs = data.materialSpec
        materialItem.materialVersion = data.materialVersion
      }
    },
    //添加物料信息
    addMateria(){
      const copyData = JSON.parse(JSON.stringify(defualtMaterial))
      this.formData.productBomProcessBos[this.selectI].productBomMaterialBos.push(copyData)
    },
    //添加替代料信息
    addMateriaDatial(i){
      const copyData = JSON.parse(JSON.stringify(defualtMaterial))
      copyData.mainMaterial = false
      this.formData.productBomProcessBos[this.selectI].productBomMaterialBos[i].productBomMaterialBos.push(copyData)
    },
    //删除物料
    deleteMateria(i){
      this.formData.productBomProcessBos[this.selectI].productBomMaterialBos.splice(i, 1)
    },
    //删除替代料
    deleteDatialMateria(i,j){
      this.formData.productBomProcessBos[this.selectI].productBomMaterialBos[i].productBomMaterialBos.splice(j, 1)
    },
    //获取当前站点的总价
    getTatolVlaue(){
      const list = this.formData.productBomProcessBos[this.selectI].productBomMaterialBos.map(item => {
        const detailList = (item.productBomMaterialBos || []).map(item => {
          return Number(item.price || 0) * Number(item.quantity || 0)
        })
        return Number(item.price || 0) * Number(item.quantity || 0) + (detailList.length > 0 ? detailList.reduce((x, y) => x + y) : 0)
      })
      return list && list.length > 0 ? list.reduce((x, y) => x + y) : 0
    },
    confirm(){
      this.$refs.saveForm.validate((valid) => {
        if (valid) {
          const ruleList = this.formData.productBomProcessBos.filter(item => item.productBomMaterialBos.length > 0)
          const bol = this.ruleData(ruleList)
          if(!bol)return
          const saveData = {
            ...this.formData,
            productBomProcessBos:ruleList
          }
          const controller = `${this.detail !== 'orderBomUpdate' && this.detail !== 'orderBomSync' ? 'ProductBomController' : 'ProductionBomController'}`
          const name = `${this.detail !== 'orderBomUpdate' && this.detail !== 'orderBomSync' ? this.detail : 'updateBom'}`
          currencyApi.currencyPost(`${controller}/${name}`,saveData).then(res => {
            this.dialogVisible = false
            this.$message.success(this.$t('messages.sys_$message_success_save'))
            this.$emit('getList')
          })
        }
      });
    },
    ruleData(ruleList){
      for (let index = 0; index < ruleList.length; index++) {
        const element = ruleList[index];
        const ti = element.productBomMaterialBos.findIndex(item => !item.materialId || (!item.quantity && item.quantity !== 0) || (!item.price && item.price !== 0))
        if(ti !== -1){
          this.$message.warning(`${this.$t('messages.jumpStation_station')}:${element.processName}第${ti + 1}条未完善信息`)
          return false
        }
        for (let index = 0; index < element.productBomMaterialBos.length; index++) {
          const detailElement = element.productBomMaterialBos[index];
          if(detailElement.productBomMaterialBos){
            const ji = detailElement.productBomMaterialBos.findIndex(item => !item.materialId || (!item.quantity && item.quantity !== 0) || (!item.price && item.price !== 0))
            if(ji !== -1){
              this.$message.warning(`${this.$t('messages.jumpStation_station')}:${element.processName}第${ti + 1}条的第${ji + 1}${this.$t('messages.ProcessBomRule2_i18')}`)
              return false
            }
          }
        }
      }
      return true
    }
  },
}
</script>

<style scoped lang="less">
.station_box{
  height: 50vh;
  overflow: auto;
  .station_layout{
    padding: 10px;
    margin-bottom: 5px;
    border-radius: 5px;
    background-color: #f3f4f6;
    width: 90%;
    .station_name{
      font-size: 16px;
      font-weight: 600;
    }
    .station_index{
      font-size: 12px;
    }
  }
}
.station_select{
  background-color: #ddeafe !important;
}
.material_title{
  padding: 10px;
  display: flex;
  justify-content: space-between;
  .title_name{
    font-weight: bold;
    font-size: 18px;
    line-height: 34px;
  }
  .title_button{
    display: flex;
  }
}
.title_text{
  color: #5b68a8;
  margin-right: 30px;
  font-size: 12px;
  border-radius: 5px;
  line-height: 24px;
  padding: 5px 15px;
  background-color: #ddeafe;

}
.material_info{
  height: 50vh;
  overflow: auto;
  .material_item{
    background-color: #f3f4f6;
    padding: 5px 10px 10px 10px;
    border-radius: 5px;
    margin-bottom: 10px;
    .item_title{
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
    }
    .detail_item{
      background-color: #fdfce8;
      padding: 5px 5px 0 5px;
      border-radius: 5px;
    }
  }
}
.top_flex{
  flex-direction: column !important;
}
</style>
