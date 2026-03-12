<template>
  <template v-if="!isMobile">
      <h3 style="font-weight:bold">{{$t('messages.batchInfo')}}</h3>
      <div class="search-header-style">
        <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
          <el-form-item :label="$t('messages.LotCode_i18')" prop="lotCode">
            <el-input disabled v-model="saveFromData['lotCode']" style="width:150px" size="large" clearable/>
          </el-form-item>
          <!-- <el-form-item label="产品ID" prop="productId">
            <el-input disabled v-model="saveFromData['productId']" style="width:150px" size="large" clearable/>
          </el-form-item> -->
          <el-form-item :label="$t('messages.productNo')" prop="productId">
            <el-input disabled v-model="saveFromData['productCode']" style="width:150px" size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.current_productName')" prop="productId">
            <el-input disabled v-model="saveFromData['productName']" style="width:350px" size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.productVersion_i18')" prop="productId">
            <el-input disabled v-model="saveFromData['productVersion']" style="width:150px" size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.FormulaCode_i18')" prop="recipeCode">
            <el-input disabled v-model="saveFromData['recipeCode']" style="width:150px" size="large" clearable/>
          </el-form-item>
          <el-form-item label="晶棒ID" prop="blockId">
            <el-input disabled v-model="saveFromData['blockId']" style="width:150px" size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.TotalNumberFilms_i18')" prop="totalSlice">
            <el-input disabled v-model="saveFromData['totalSlice']" style="width:150px" size="large"
                      clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.QualifiedQuantity_i18')" prop="goodQuantity">
            <el-input disabled v-model="saveFromData['goodQuantity']" style="width:150px"
                      size="large" clearable/>
          </el-form-item>
          <el-form-item :label="$t('messages.NumberDefectiveProduct_i18')" prop="defectiveQuantity">
            <el-input disabled v-model="saveFromData['defectiveQuantity']" style="width:150px"
                      size="large" clearable/>
          </el-form-item>
        </el-form>
        <el-table
          :data="tableData"
          auto-fit-column
          border
          stripe
          fit
          @row-click="rowClick"
          highlight-current-row
          :row-style="rowStyle"
        >
          <el-table-column type="index" width="60"/>
          <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="150"/>
          <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotCode" min-width="350"/>
          <el-table-column :label="$t('messages.TotalNumberFilms_i18')" prop="cnt" min-width="140"/>
          <el-table-column :label="$t('messages.NumberDefectiveProduct_i18')" prop="ngCnt" min-width="100"/>
          <el-table-column :label="$t('messages.routerType_i18')" prop="routeName" min-width="120"/>
          <el-table-column :label="$t('messages.PathVersion_i18')" prop="routeVersion" min-width="140"/>
        </el-table>
      </div>
      <h3 style="font-weight:bold">晶棒属性</h3>
      <el-form :inline="true">
        <el-form-item :label="item.name" v-for="item in formItemList" :key="item.id">
          <el-input disabled v-model="item['value']" style="width:150px" size="large" clearable/>
        </el-form-item>
      </el-form>
    </template>
    <template v-else>
      <div class="search-header-style">
        <el-form ref="formRef" :model="saveFromData" :rules="rules" :inline="true">
          <div><span class="mobile-label">批次编码：</span>{{ saveFromData['lotCode'] }}</div>
          <!-- <div><span class="mobile-label">产品ID：</span>{{ saveFromData['productId'] }}</div> -->
          <div><span class="mobile-label">产品料号：</span>{{ saveFromData['productCode'] }}</div>
          <div><span class="mobile-label">产品名称：</span>{{ saveFromData['productName'] }}</div>
          <div><span class="mobile-label">产品版本：</span>{{ saveFromData['productVersion'] }}</div>
          <div><span class="mobile-label">配方编码：</span>{{ saveFromData['recipeCode'] }}</div>
          <div><span class="mobile-label">晶棒ID：</span>{{ saveFromData['blockId'] }}</div>
          <div v-for="item in formItemList" :key="item.id"><span class="mobile-label">{{item.name}}：</span>{{ item.value }}</div>
          <!-- <div><span class="mobile-label">电阻率：</span>{{ saveFromData['res'] }}</div>
          <div><span class="mobile-label">尺寸：</span>{{ saveFromData['size'] }}</div>
          <div><span class="mobile-label">直径(mm)：</span>{{ saveFromData['diamter'] }}</div>
          <div><span class="mobile-label">掺杂剂</span>{{ saveFromData['dopant'] }}</div>
          <div><span class="mobile-label">长度(mm)：</span>{{ saveFromData['length'] }}</div>
          <div><span class="mobile-label">晶向：</span>{{ saveFromData['orientation'] }}</div>
          <div><span class="mobile-label">PN型：</span>{{ saveFromData['pnType'] }}</div> -->
          <div><span class="mobile-label">总片数：</span>{{ saveFromData['totalSlice'] }}</div>
          <div><span class="mobile-label">良品数：</span>{{ saveFromData['goodQuantity'] }}</div>
          <div><span class="mobile-label">不良品数：</span>{{ saveFromData['defectiveQuantity'] }}</div>
        </el-form>
        <el-divider style="margin: 8px 0px"/>
        <mobile-list :selectable="true" :data="tableData" @row-click="rowClick">
          <template #item="item">
            <el-row>
              <el-col :span="24"
                ><span style="font-weight: bold">{{ item.subLotCode }}</span></el-col
              >
              <el-col :span="24">
                <span class="mobile-label-small">载具编码：</span>{{ item.carrierCode }}
              </el-col>
              <el-col :span="12"><span class="mobile-label-small">总片数：</span>{{ item.cnt }}</el-col>
              <el-col :span="12"><span class="mobile-label-small">不良品数：</span>{{ item.ngCnt }}</el-col>
              <el-col :span="12"><span class="mobile-label-small">路径：</span>{{ item.routeName }}</el-col>
              <el-col :span="12"
                ><span class="mobile-label-small">路径版本：</span>{{ item.routeVersion }}</el-col
              >
            </el-row>
          </template>
        </mobile-list>
      </div>
    </template>
  </template>
  <script>
  export default {
    data() {
      return {
        tableData: [],
        total: 100,
        saveFromData: {},
        formItemList:[],
        rules: {
          lotCode: [{required: true, message: '必填项', trigger: 'blur'}],
          productId: [{required: true, message: '必填项', trigger: 'blur'}],
          recipeId: [{required: true, message: '必填项', trigger: 'blur'}],
          userLotNumber: [{required: true, message: '必填项', trigger: 'blur'}],
          totalSlice: [{required: true, message: '必填项', trigger: 'blur'}],
          goodQuantity: [{required: true, message: '必填项', trigger: 'blur'}],
          defectiveQuantity: [{required: true, message: '必填项', trigger: 'blur'}],
        }
      };
    },
    methods: {
      valueGet() {
        return JSON.stringify(this.saveFromData)
      },
      valueSet(value) {
        try {
          const data = JSON.parse(value)
          this.saveFromData = data
        } catch (error) {
          console.log(error);
        }
      },
      async valueRule() {
        if (this.pageConfig.disabled) return true
        let vaild = await this.$refs["formRef"].validate()
        return vaild
      },
      //行点击
      rowClick(row) {
        if (this.pageVue.measurementFetchData) this.pageVue.measurementFetchData(row)
        if (this.pageVue.processFetchData) this.pageVue.processFetchData(row)
        if (this.pageVue.waferFetchData) this.pageVue.waferFetchData(row)
        if (this.pageVue.defectiveFetchData) this.pageVue.defectiveFetchData(row)
      },
      seachFrom() {
        try {
          if (this.saveFromData['blockId']){
            this.currencyApi.currencyGet(`/core/base/iqc/reportMaterial/findByUniqueCode?uniqueCode=${this.saveFromData['blockId']}`).then(res => {
              if(res.data && res.data.length > 0){
                this.formItemList = res.data[0].iqcReportMaterialBatchItemBOList
              }else{
                this.formItemList = []
              }
            })
          }
        } catch (error) {
          console.log(error);
        }
      },
      rowStyle({ row }) {
        if(row.disabled) {
          return {
            color: 'rgba(0, 0, 0, 0.3)',
            'pointer-events': 'none'
          }
        }
        return ''
      },
    },
    mounted() {
      console.log(this.pageConfig);
      console.log(this.lotInfo);
      if (this.lotInfo) {
        const keys = Object.keys(this.lotInfo)
        if (keys.length) {
          try {
            this.saveFromData = {
              ...this.saveFromData,
              lotCode: this.lotInfo.routerxLot$currentLotCode,
              productId: this.lotInfo.routerxLot$productId,
              productCode: this.lotInfo.productCode,
              productName: this.lotInfo.productName,
              productVersion: this.lotInfo.productVersion,
              systemVersion: this.lotInfo.systemVersion,
              recipeCode: this.lotInfo.routerxLot$recipeCode,
              blockId: this.lotInfo.routerxLot$blockId,
              totalSlice: this.lotInfo.routerxLot$cnt,
              goodQuantity: this.lotInfo.routerxLot$okCnt,
              defectiveQuantity: this.lotInfo.routerxLot$ngCnt,
            }
          } catch (error) {
            console.log(error);
          }
          this.tableData = (this.lotInfo.subLots || []).map(item => ({
            ...item,
            disabled: this.lotInfo.subLotIds?.length > 0 ? !this.lotInfo.subLotIds.includes(item.id) : false,
          }))
        }
      }
      this.seachFrom()
    }
  };
  </script>
  <style>
  .search-header-style {
    width: 100%;
    height: 100%;
    color: black;
    background: #fff;
  }
  </style>
  