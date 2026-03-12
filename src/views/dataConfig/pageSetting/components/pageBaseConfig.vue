<!--基础信息配置-->
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="$t('messages.pageBaseConfig_moreConfig')"
    append-to-body
    :show-close="false"
    width="1200px"
  >
    <el-form
      ref="dataFormRef"
      :model="pageTemp.pageBaseConfig"
      inline
      label-position="left"
      v-if="pageTemp.pageBaseConfig"
    >
      <el-form-item :label="$t('messages.current_create')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.create"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.CreatePermission_i18')" v-if="pageTemp.pageBaseConfig.create">
        <el-input v-model="pageTemp.pageBaseConfig.createPermission"/>
      </el-form-item>
      <el-form-item :label="$t('messages.current_update')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.edit"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.EditPermission_i18')" v-if="pageTemp.pageBaseConfig.edit">
        <el-input v-model="pageTemp.pageBaseConfig.editPermission"/>
      </el-form-item>
      <el-form-item :label="$t('messages.sys_button_Delete')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.delete"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.DeletePermission_i18')" v-if="pageTemp.pageBaseConfig.delete">
        <el-input v-model="pageTemp.pageBaseConfig.deletePermission"/>
      </el-form-item>
      <el-form-item :label="$t('messages.current_detail')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.detail"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.sys_button_Export')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.exportExcel"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.ExportAddress_i18')" v-if="pageTemp.pageBaseConfig.exportExcel">
        <el-input
          v-model="pageTemp.pageBaseConfig.exportUrl"
          :placeholder="$t('messages.ExportExcelTip_i18')"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.ImportButtonText_i18')" v-if="pageTemp.pageBaseConfig.exportExcel">
        <el-input
          v-model="pageTemp.pageBaseConfig.importButtonText"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.pageConfig_kanbanSystem')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.board"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.current_import')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.importExcel"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.ImportAddress_i18')" v-if="pageTemp.pageBaseConfig.importExcel">
        <el-input
          v-model="pageTemp.pageBaseConfig.importExcelUrl"
          :placeholder="$t('messages.ExportExcelTip_i18')"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.ExportButtonText_i18')" v-if="pageTemp.pageBaseConfig.exportExcel">
        <el-input
          v-model="pageTemp.pageBaseConfig.exportButtonText"
        />
      </el-form-item>
      <el-form-item :label="$t('messages.pageConfig_baseFrameWidth')">
        <el-switch
          v-model="pageTemp.pageBaseConfig.fullscreen"
          active-color="#13ce66"
          inactive-color="#dcdfe6"
          active-text="全屏"
          style="margin-right: 20px"
        />
        <el-input-number
          v-model="pageTemp.pageBaseConfig.dialogWidth"
          :disabled="pageTemp.pageBaseConfig.fullscreen"
          :min="0"
        />
      </el-form-item>
      <!-- <br/> -->
      <el-form-item :label="$t('messages.pageConfig_tableOperationWidth')">
        <el-input-number v-model="pageTemp.pageBaseConfig.operationWidth" :min="0" />
      </el-form-item>
      <!-- <br/> -->
      <h3 class="title">{{ $t('messages.pageConfig_insertComponentConfig') }}</h3>
      <el-form-item :label="$t('messages.pageConfig_assembly')">
        <el-tag
          :key="item.value"
          v-for="(item, i) in pageTemp.pageBaseConfig.customComponentList"
          closable
          :disable-transitions="false"
          @close="handleClose(i)"
        >
          {{ `${item.name}_${item.componentKey}` }}
        </el-tag>
        <template v-if="inputVisible">
          <span>{{ $t('messages.pageConfig_name') }}</span>
          <el-input
            class="input-new-tag"
            v-model="item.name"
            ref="saveTagInput"
            size="small"
            @keyup.enter.native="handleInputConfirm"
            @blur="handleInputConfirm"
          >
          </el-input>
          <span>key</span>
          <el-input
            class="input-new-tag"
            v-if="inputVisible"
            v-model="item.componentKey"
            ref="saveTagInput"
            size="small"
            @keyup.enter.native="handleInputConfirm"
            @blur="handleInputConfirm"
          >
          </el-input>
        </template>
        <el-button v-if="!inputVisible" class="button-new-tag" size="small" @click="showInput"
          >+ New Tag</el-button
        >
      </el-form-item>
      <h3 class="title">{{ $t('messages.pageConfig_insertButtonConfig') }}</h3>
      <el-row>
        <el-button
          type="primary"
          v-if="pageTemp.pageBaseConfig.pageButtonConfigList.length === 0"
          size="small"
          round
          @click="addItem()"
        >
          <el-icon><Plus /></el-icon>
        </el-button>
        <div
          v-for="(item, i) in pageTemp.pageBaseConfig.pageButtonConfigList"
          :key="i"
          style="display: flex; align-items: center"
        >
          <el-col :span="5">
            <el-form-item
              label="code"
              :prop="'pageButtonConfigList.' + i + '.code'"
              :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
            >
              <el-input v-model="item.code"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item
              :label="$t('messages.pageConfig_buttonPosition')"
              :prop="'pageButtonConfigList.' + i + '.position'"
              :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
            >
              <el-select v-model="item.position" style="width: 150px">
                <el-option :label="$t('messages.pageConfig_tableOperation')" value="table" />
                <el-option :label="$t('messages.pageConfig_tableTop')" value="tableTop" />
                <el-option :label="$t('messages.pageConfig_seachRight')" value="seach" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item
              :label="$t('messages.pageConfig_displayText')"
              :prop="'pageButtonConfigList.' + i + '.text'"
              :rules="[{ required: true, message: $t('messages.current_required'), trigger: 'blur' }]"
            >
              <el-input v-model="item.text"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item :label="$t('messages.pageBaseConfig_buttonType')">
              <el-select v-model="item.type" style="width: 150px">
                <el-option :label="$t('messages.pageBaseConfig_none')" value="none" />
                <el-option :label="$t('messages.pageBaseConfig_text')" value="text" />
                <el-option :label="$t('messages.pageBaseConfig_primary')" value="primary" />
                <el-option :label="$t('messages.pageBaseConfig_success')" value="success" />
                <el-option :label="$t('messages.pageBaseConfig_info')" value="info" />
                <el-option :label="$t('messages.pageBaseConfig_warning')" value="warning" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-button type="danger" size="small" round @click="deleteItem(i)"
              ><el-icon><Delete /></el-icon
            ></el-button>
            <el-button
              type="primary"
              v-if="i === pageTemp.pageBaseConfig.pageButtonConfigList.length - 1"
              size="small"
              round
              @click="addItem()"
            >
              <el-icon><Plus /></el-icon>
            </el-button>
          </el-col>
        </div>
      </el-row>
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveConfirm()">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup>
import { cloneDeep } from 'lodash-es'
import { computed, ref } from 'vue'
import { Plus } from '@element-plus/icons-vue'
// export default{
//   name:'pageBaseConfig',

