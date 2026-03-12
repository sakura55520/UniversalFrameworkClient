<template>
  <template v-if="!isMobile">
    <h3 style="font-weight:bold">生产备注</h3>
    <div class="remark-list">
        <div style="margin-top: 10px">
            <div style="width: 70px">站点备注</div>
            <el-table
              max-height="250px"
              style="width: 100%"
              :data="stationRemarkList"
              auto-fit-column
              border
              stripe
              fit
            >
              <el-table-column type="index" width="60"/>
              <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
              <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
            </el-table>
        </div>
        <div style="margin-top: 10px">
            <div style="width: 70px">批次备注</div>
            <el-button style="margin: 5px 0px" type="primary" @click="handleAdd('lotRemarkList', 2)">新增</el-button>
            <el-table
              max-height="200px"
              style="width: 100%"
              :data="lotRemarkList"
              auto-fit-column
              border
              stripe
              fit
            >
              <el-table-column type="index" width="60"/>
              <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
              <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
              <el-table-column :label="$t('messages.current__operate')" width="150">
                <template #default="scope">
                  <el-button
                    link
                    type="primary"
                    @click="handleEdit('lotRemarkList', scope.$index, scope.row, 2)"
                  >编辑</el-button>
                  <el-button
                    link
                    type="danger"
                    @click="handleDelete('lotRemarkList', scope.$index, false)"
                  >删除</el-button>
                </template>
              </el-table-column>
            </el-table>
        </div>
    </div>
    <el-dialog
        v-model="dialogVisible"
        :title="titleMap[dialogTitle]"
        width="500"
        align-center
    >
        <el-form :model="saveFromData" :rules="rules" ref="saveFrom" label-width="80px">
            <el-form-item :label="$t('messages.Theme_i18')" prop="theme">
                <el-input :disabled="type == 1"   v-model="saveFromData.theme" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.Content_i18')" prop="value">
                <el-input :disabled="type == 1" type="textarea" v-model="saveFromData.value" size="large" clearable/>
            </el-form-item>
        </el-form>
        <template #footer>
        <div class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="dialogTitle == 'create' ? add() : edit()">
                确认
            </el-button>
        </div>
        </template>
    </el-dialog>
  </template>
  <template v-else>
    <div class="remark-list">
        <div style="margin-top: 10px">
            <div style="width: 70px">站点备注</div>
            <el-table
              max-height="250px"
              style="width: 100%"
              :data="stationRemarkList"
              auto-fit-column
              border
              stripe
              fit
            >
              <el-table-column type="index" width="60"/>
              <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
              <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
            </el-table>
        </div>
        <div style="margin-top: 10px">
            <div style="width: 70px">批次备注</div>
            <el-button style="margin: 5px 0px" type="primary" @click="handleAdd('lotRemarkList', 2)">新增</el-button>
            <el-table
              max-height="200px"
              style="width: 100%"
              :data="lotRemarkList"
              auto-fit-column
              border
              stripe
              fit
            >
              <el-table-column type="index" width="60"/>
              <el-table-column :label="$t('messages.Project_i18')" prop="theme" min-width="150"/>
              <el-table-column :label="$t('messages.Content_i18')" prop="value" min-width="350"/>
              <el-table-column :label="$t('messages.current__operate')" width="150">
                <template #default="scope">
                  <el-button
                    link
                    type="primary"
                    @click="handleEdit('lotRemarkList', scope.$index, scope.row, 2)"
                  >编辑</el-button>
                  <el-button
                    link
                    type="danger"
                    @click="handleDelete('lotRemarkList', scope.$index, false)"
                  >删除</el-button>
                </template>
              </el-table-column>
            </el-table>
        </div>
    </div>
    <el-dialog
        v-model="dialogVisible"
        :title="titleMap[dialogTitle]"
        width="500"
        align-center
    >
        <el-form :model="saveFromData" :rules="rules" ref="saveFrom" label-width="80px">
            <el-form-item :label="$t('messages.Theme_i18')" prop="theme">
                <el-input :disabled="type == 1"   v-model="saveFromData.theme" size="large" clearable/>
            </el-form-item>
            <el-form-item :label="$t('messages.Content_i18')" prop="value">
                <el-input :disabled="type == 1" type="textarea" v-model="saveFromData.value" size="large" clearable/>
            </el-form-item>
        </el-form>
        <template #footer>
        <div class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="dialogTitle == 'create' ? add() : edit()">
                确认
            </el-button>
        </div>
        </template>
    </el-dialog>
  </template>
