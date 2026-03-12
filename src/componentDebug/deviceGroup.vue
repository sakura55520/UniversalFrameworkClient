<template>
    <el-dialog v-model="dialogVisible" :title="`${saveForm.id ? '修改' :'新增'}`" width="800px" destroy-on-close>
        <el-form :model="saveForm" ref="saveForm" :rules="rules" label-width="120px">
            <el-form-item label='设备组名称' prop="equipmentGroupName">
                <el-input v-model="saveForm.equipmentGroupName" />
            </el-form-item>
            <el-form-item label='描述'>
                <el-input v-model="saveForm.equipmentGroupDesc" />
            </el-form-item>
            <el-form-item label='设备列表' prop="equipments">
                <div class="row-form">
                    <span>{{tableData.length}}参数</span>
                    <el-input v-model="seachName" style="width:540px;margin:0 10px">
                        <template #prepend>
                        <el-select v-model="param" placeholder="Select" style="width: 115px">
                            <el-option label="设备名称" value="parameterName" />
                        </el-select>
                    </template>
                    </el-input>
                    <el-button type="primary" @click="seachList"><el-icon><Plus/></el-icon></el-button>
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
                    <el-table-column label="设备名称" prop="eqpName" min-width="200"></el-table-column>
                    <el-table-column :label="$t('messages.EquipmentCode_i18')" prop="eqpNumber" min-width="200"></el-table-column>
                    <el-table-column :label="$t('messages.current__operate')" min-width="80">
                        <template #default={row,index}>
                            <el-button type="danger" link @click="deleteRow(index)"><el-icon><Delete/></el-icon></el-button>
                        </template>
                    </el-table-column>
                    </el-table>
            </el-form-item>
        </el-form>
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
                    equipmentGroupName:'',
                    equipmentGroupDesc:'',
                    equipmentList:[],
                    equipments:{id:''}
                },
                dialogVisible:false,
                tableData:[],
                seachName:'',
                param:'parameterName',
                unitMap:[],
                sampleLocationMap:[],
                paramRuleMap:[],
                rules:{
                    equipmentGroupName: [{ required: true, message: '必填项', trigger: 'blur' }],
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
                        equipmentGroupName:'',
                        equipmentGroupDesc:'',
                        equipmentList:[],
                        equipments:{id:''}
                    }
                    this.tableData = []
                }else{
                    this.saveForm = value
                    this.tableData = value.equipmentList
                }
                this.dialogVisible = true
            },
            //查询工艺参数
            seachList(){
                const selectIds = this.tableData.map(item => item.id)
                this.currencyApi.currencyPost(`/core/equipment/eqp/devices?eqpNumber=${this.seachName}`).then(res => {
                    if(res.data && res.data.length > 0){
                        const list = res.data.filter(item => !selectIds.includes(item.id))
                        if(list.length === 0)return this.$message.warning('该设备已存在')
                        this.tableData = this.tableData.concat(list)
                    }
                    this.seachName = ''
                })
            },
            //删除行
            deleteRow(i){
                this.tableData.splice(i,1)
            },
            saveConfirm(){
                this.$refs.saveForm.validate((valid) => {
                    if(valid){
                        if(this.tableData.length === 0)return this.$message.warning('请选择设备')
                        const data = JSON.parse(JSON.stringify(this.saveForm))
                        data.equipments.id = this.tableData.map(item => item.id).join(',')
                        this.currencyApi.currencyPost(`CoreEquipmentGroupController/${this.saveForm.id ? 'update' : 'save'}`,{...data,pageKey:'param','paramGroupCat':this.pageConfig?.paramGroupCat}).then(res => {
                            this.dialogVisible = false
                            this.getList()
                        })
                    }
                });
            }
        }
    }
</script>
<style scoped>
.row-form{
    display:flex;
}
</style>