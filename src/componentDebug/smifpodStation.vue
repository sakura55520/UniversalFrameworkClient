<template>
    <h3 v-if="lotInfo?.routerxLot$processStatus == 0" style="font-weight:bold">SmifPod解绑</h3>
    <h3 v-if="lotInfo?.routerxLot$processStatus == 150" style="font-weight:bold">SmifPod绑定</h3>
    <div class="search-header-style">
      <el-table 
        :data="tableData"
        auto-fit-column
        border
        stripe
        fit
      >
        <el-table-column type="index" width="50"></el-table-column>
        <el-table-column :label="$t('messages.VehicleCoding_i18')" prop="carrierCode" min-width="100"/>
        <el-table-column label="SmifPod Code" prop="smifPodCode" min-width="100">
          <template #default="{ row }">
            <el-input v-if="type == 'bind'" v-model="row.smifPodCode"/>
            <div v-else>{{ row.smifPodCode }}</div>
          </template>
        </el-table-column>
        <el-table-column v-if="type == 'unbind'" prop="status" min-width="100">
          <template #header>
            <el-switch
              v-model="status"
              @change="handleStatusChange"
              active-text="绑定"
              :active-value="0"
              inactive-text="解绑"
              :inactive-value="1"
            >
            </el-switch>
          </template>
          <template #default="{ row }">
            {{ row.status == 0 ? '绑定' : '解绑' }}
          </template>
        </el-table-column>
      </el-table>
    </div>	
  </template>
  <script>
  export default {
    data() {
      return {
        tableData: [],
        type: 'bind',
        status: 0,
      };
    },
    created() {
      this.pageVue.smifPodFetchData = this.fetchData
      if(this.lotInfo?.routerxLot$processStatus != 150) return
      let list = [];
      (this.lotInfo?.subLots || []).forEach(item => {
        let disabled = this.lotInfo?.subLotIds?.length > 0 ? !this.lotInfo.subLotIds.includes(item.id) : false
        if(!disabled) {
          list.push({
            carrierCode: item.carrierCode,
            smifPodCode: '',
            subLotCode: item.subLotCode,
            lotCode: this.lotInfo?.routerxLot$currentLotCode,
            status: 0,
          })
        }
      });
      this.tableData = list
    },
    methods: {
      fetchData(list) {
        this.tableData = (list || []).map(item => ({
          carrierCode: item,
          smifPodCode: '',
          subLotCode: '',
          lotCode: this.lotInfo?.routerxLot$currentLotCode,
          status: 0,
        }))
      },
      valueGet(){
        let list = this.tableData
        if(this.type == 'bind') {
          list = list.filter(item => item.smifPodCode)
        }
        return JSON.stringify(list)
      },
      valueSet(value){
        if(this.lotInfo?.routerxLot$processStatus != 0) return
        try {
          const data = JSON.parse(value || '[]')
          if(data?.length != 0) {
            this.tableData = data
            this.type = 'unbind'
          }
        } catch (error) {
          console.log(error);
        }
      },
      async valueRule(){
        return true
      },
      handleStatusChange() {
        this.tableData.forEach(item => {
          item.status = this.status
        })
      }
    }
  };
  </script>
  <style>