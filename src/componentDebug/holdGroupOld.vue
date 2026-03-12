<template>
    <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? '修改' :'新增'}`" width="810px" destroy-on-close>
        <el-form :model="saveForm" ref="saveForm" :rules="rules" label-width="140px">
            <el-form-item :label="`${pageConfig?.type == 1 ? '不良' : 'hold'}原因组名称`" prop="name">
                <el-input v-model="saveForm.name" />
            </el-form-item>
            <el-form-item :label="`${pageConfig?.type == 1 ? '不良' : 'hold'}原因组编码`" prop="code">
                <el-input v-model="saveForm.code" />
            </el-form-item>
            <el-form-item label='描述'>
                <el-input v-model="saveForm.description" />
            </el-form-item>
            <el-form-item :label="`${pageConfig?.type == 1 ? '不良' : 'hold'}参数列表`" prop="reasonIds">
                <div class="row-form">
                    <sapn style="width:50px">{{tableData.length}}参数</sapn>
                    <el-button type="primary" @click="selectDialog">选择参数</el-button>
                </div>
            </el-form-item>
            <el-form-item>
                <el-table
                    style="width:100%"
                    height="400px"
                    :data="tableData"
                    auto-fit-column
                    border
                    stripe
                    fit
                    highlight-current-row>
                    <el-table-column label="原因代码" prop="code" width="120"/>
                    <el-table-column label="名称" prop="name" min-width="200"></el-table-column>
                    <el-table-column :label="$t('messages.current__operate')" min-width="80">
                        <template #default={row,$index}>
                            <el-button type="danger" link @click="deleteRow($index)"><el-icon><Delete/></el-icon></el-button>
                        </template>
                    </el-table-column>
                    </el-table>
            </el-form-item>
        </el-form>

        <el-dialog v-model="selectVisible" title="选择参数" width="800px" destroy-on-close>
            <el-form inline>
                <el-form-item label="code">
                    <el-input v-model="seachName" style="width:200px"/>
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="seachList">{{$t('messages.current_search')}}</el-button>
                </el-form-item>
            </el-form>
            <el-table
                style="width:100%"
                height="400px"
                ref="selectParams"
                :data="paramTable"
                auto-fit-column
                border
                stripe
                fit
                row-key="id"
                highlight-current-row
                @selection-change="handleSelectionChange">
                <el-table-column type="selection" reserve-selection :selectable="getSelectable"  width="55"/>
                <el-table-column label="原因代码" prop="code" width="120"/>
                <el-table-column label="名称" prop="name" min-width="200"></el-table-column>
            </el-table>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="selectVisible = false">取消</el-button>
                    <el-button type="primary" @click="confirmSelect">
                    确定
                    </el-button>
                </div>
            </template>
        </el-dialog>

        <template #footer>
            <div class="dialog-footer">
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="saveConfirm">
                确定
                </el-button>
            </div>
        </template>
    </el-dialog>
</template>
<script>
    export default {
        data(){
            return{
                saveForm:{
                    reasonIds:{id:''}
                },
		        pageKey:'',
                dialogVisible:false,
                selectVisible:false,
                paramTable:[],
                selectParamTable:[],
                tableData:[],
                seachName:'',
                param:'code',
                rules:{
                    name: [{ required: true, message: '必填项', trigger: 'blur' }],
                    code: [{ required: true, message: '必填项', trigger: 'blur' }],
                }
            }
        },
        methods:{
            valueGet(key){
                return this.saveForm
            },
            valueSet(value){
                if(!value){
                    this.saveForm = {
                        code:'',
                        name:'',
                        reasonIds:{id:''}
                    }
                    this.tableData = []
                }else{
                    this.saveForm = value
                    this.tableData = value.reasonCodeList
                }
                this.dialogVisible = true
            },
            //选择弹框
            selectDialog(){
                this.seachName = ''
                this.selectVisible = true
                this.selectParamTable = []
                this.seachList()
            },
            handleSelectionChange(val){
                this.selectParamTable = val
            },
            //是否可勾选表格
            getSelectable(row){
                return row.disabled
            },
            //查询参数
            seachList(){
                const selectIds = this.tableData.map(item => item.id)
                const seach = {}
                if(this.seachName){
                    seach['code.LIKE'] = this.seachName
                }
                this.currencyApi.currencyPost(`GeneralController/selectPage?rows=10&page=1&pageKey=${this.pageKey}`,{pageKey:this.pageKey,...seach,'type.EQ':this.pageConfig?.type}).then(res => {
                    this.paramTable = res.data || []
                    if(res.data && res.data.length > 0){
                        this.paramTable.forEach(item => {
                            if(selectIds.includes(item.id)){
                                item.disabled = false
                                this.$refs.selectParams.toggleRowSelection(item)
                            }else{
                               item.disabled = true 
                            }
                        })
                    }
                })
            },
            //确定选择的参数
            confirmSelect(){
                if(this.selectParamTable.length === 0)return this.$message.warning('请选择参数')
                const selectIds = this.tableData.map(item => item.id)
                const list = this.selectParamTable.filter(item => !selectIds.includes(item.id))
                if(list.length === 0)return this.$message.warning('选择参数已存在')
                this.tableData = this.tableData.concat(list)
                this.selectVisible = false
            },
            // seachList(){
            //     const data = this.tableData.find(item => item[this.param] === this.seachName)
            //     if(data)return this.$message.warning('该参数组已存在')
            //     this.currencyApi.currencyPost(`GeneralController/selectPage?rows=10&page=1&pageKey=${this.pageKey}`,{pageKey:this.pageKey,[this.param + '.EQ']:this.seachName,'type.EQ':this.pageConfig?.type}).then(res => {
            //         if(res.data && res.data.length > 0)this.tableData = this.tableData.concat(res.data)
            //         this.seachName = ''
            //     })
            // },
            //删除行
            deleteRow(i){
                this.tableData.splice(i,1)
            },
            saveConfirm(){
                this.$refs.saveForm.validate((valid) => {
                    if(valid){
                        if(this.tableData.length === 0)return this.$message.warning('请选择参数')
                        const data = JSON.parse(JSON.stringify(this.saveForm))
                        data.reasonIds.id = this.tableData.map(item => item.id).join(',')
                        this.currencyApi.currencyPost(`ReasonCodeGroupController/${this.saveForm.id ? 'update' : 'save'}`,{...data,pageKey:this.pageKey,type:this.pageConfig?.type}).then(res => {
                            this.dialogVisible = false
                            this.getList()
                        })
                    }
                });
            }
        },
        mounted(){
            this.pageKey = this.pageConfig && this.pageConfig.type == 1 ? 'a3522867' : '7c326c2c' 
        }
    }
</script>
<style scoped>
.row-form{
    display:flex;
}
</style>