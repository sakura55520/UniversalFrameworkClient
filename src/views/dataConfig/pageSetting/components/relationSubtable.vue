<template>
  <el-dialog v-model="dialogFromVisible" title="子表关联配置" :show-close="false" width="700px">
    <el-form :model="formData" ref="dataForm" inline>
      <el-row>
        <el-form-item
          :label="$t('messages.pageConfig_pageAssociation')"
          prop="childPageKey"
          style="width: 100%;"
          :rules="[
            { required: true, message: $t('messages.common_necessaryInput'), trigger: 'blur' },
          ]"
        >
          <el-col :span="4" style="text-align: center">
            {{ formData.pageTitle }}
          </el-col>
          <el-col :span="4">
            {{ $t('messages.pageConfig_relation') }}
          </el-col>
          <el-col :span="10">
            <el-select
              v-model="formData.childPageKey"
              @change="getChildrenFiledList(childrenFiledList)"
            >
              <el-option
                :label="item.pageTitle"
                :value="item.pageKey"
                v-for="item in pageList"
                :key="item.id"
              />
            </el-select>
          </el-col>
        </el-form-item>
      </el-row>
      <!-- <el-row> -->
      <h3 class="title">{{ $t('messages.pageConfig_conditionalRelation') }}</h3>
      <div class="main-card" v-for="(fieldItem, i) in formData.fields" :key="i">
        <!-- <el-col :span="11"> -->
        <el-form-item
          :prop="'fields.' + i + '.mainPageFieldKey'"
          :rules="[
            {
              required: true,
              message: $t('messages.common_necessaryInput'),
              trigger: 'change',
            },
          ]"
          :key="`${i}mainPageFieldKey`"
        >
          <!-- <el-form-item :rules="[{ required: true, message: $t('messages.common_necessaryInput'), trigger: 'blur' }]"> -->
          <el-select v-model="fieldItem.mainPageFieldKey" style="width: 200px">
            <el-option
              :label="fItem.fieldKey"
              :value="fItem.fieldKey"
              v-for="(fItem, fi) in mainFiledList"
              :key="fi"
            />
          </el-select>
          {{ $t('messages.pageConfig_equal') }}
        </el-form-item>
        <!-- </el-col> -->
        <!-- <el-col :span="13"> -->
        <el-form-item
          :prop="'fields.' + i + '.childPageFieldKey'"
          :rules="[
            {
              required: true,
              message: $t('messages.common_necessaryInput'),
              trigger: 'change',
            },
          ]"
          :key="`${i}childPageFieldKey`"
        >
          <!-- <el-form-item :rules="[{ required: true, message: $t('messages.common_necessaryInput'), trigger: 'blur' }]"> -->
          <el-select v-model="fieldItem.childPageFieldKey" style="width: 200px" filterable>
            <el-option
              :label="fItem.fieldKey"
              :value="fItem.fieldKey"
              v-for="(fItem, fi) in childrenFiledList"
              :key="fi"
            />
          </el-select>
          <el-button
            type="danger"
            v-if="formData.fields.length !== 1"
            size="small"
            icon="el-icon-delete"
            round
            @click="deleteItem(i)"
          />
          <el-button
            type="primary"
            v-if="i === formData.fields.length - 1"
            size="small"
            round
            @click="addItem()"
            ><el-icon><Plus /></el-icon
          ></el-button>
        </el-form-item>
        <!-- </el-col> -->
      </div>
      <!-- </el-row> -->
    </el-form>
    <template v-slot:footer>
      <div class="dialog-footer">
        <el-button @click="dialogFromVisible = false">{{ $t('messages.current_close') }}</el-button>
        <el-button type="primary" @click="saveConfirm">{{
          $t('messages.current_confirm')
        }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
import * as Api from '@/api/dataConfig/pageSetting'
export default {
  name: 'RelationSubtable',
  props: {
    dialogVisible: {
      type: Boolean,
      require: true,
    },
    row: {
      type: Object,
      require: true,
    },
  },
  data() {
    return {
      formData: {
        childPageKey: '',
        homePageKey: '',
        pageTitle: '',
        fields: [],
      },
      mainPageData: {},
      mainFiledList: [],
      childrenFiledList: [],
      pageList: [], //所有除自己本身外的页面
    }
  },
  computed: {
    dialogFromVisible: {
      get() {
        return this.dialogVisible
      },
      set(visible) {
        this.$emit('update:dialogVisible', visible)
      },
    },
  },
  watch: {
    dialogFromVisible: {
      handler(val) {
        if (this.dialogFromVisible) {
          this.init()
        }
      },
      deep: true,
      immediate: true,
    },
  },
  methods: {
    init() {
      // 获取系统中所有的页面
      Api.listAll({ 'page_key.NOTIN': this.row.pageKey, 'page_type.NOTIN': 2 }).then((res) => {
        this.pageList = res.data
      })
      // 赋值主页面pageKey
      this.formData.mainPageKey = this.row.pageKey
      this.mainFiledList = this.row.modelFields
      // 如果已经绑定了子页面，则回显
      if (this.row.childPage && this.row.childPage.childPageKey) {
        this.formData.childPageKey = this.row.childPage.childPageKey
        this.formData.fields = this.row.childPage.fields
        // 获取子页面字段
        // this.getPageDataByPageKey(this.formData.childPageKey, 'childrenFiledList')
        if (this.formData.fields.length === 0) this.formData.fields = [this.getFiledConfigInit()]
        // 获取子页面字段
        this.getPageDataByPageKey(this.formData.childPageKey, 'childrenFiledList')
      }
      this.getPageDataByPageKey(this.formData.mainPageKey, 'mainFiledList')
      this.formData.fields.length === 0 && this.addItem()
      // this.formData.homePageKey = this.row.pageKey
      // this.getPageDataByPageKey(this.row.pageKey,'mainFiledList')
    },
    //初始化数据
    initData() {
      this.formData.pageFieldRelevancyConfigVOS = [this.getFiledConfigInit()]
    },
    //获取一条初始化数据
    getFiledConfigInit() {
      return {
        homeField: '',
        childField: '',
      }
    },
    //获取子表filedList
    getChildrenFiledList() {
      this.$confirm(this.$t('messages.pageConfig_tip13'), this.$t('messages.current_message_box'), {
        confirmButtonText: this.$t('messages.current_confirm'),
        cancelButtonText: this.$t('messages.current_close'),
        type: 'warning',
      }).then(() => {
        // this.initData()
        this.getPageDataByPageKey(this.formData.childPageKey, 'childrenFiledList')
      })
    },
    //获取pakekey对应数据
    getPageDataByPageKey(pageKey, keyName) {
      if (!pageKey) return
      Api.getFieldsByPageKeyAsync({ pageKey: pageKey }).then((res) => {
        // this._data[keyName] = res.data
        this[keyName] = res.data
      })
    },
    // getPageDataByPageKey(pageKey,field){
    //   Api.findPageConfigByPageKey(
    //     {
    //       pageKey
    //     }
    //   ).then(res => {
    //     const {fieldConfigVOS} = res.data
    //     this._data[field] = fieldConfigVOS
    //     if(pageKey === this.row.pageKey){
    //       this.mainPageData = res.data
    //       if(!this.mainPageData.pageRelevancyConfigVO || this.mainPageData.pageRelevancyConfigVO.pageFieldRelevancyConfigVOS.length === 0){
    //         this.formData = {
    //           homePageKey:this.row.pageKey,
    //           childPageKey:'',
    //           pageFieldRelevancyConfigVOS:[this.getFiledConfigInit()]
    //         }
    //       }else{
    //         this.formData = this.mainPageData.pageRelevancyConfigVO
    //       }
    //       this.formData.pageTitle = this.row.pageTitle
    //       if(this.formData.childPageKey)this.getPageDataByPageKey(this.formData.childPageKey,'childrenFiledList')
    //     }
    //   })
    // },
    //删除一条关系
    deleteItem(i) {
      this.formData.fields.splice(i, 1)
    },
    //新增一条关系
    addItem() {
      this.formData.fields.push(this.getFiledConfigInit())
    },
    //获取未选择的字段
    getFItem(list, tableField, field) {
      const filedList = this.formData.fields.map((item) => item[field])
      return list.filter(
        (item) => item.tableField === tableField || !filedList.includes(item.tableField),
      )
    },
    saveConfirm() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          // this.mainPageData.pageRelevancyConfigVO = this.formData
          // Api.update(this.formData).then(res => {
          Api.addTabelRelation(this.formData).then((res) => {
            this.$message.success(this.$t('messages.pageConfig_associationSuccess'))
            this.$emit('getList')
            this.dialogFromVisible = false
          })
        }
      })
    },
  },
}
</script>
<style scoped lang="less">
.title {
  color: #66b1ff;
}
.editDialog {
  position: absolute;
  right: 0px;
  top: 20px;
}
.box-card {
  .main-card {
    margin-bottom: 10px;
    border-bottom: #66b1ff 1px solid;
  }
}
</style>
