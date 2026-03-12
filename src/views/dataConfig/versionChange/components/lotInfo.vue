<template>
  <div>
    <div style="color: #06f;">{{ tipStr }}</div>
    <el-table
      :data="tableList"
      border
      :height="($store.getters.windowSize.height - 460) +'px'"
      stripe
      fit
      highlight-current-row
      class="admin_table">
      <el-table-column type="index" width="50"/>
      <el-table-column prop="lotId" label="lotId" min-width="90px"/>
      <el-table-column prop="code" label="lotCode" min-width="150px"/>
      <el-table-column prop="stationName" :label="$t('messages.jumpStation_station')" min-width="200px"/>
      <el-table-column prop="changeName" label="切换版本" min-width="200px"/>
    </el-table>
  </div>
</template>
<script>
import * as SiteConfig from '@/api/dataConfig/siteConfig'
export default {
  name: 'LotInfoChange',
  props:{
    tableList:{
      type:Array,
      require:true
    },
    tipStr:{
      type:String
    }
  },
  methods: {
    //获取站点对应的所有除去当前版本的的站点
    getStationList(row) {
      if(row.tableList.length > 0)return
      SiteConfig.getByCode({code:row.code}).then(res => {
        const list = res.data.filter(item => item.versionN !== row.versionN)
        row.tableList = list
      })
    }
  }
}
</script>
