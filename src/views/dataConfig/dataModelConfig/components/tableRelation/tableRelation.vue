<template>
  <!-- <draggable
    class="components-draggable"
    :list="tableRelevancies"
    :group="{ name: 'componentsGroup' }"
    animation="300"
    :sort="true"
  > -->
  <el-button type="primary" @click="addRelationship">{{ $t('messages.current_create') }}</el-button>
  <!--    <el-button type="warning" @click="debug()">调试</el-button>-->
  <hr />

  <!-- <draggable
    class="table-relevancy-draggable"
    :list="tableRelevancies"
    :group="{ name: 'tableGroup' }"
    animation="300"
    :sort="true"
  >
    <template #item="{ element, index }"> -->
  <div v-for="(singleItem, singleIndex) in tableRelevancies" :key="singleIndex">
    <el-card class="box-card">
      <template v-slot:header>
        <div class="clearfix">
          <span>{{ `${$t('messages.pageConfig_relationship')}${singleIndex + 1}` }}</span>
          <el-button
            style="float: right; padding: 3px 0; margin-right: 10px; color: red"
            type="text"
            @click="deleteRelationship(singleIndex)"
            >{{ $t('messages.sys_button_Delete') }}
          </el-button>
        </div>
      </template>
      <div class="detail-card">
        <el-form-item :label="$t('messages.pageConfig_tableRelationship')" label-width="100px">
          <el-select
            v-model="singleItem.tableOne"
            value-key="tableName"
            @change="ruleTable('left', singleIndex)"
            class="inputStyle"
          >
            <el-option
              :value="table"
              v-for="table in modelTables"
              :label="table.tableName"
              :key="table.tableName"
            />
          </el-select>
          <el-select v-model="singleItem.joinType" class="inputStyle">
            <el-option :label="$t('messages.pageConfig_leftConnection')" value="LEFT JOIN" />
            <el-option :label="$t('messages.pageConfig_rightConnection')" value="RIGHT JOIN" />
          </el-select>
          <el-select
            v-model="singleItem.tableTwo"
            value-key="tableName"
            @change="ruleTable('right', singleIndex)"
            class="inputStyle"
          >
            <el-option
              :value="table"
              v-for="table in modelTables"
              :label="table.tableName"
              :key="table.tableName"
            />
          </el-select>
        </el-form-item>
      </div>

      <draggable
        class="field-relevancy-draggable"
        :list="singleItem.fieldRelevancies"
        :group="{ name: 'filedGroup' }"
        animation="300"
        :sort="true"
      >
        <template #item="{ element, index }">
          <div class="main-card">
            <el-form-item
              :label="$t('messages.pageConfig_conditionalRelation')"
              label-width="100px"
            >
              <el-row>
                <el-col :span="2">
                  <el-select default-first-option v-model="element.condition" style="width: 70px">
                    <el-option :label="$t('messages.pageConfig_and')" value="AND" />
                  </el-select>
                </el-col>
                <el-col :span="9">
                  <TableAndFieldSelect
                    :allFields="
                      allFields.filter((f) => f.tableName === singleItem.tableOne.tableName)
                    "
                    :allTables="
                      allTables.filter((f) => f.tableName === singleItem.tableOne.tableName)
                    "
                    :selectTable="singleItem.tableOne"
                    v-model:selectField="element.fieldOne"
                  ></TableAndFieldSelect>
                </el-col>
                <el-col :span="2">
                  <el-select
                    default-first-option
                    v-model="element.dataCondition"
                    style="width: 100px"
                  >
                    <el-option :label="$t('messages.pageConfig_equal')" value="EQ" />
                  </el-select>
                </el-col>
                <el-col :span="9">
                  <TableAndFieldSelect
                    :allFields="
                      allFields.filter((f) => f.tableName === singleItem.tableTwo.tableName)
                    "
                    :allTables="
                      allTables.filter((f) => f.tableName === singleItem.tableTwo.tableName)
                    "
                    :selectTable="singleItem.tableTwo"
                    v-model:selectField="element.fieldTwo"
                  ></TableAndFieldSelect>
                </el-col>
                <el-col :span="1">
                  <el-button
                    v-if="index > 0"
                    type="danger"
                    size="mini"
                    circle
                    round
                    @click="deleteItem(singleItem, index)"
                    ><el-icon><Delete /></el-icon
                  ></el-button>
                </el-col>
                <el-col :span="1">
                  <el-button
                    circle
                    type="primary"
                    size="mini"
                    round
                    @click="addItem(singleItem, index)"
                    ><el-icon><Plus /></el-icon
                  ></el-button>
                </el-col>
              </el-row>
            </el-form-item>
          </div>
        </template>
      </draggable>
    </el-card>
  </div>
  <!-- </template>
  </draggable> -->
  <!-- </draggable> -->
</template>
<script>
/**
 * allFields: {
 *       type: Array,
 *       require: true
 *     },
 *     allTables: {
 *       type: Array,
 *       require: true
 *     },
 *     selectTable: {
 *       type: Object,
 *       require: true,
 *       default: {},
 *     },
 *     selectField: {
 *       type: Object,
 *       require: true,
 *       default: {},
 *     }
 * */
import draggable from 'vuedraggable'
import { cloneDeep } from 'lodash-es'
import TableAndFieldSelect from '@/views/dataConfig/dataModelConfig/components/tableRelation/tableAndFieldSelect.vue'

const defaultRelevancy = {
  tableOne: {},
  tableTwo: {},

  joinType: 'LEFT JOIN',
  fieldRelevancies: [
    {
      condition: 'AND',
      dataCondition: 'EQ',
    },
  ],
}

export default {
  name: 'tableRelation',
  components: {
    TableAndFieldSelect,
    draggable,
  },
  props: {
    modelTables: {
      type: Array,
      require: true,
    },
    tableRelevancies: {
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
  },
  computed: {},
  watch: {
    allField: {
      deep: true,
      immediate: true,
      handler(val) {
        // this.ruleEntityField(val)
      },
    },
  },
  methods: {
    debug() {
      console.log('===========')
      console.log(JSON.stringify(this.tableRelevancies[0].fieldRelevancies))
    },
    addRelationship() {
      this.tableRelevancies.push(cloneDeep(defaultRelevancy))
    },
    deleteRelationship(i) {
      this.tableRelevancies.splice(i, 1)
    },
    ruleTable(type, i) {},
    //删除条件
    deleteItem(table, fieldIndex) {
      table.fieldRelevancies.splice(fieldIndex, 1)
    },
    //添加条件
    addItem(item, i) {
      item.fieldRelevancies.push({
        condition: 'AND',
        dataCondition: 'EQ',
      })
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
.inputStyle {
  width: 200px;
}
</style>