const props = defineProps({
  dialogBaseVisible: {
    type: Boolean,
    require: true,
  },
  pageTemp: {
    type: Object,
    require: true,
  },
})
// data(){
//   return{
const dataFormRef = ref(null)
const inputVisible = ref(false)
const item = ref({
  name: '',
  componentKey: '',
})
//   }
// },
const emit = defineEmits(['update:dialogBaseVisible'])
const dialogVisible = computed({
  get() {
    return props.dialogBaseVisible
  },
  set(visible) {
    emit('update:dialogBaseVisible', visible)
  },
})
// methods:{
function handleClose(i) {
  props.pageTemp.pageBaseConfig.customComponentList.splice(i, 1)
}
function handleInputConfirm() {
  if (item.value.componentKey && item.value.name) {
    props.pageTemp.pageBaseConfig.customComponentList.push(cloneDeep(item.value))
    inputVisible.value = false
  }
}
function showInput() {
  inputVisible.value = true
  item.value = {
    name: '',
    componentKey: '',
  }
}
//删除按钮配置
function deleteItem(i) {
  props.pageTemp.pageBaseConfig.pageButtonConfigList.splice(i, 1)
}
//增加按钮配置
function addItem() {
  props.pageTemp.pageBaseConfig.pageButtonConfigList.push({
    position: '',
    text: '',
    type: 'text',
  })
}
function saveConfirm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      dialogVisible.value = false
    }
  })
}
//   }
// }
</script>
<style scoped lang="less">
.title {
  color: #66b1ff;
}
</style>