</template>
<script>
export default {
    props:['currencyApi','elementPlus'],
  data() {
    return {
      saveFromData:{},
      rules:{
        topic: [{ required: true, message: '必填项', trigger: 'blur' }],
      },
      dialogVisible: false,
      titleMap:{
        create:'新增',
        update:'修改'
      },
      type:0,
      dialogTitle:'create',
      dialogStatus: "",
      stationRemarkList: [],
      lotRemarkList: [],
      deleteList1: [],
      deleteList2: [],
      selectedRemarkList: "",
      selectedRemarkIndex: "",
      // stationRemarkData: '无'
    };
  },
  methods: {
    valueGet(key){
        const stationRemarkList = this.stationRemarkList.filter(item => item.edit || !item.id)
        const lotRemarkList = this.lotRemarkList.filter(item => item.edit || !item.id)
        return JSON.stringify({
            stationRemarkList:stationRemarkList.concat(this.deleteList1),
            lotRemarkList:lotRemarkList.concat(this.deleteList2),
            lotInfo: this.lotInfo
        })
    },
    valueSet(value){
        try {
        const data = JSON.parse(value)
        this.stationRemarkList = data.stationRemarkList
        this.lotRemarkList = data.lotRemarkList
      } catch (error) {
        console.log(error);
      }
    },
    async valueRule(){
      return true
    },
    seachFrom(){
      try {
        // this.execute('xxx','1',{}).then(res => {
        //   this.tableData = res.data
        //   this.total = res.total || 0
        // })
      } catch (error) {
        console.log(error);
      }
    },
    handleAdd(list,type) {
      this.type = type
        this.saveFromData = {}
        this.dialogTitle = 'create'
        this.dialogVisible = true
        this.selectedRemarkList = list
        this.$nextTick(() => {
            this.$refs['saveFrom'].clearValidate()
        })
    },
    add() {
        this.$refs["saveFrom"].validate(valid => {
            if(valid) {
                this[this.selectedRemarkList].push({ ...this.saveFromData,type:this.type})
                this.dialogVisible = false
            }
        })
    },
    handleEdit(list, index, row,type) {
				this.type = type
        this.saveFromData = JSON.parse(JSON.stringify(row))
        this.dialogTitle = 'update'
        this.dialogVisible = true
        this.selectedRemarkList = list
        this.selectedRemarkIndex = index
        this.$nextTick(() => {
            this.$refs['saveFrom'].clearValidate()
        })
    },
    edit(){
        this.$refs["saveFrom"].validate(valid => {
            if(valid) {
                this[this.selectedRemarkList][this.selectedRemarkIndex] = { ...this.saveFromData,edit:true }
                this.dialogVisible = false
            }
        })
    },
    handleDelete(list, index) {
      if(this[list][index].id){
        this[list][index].del = true
        if(this[list][index].del.type == 1){
          this.deleteList1.push(this[list][index])
        }else{
          this.deleteList2.push(this[list][index])
        }
      }
      this[list].splice(index, 1)
    },
    fetchData() {
      try {
        if(!this.lotInfo) return
        const params = {
          ['productModelId']:this.lotInfo.routerxLot$productId,
          ['processId']:this.lotInfo.routerxProcessConfig$id,
          lotId:this.lotInfo.routerxLot$currentLotCode,
          routeId:this.lotInfo.routerxRouterConfig$id,
        }
        this.currencyApi.currencyGet('BizStationController/getRemark',params).then(res=>{
          this.stationRemarkList = res.data
        })
        const params1 = {
          ['lotId.EQ']:this.lotInfo.routerxLot$currentLotCode
        }
        this.currencyApi.currencyPost('GeneralController/selectList?pageKey=80c6d06f',params1).then(res=>{
          this.lotRemarkList = res.data
        })
      } catch (error) {
        console.error('获取数据失败:', error)
      }
    },
  },
  mounted() {
    this.fetchData()
    this.seachFrom()
  }
};
</script>
<style>
.remark-list{
  width: 100%;
  height: 100%;
  color: black;
  background:#fff;
  .line {
    margin-top: 5px;
    .tag {
        cursor: pointer;
    }
  }
}
</style>