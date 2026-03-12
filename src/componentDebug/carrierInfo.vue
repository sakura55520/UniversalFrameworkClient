<template>
    <h3 style="font-weight:bold">片篮信息</h3>
    <div class="search-header-style">
      <el-table 
          :data="tableData"
          auto-fit-column
          border
          stripe
          show-summary
          :summary-method="getSummaries"
          fit>
          <el-table-column type="index" width="50"></el-table-column>
          <el-table-column label="片篮编码" prop="code" min-width="100">
              <template #default="{row, $index}">
                  <el-input v-if="!row.subLotId" v-model="row.code" @change="(val) => hanldeCodeChange(val, $index)"/>
                  <div v-else>{{ row.code }}</div>
              </template>
          </el-table-column>
          <el-table-column :label="$t('messages.numberPieces_i18')" prop="cnt" min-width="100">
              <template #default="{row}">
                  <el-input-number v-if="!row.subLotId" v-model="row.cnt" :step="1" style="width:100%" :min="1" :max="25" :controls="false"/>
                  <div v-else>{{ row.cnt }}</div>
              </template>
          </el-table-column>
          <el-table-column label="最后一盒" prop="last" min-width="100">
              <template #default="{row,$index}">
                <el-switch
                  :disabled="isDisabled($index)"
                  v-model="row.last"
                  active-text="是"
                  inactive-text="否">
                </el-switch>
              </template>
          </el-table-column>
          <el-table-column :label="$t('messages.SubBatchNo_i18')" prop="subLotId" min-width="100" />
          <el-table-column :label="$t('messages.current__operate')" width="110px">
              <template #default="{row, $index}">
                <template v-if="!row.subLotId"> 
                  <el-button link type="danger" size="small" @click="deleteRow($index)">delete</el-button>
                  <el-button link type="primary" size="small" @click="addRow($index)">add</el-button>
                </template>
              </template>
            </el-table-column>
      </el-table>
    </div>	
  </template>
  <script>
  export default {
    data() {
      return {
        tableData:[{
              code:'',
              cnt:undefined,
              last:false
          }]
      };
    },
    created() {
      let list = [];
      (this.lotInfo?.subLots || []).forEach(item => {
        if(item.cnt > 1)
          list.push({
            code: item.carrierCode,
            cnt: item.cnt,
            last: false,
            subLotId: item.subLotCode
          })
      });
      list.push({
        code:'',
        cnt:undefined,
        last:false
      });
      this.tableData = list;
    },
    methods: {
      valueGet(){
          const list = this.tableData.filter(item => item.code && (item.cnt || item.cnt == 0) )
          return JSON.stringify(list)
      },
      valueSet(value){
        try {
          const data = JSON.parse(value)
          this.tableData = data
        } catch (error) {
          console.log(error);
        }
      },
      //判断是否禁用
      isDisabled(i){
        const index = this.tableData.findIndex(item => item.last)
        if(index === -1)return false
        return index !== i
      },
      async valueRule(){
        return true
      },
      deleteRow(index){
          if(this.tableData.length === 1)return
          this.tableData.splice(index,1)
      },
      addRow(index){
          this.tableData.push({
              code:'',
              cnt:undefined,
          })
      },
      getSummaries(param) {
        const { columns, data } = param
        const sums = []
        columns.forEach((column, index) => {
          if(index === 1) sums[index] = '合计'
          if(index === 2) {
            const values = data.map((item) => Number(item[column.property]))
            if (!values.every((value) => Number.isNaN(value))) {
              sums[index] = values.reduce((prev, curr) => {
                const value = Number(curr)
                if (!Number.isNaN(value)) {
                  return prev + curr
                } else {
                  return prev
                }
              }, 0)
            } else {
              sums[index] = ''
            }
          }
          return ''
        })
        return sums
      },
      async hanldeCodeChange(val, index) {
        if(!val) return this.$message.warning('请输入片篮编码')
        this.tableData[index].code = this.tableData[index].code.toLocaleUpperCase()
        if(this.tableData.some((item, i) => item.code == val && index != i)) {
          this.tableData[index].code = null
          return this.$message.warning('片篮不能重复')
        }
        try {
          let res = await this.currencyApi
            .currencyGet('BizLotController/getWafersByCarrierCode', {
              carrierCode: val,
            })
          if(res.data.length > 0) {
            this.tableData[index].code = null
            return this.$message.error('当前片篮不为空')
          }
          let resCheck = await this.currencyApi
            .currencyGet('BizStationController/checkCarrierUsable', {
              carrierCodes: val,
            })
          if(resCheck.code != 200) {
            this.tableData[index].code = null
            return this.$message.error('当前片篮不为空')
          }
        }
        catch (error) {
          this.tableData[index].code = null
        }
      }
    }
  };
  </script>
  <style>