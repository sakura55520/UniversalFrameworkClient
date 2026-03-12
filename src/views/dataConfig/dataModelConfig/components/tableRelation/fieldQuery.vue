<template>
  <!-- <draggable
    class="components-draggable"
    :list="modelSearchConfigs"
    :group="{ name: 'componentsGroup' }"
    animation="300"
    :sort="true"
  > -->
  <div>
    <el-button type="primary" @click="addRelationship">{{
      $t('messages.current_create')
    }}</el-button>
    <hr />

    <!-- :group="{ name: 'tableGroup' }" -->
    <draggable
      class="table-relevancy-draggable"
      :list="draggableList"
      animation="300"
      :sort="true"
      :group="{ name: 'tableGroup' }"
    >
      <!-- <div style="width: 100px; height: 100px">{{ element }}</div> -->
      <template #item="{ element, index }">
        <div>
          <el-card class="box-card">
            <template v-slot:header>
              <div class="clearfix">
                <span>{{ `${$t('messages.pageConfig_relationship')}${index + 1}` }}</span>
                <el-button
                  style="float: right; padding: 3px 0; margin-right: 10px; color: red"
                  type="text"
                  @click="deleteRelationship(index)"
                  >{{ $t('messages.sys_button_Delete') }}
                </el-button>
              </div>
            </template>
            <el-row>
              <el-col :span="3">
                <el-select v-model="element.relevancy" class="inputStyle">
                  <el-option :label="$t('messages.pageConfig_and')" value="AND" />
                  <el-option :label="$t('messages.pageConfig_or')" value="OR" />
                </el-select>
              </el-col>
              <el-col :span="3">
                <el-select default-first-option v-model="element.selectType" class="inputStyle">
                  <el-option :label="$t('messages.pageConfig_select')" value="SELECT" />
                  <el-option :label="$t('messages.pageConfig_custom')" value="CUSTOM" />
                </el-select>
              </el-col>
              <el-col v-if="element.selectType !== 'SELECT'" :span="16">
                <el-input
                  v-if="element.selectType !== 'SELECT'"
                  class="inputStyle"
                  v-model="element.customSql"
                />
              </el-col>
              <el-col v-if="element.selectType === 'SELECT'" :span="9">
                <TableAndFieldSelect
                  :allFields="allFields.filter((f) => f.tableName === element.table.tableName)"
                  :allTables="allTables.filter((f) => selectedTables.has(f.tableName))"
                  v-model:selectTable="element.table"
                  v-model:selectField="element.field"
                ></TableAndFieldSelect>
              </el-col>
              <el-col v-if="element.selectType === 'SELECT'" :span="3">
                <el-select v-model="element.searchCondition" class="inputStyle">
                  <el-option :label="$t('messages.pageConfig_vague')" value="LIKE" />
                  <el-option :label="$t('messages.pageConfig_accurate')" value="EQ" />
                  <el-option :label="$t('messages.pageConfig_notEqual')" value="NE" />
                  <el-option :label="$t('messages.pageConfig_in')" value="IN" />
                  <el-option :label="$t('messages.pageConfig_greaterEqual')" value="GE" />
                  <el-option :label="$t('messages.pageConfig_lessEqual')" value="LE" />
                  <el-option :label="$t('messages.pageConfig_greater')" value="GT" />
                  <el-option :label="$t('messages.pageConfig_less')" value="LT" />
                </el-select>
              </el-col>
              <el-col v-if="element.selectType === 'SELECT'" :span="6">
                <el-input v-model="element.searchValue" class="inputStyle" />
              </el-col>
            </el-row>
          </el-card>
        </div>
      </template>
    </draggable>
  </div>
  <!-- </draggable> -->
</template>
<script setup>
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'
import { computed } from 'vue'

const defaultRelevancy = {
  table: {},
  field: {},
  relevancy: 'AND',
  condition: 'EQ',
  selectType: 'SELECT',
  searchValue: '',
  customSql: '',
}

// export default {
//   name: 'fieldQuery',
//   components: {
//     TableAndFieldSelect,
//     draggable,
//   },
const props = defineProps({
  modelTables: {
    type: Array,
    require: true,
  },
  modelSearchConfigs: {
    type: Array,
    require: true,
  },
  allTables: {
    type: Array,
    require: true,
  },
  allFields: {
    type: Array,
    require: true,
  },
})
// computed: {
const selectedTables = computed(() => {
  const tables = new Set()
  props.modelTables.forEach((item) => {
    tables.add(item.tableName)
  })
  return tables
})
const emit = ['updateModelSearchConfigs']
const draggableList = computed({
  get() {
    const temp = props.modelSearchConfigs
    temp.forEach((el) => {
      if (!el.table) {
        el.table = {}
      }
    })
    return temp
  },
  set(val) {
    emit('updateModelSearchConfigs', val)
  },
})
// }
// methods: {
function addRelationship() {
  draggableList.value.push(cloneDeep(defaultRelevancy))
  console.log('test123', draggableList)
}
function deleteRelationship(i) {
  draggableList.value.splice(i, 1)
}
//删除条件
function deleteItem(table, fieldIndex) {
  table.fieldRelevancies.splice(fieldIndex, 1)
}
//添加条件
function addItem(item, i) {
  item.fieldRelevancies.push({
    relevancy: 'AND',
    condition: 'EQ',
    selectType: 'SELECT',
    searchValue: '',
    customSql: '',
  })
  // const {relevancy, tableFieldId, searchCondition} = item
  // if (!!relevancy && !!tableFieldId && !!searchCondition) {
  //   this.modelmodelSearchConfigs.push(this.getInitCondition())
  // } else {
  // this.$message.warning(this.$t('messages.pageConfig_tip7'))
  // }
}
// },
// }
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
.inputStyle {
  min-width: 100px;
  max-width: 200px;
}
</style>
