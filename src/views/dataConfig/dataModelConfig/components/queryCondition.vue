<template>
  <draggable
    class="components-draggable"
    :list="modelSearchConfigs"
    :group="{ name: 'componentsGroup' }"
    animation="300"
    :sort="true"
  >
    <div style="display: flex" v-for="(item, i) in modelSearchConfigs" :key="i">
      <el-select v-model="item.conditionType" size="small">
        <el-option :label="$t('messages.pageConfig_select')" value="SELECT" />
        <el-option :label="$t('messages.pageConfig_custom')" value="CUSTOM" />
      </el-select>
      <el-select v-show="item.conditionType === 'SELECT'" v-model="item.relevancy" size="small">
        <el-option :label="$t('messages.pageConfig_and')" value="AND" />
        <el-option :label="$t('messages.pageConfig_or')" value="OR" />
      </el-select>
      <TableAndFieldSelect
        :allFields="allFields.filter((f) => f.tableName === tableRelevancies[i].tableTwo.tableName)"
        :allTables="allTables.filter((f) => f.tableName === tableRelevancies[i].tableTwo.tableName)"
        :selectTable="tableRelevancies[i].tableTwo"
        v-model:selectField="tableRelevancies[i].fieldRelevancies[di].fieldTwo"
      ></TableAndFieldSelect>
      <el-select
        v-show="item.conditionType === 'SELECT'"
        v-model="item.tableFieldId"
        size="small"
        style="width: 100%"
      >
        <el-option
          :label="toTableFieldName(fitem)"
          :value="fitem.id"
          v-for="fitem in selectFields"
          :key="fitem.id"
        />
      </el-select>
      <el-select
        v-show="item.conditionType === 'SELECT'"
        v-model="item.searchCondition"
        size="small"
      >
        <el-option :label="$t('messages.pageConfig_vague')" value="LIKE" />
        <el-option :label="$t('messages.pageConfig_accurate')" value="EQ" />
        <el-option :label="$t('messages.pageConfig_notEqual')" value="NE" />
        <el-option :label="$t('messages.pageConfig_in')" value="IN" />
        <el-option :label="$t('messages.pageConfig_greaterEqual')" value="GE" />
        <el-option :label="$t('messages.pageConfig_lessEqual')" value="LE" />
        <el-option :label="$t('messages.pageConfig_greater')" value="GT" />
        <el-option :label="$t('messages.pageConfig_less')" value="LT" />
      </el-select>
      <el-input v-show="item.conditionType === 'SELECT'" v-model="item.searchValue" size="small" />
      <el-input v-show="item.conditionType !== 'SELECT'" v-model="item.customSql" size="small" />
      <div style="display: flex; width: 206px">
        <el-button type="danger" size="mini" icon="el-icon-delete" round @click="deleteItem(i)" />
        <el-button
          type="primary"
          size="mini"
          v-if="i === modelSearchConfigs.length - 1"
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
import { toTableFieldName } from '@/api/dataConfig/dataModelStruct'
import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'

export default {
  name: 'queryCondition',
  components: {
    TableAndFieldSelect,
    draggable,
  },
  props: {
    allTables: {
      type: Array,
      require: true,
    },
    allFields: {
      type: Array,
      require: true,
    },
    modelTemp: {
      type: Object,
      require: true,
    },
    selectTableFields: {
      type: Map,
      require: true,
    },
    selectFields: {
      type: Array,
      require: true,
    },
    modelSearchConfigs: {
      type: Array,
      require: true,
    },
  },
  computed: {},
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
    toTableFieldName,
    init() {
      if (!!this.modelSearchConfigs) {
        this.modelSearchConfigs.push(this.getInitCondition())
      }
    },
    //字段变化时去除取消的字段
    ruleEntityField(val) {
      if (val === undefined) return
      if (val.length === 0) return
      const list = []
      if (!this.modelSearchConfigs) return
      this.modelSearchConfigs.forEach((element) => {
        const data = this.selectTableFields.find((item) => item.tableField === element.entityField)
        if (data) list.push(element)
      })
      this.modelSearchConfigs = list
    },
    //获取条件初始化数据
    getInitCondition() {
      return {
        conditionType: 'SELECT',
        tableFieldId: null,
        searchCondition: '', //筛选条件
        searchValue: '', //筛选值
        relevancy: null, //关联关系
        customSql: '', //关联的SQL
      }
    },
    //删除条件
    deleteItem(i) {
      if (this.modelSearchConfigs.length === 1) {
        this.modelSearchConfigs = [this.getInitCondition()]
      } else {
        this.modelSearchConfigs.splice(i, 1)
      }
    },
    //添加条件
    addItem(item, i) {
      const { relevancy, tableFieldId, searchCondition } = item
      if (!!relevancy && !!tableFieldId && !!searchCondition) {
        this.modelSearchConfigs.push(this.getInitCondition())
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
