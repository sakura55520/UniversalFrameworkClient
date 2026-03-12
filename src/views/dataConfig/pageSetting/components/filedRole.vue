<template>
  <draggable
    class="components-draggable"
    :list="pageTemp.searchConfigVOS"
    :group="{ name: 'componentsGroup' }"
    animation="300"
    :sort="true"
  >
    <div style="display: flex" v-for="(item, i) in pageTemp.searchConfigVOS" :key="i">
      <el-select v-model="item.relevancy" size="small">
        <el-option :label="$t('messages.pageConfig_and')" :value="0" />
        <el-option :label="$t('messages.pageConfig_or')" :value="1" />
      </el-select>
      <el-select
        v-model="item.entityName"
        size="small"
        @change="
          () => {
            ;(item.entityField = ''), (item.searchCondition = '')
          }
        "
      >
        <el-option :value="fitem" v-for="fitem in entityTableList" :key="fitem" />
      </el-select>
      <el-select v-model="item.entityField" size="small">
        <el-option
          :label="fitem.valueName"
          :value="fitem.tableField"
          v-for="fitem in allField.filter((t) => t.entityTable == item.entityName)"
          :key="fitem.id"
        />
      </el-select>
      <el-select v-model="item.searchCondition" size="small">
        <el-option :label="$t('messages.pageConfig_vague')" value="LIKE" />
        <el-option :label="$t('messages.pageConfig_accurate')" value="EQ" />
        <el-option :label="$t('messages.pageConfig_notEqual')" value="NE" />
        <el-option :label="$t('messages.pageConfig_in')" value="IN" />
        <el-option :label="$t('messages.pageConfig_greaterEqual')" value="GE" />
        <el-option :label="$t('messages.pageConfig_lessEqual')" value="LE" />
        <el-option :label="$t('messages.pageConfig_greater')" value="GT" />
        <el-option :label="$t('messages.pageConfig_less')" value="LT" />
      </el-select>
      <el-input v-model="item.searchValue" size="small" />
      <div style="display: flex; width: 206px">
        <el-button type="danger" size="small" icon="el-icon-delete" round @click="deleteItem(i)" />
        <el-button
          type="primary"
          size="small"
          v-if="i === pageTemp.searchConfigVOS.length - 1"
          icon="el-icon-plus"
          round
          @click="addItem(item, i)"
        />
      </div>
    </div>
  </draggable>
</template>
<script>
import draggable from 'vuedraggable'
export default {
  name: 'filedRole',
  components: {
    draggable,
  },
  props: {
    pageTemp: {
      type: Object,
      require: true,
    },
    allField: {
      type: Array,
    },
  },
  computed: {
    entityTableList() {
      return Array.from(new Set(this.allField.map((item) => item.entityTable)))
    },
  },
  watch: {
    allField: {
      deep: true,
      immediate: true,
      handler(val) {
        this.ruleEntityField(val)
      },
    },
  },
  methods: {
    //新增初始化
    initData() {
      if (!this.pageTemp.searchConfigVOS || this.pageTemp.searchConfigVOS.length === 0) {
        this.$set(this.pageTemp, 'searchConfigVOS', [this.getInitCondition()])
      }
    },
    //字段变化时去除取消的字段
    ruleEntityField(val) {
      if (val.length === 0) return
      const list = []
      if (!this.pageTemp.searchConfigVOS) return
      this.pageTemp.searchConfigVOS.forEach((element) => {
        const data = this.allField.find((item) => item.tableField === element.entityField)
        if (data) list.push(element)
      })
      this.pageTemp.searchConfigVOS = list
    },
    //获取条件初始化数据
    getInitCondition() {
      return {
        entityName: '', //实体对象
        entityField: '', //实体字段
        fieldType: '', //字段类型
        searchCondition: '', //筛选条件
        searchValue: '', //筛选值
        searchType: 1,
        relevancy: null, //关联关系 0：且，1：或，null：只有一个条件无需填写
        orders: 1, //关联顺序
      }
    },
    //删除条件
    deleteItem(i) {
      if (this.pageTemp.searchConfigVOS.length === 1) {
        this.pageTemp.searchConfigVOS = [this.getInitCondition()]
      } else {
        this.pageTemp.searchConfigVOS.splice(i, 1)
      }
    },
    //添加条件
    addItem(item, i) {
      const { relevancy, entityField, searchCondition } = item
      const bol = i === 0 ? true : !!relevancy || relevancy == 0
      if (bol && !!entityField && !!searchCondition) {
        this.pageTemp.searchConfigVOS.push(this.getInitCondition())
      } else {
        this.$message.warning(this.$t('messages.pageConfig_tip7'))
      }
    },
  },
}
</script>
<style scoped>
.main_collapse {
  padding: 10px;
  border: 1px solid #ebebeb;
}
.title {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  line-height: 40px;
  /* font-size: 20px; */
}
</style>
