<template>
  <div class="tableContain">
    <div class="btnContain">
      <el-button @click="handle('add', {})" type="primary"
        ><el-icon><Plus /></el-icon>{{ $t('messages.sys_button_Add') }}</el-button
      >
    </div>
    <el-table
      :data="tableData"
      border
      class="admin_table"
      tooltip-effect="dark"
      auto-fit-column
      stripe
      fit
      highlight-current-row
      style="width: 100%; min-height: 540px"
    >
      <el-table-column prop="id" label="id" width="50" />
      <el-table-column prop="name" :label="$t('messages.RuleName_i18')" />
      <el-table-column prop="description" :label="$t('messages.codePlayground_describe')" />
      <!-- <el-table-column prop="description" label="Object type" /> -->
      <el-table-column :label="$t('messages.craft_weightMatchingPlan_header_ruleCode')">
        <template #default="scope">
          {{ setCaseCOdeRule(scope.row.segmentList || []) }}
        </template>
      </el-table-column>
      <!-- <el-table-column
        prop="directionalSign"
        label="定向标识"
        min-width="120px"
      >
        <template slot-scope="{ row }">
          {{
            formatterText(row.directionalSign, "classifyDirectionalSignMap")
          }}
        </template>
      </el-table-column> -->

      <!-- <el-table-column :label="$t('messages.current_status')" min-width="60px" fixed="right">
        <template slot-scope="scope">
          <status-text
            v-if="!scope.row.status"
            :type="'success'"
            :text="'启用'"
          />
          <status-text v-else :type="'danger'" :text="'停用'" />
        </template>
      </el-table-column> -->

      <el-table-column fixed="right" :label="$t('messages.sys_table_Handle')" width="250">
        <template v-slot="scope">
          <!-- <el-button type="primary" plain icon="el-icon-info" size="small" @click="handle('detail',scope.row)"></el-button> -->
          <el-button type="primary" plain size="small" @click="handle('edit', scope.row)"
            ><el-icon><Edit /></el-icon
          ></el-button>
          <!-- <el-button type="primary" plain icon="el-icon-document-copy" size="small" @click="handle('copy',scope.row)"></el-button> -->
          <el-button type="danger" plain size="small" @click="handle('delete', scope.row)"
            ><el-icon><Delete /></el-icon
          ></el-button>
          <el-button type="primary" plain size="small" @click="handleCodeCheck(scope.row)"
            ><el-icon><Coordinate /></el-icon>{{$t('messages.CodeTest_i18')}}</el-button
          >
          <!-- <el-button type="primary" plain icon="el-icon-s-check" size="small" style="margin-bottom: 20px" @click="handleSegementCheck(scope.row)">Segement Test</el-button> -->
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import * as Api from '@/api/dataConfig/codeRuleConfig'

export default {
  components: {},
  props: {
    getList: {
      type: Function,
      required: true,
    },
    // 修改表格数据
    tableData: {
      type: Array,
      required: true,
    },
    changeParentData: {
      type: Function,
      required: true,
    },
  },
  data() {
    return {
      allSegementMap: [],
    }
  },
  computed: {},
  watch: {},
  created() {
    Api.listAllSegment().then((res) => {
      this.allSegementMap = res.data
    })
  },
  mounted() {},
  methods: {
    handle(type, data) {
      if (type === 'add') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if (type === 'detail') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if (type === 'edit') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
        this.changeParentData('detailId', data.id)
      }

      if (type === 'copy') {
        this.changeParentData('dialogVisible', true)
        this.changeParentData('dialogType', type)
      }

      if (type === 'delete') {
        this.$confirm(
          this.$t('messages.current_page_del_alert'),
          this.$t('messages.current_message_box'),
          {
            confirmButtonText: this.$t('messages.current_confirm'),
            cancelButtonText: this.$t('messages.current_close'),
            type: 'warning',
          },
        )
          .then(() => {
            Api.deleteCode({ id: data.id }).then((res) => {
              this.$message.success(this.$t('messages.sys_$message_success_delete'))
              this.getList()
            })
          })
          .catch(() => {})
      }
    },
    handleCodeCheck(row) {
      // let segmentList = row.segmentList || []
      // let digit = 0
      // let data = {}
      // segmentList.forEach(item=>{
      //   digit = digit + Number(item.ruleCtx.digit)
      //   data = {
      //     ...data,
      //     ...item.ruleCtx,
      //     digit:undefined,
      //     ruleName:undefined
      //   }
      // })
      // data.digit = digit

      // let params = {
      //   ruleNameList:segmentList.map(item=>item.ruleName).join(',')
      // }

      // console.log(params,'params');
      // console.log(data,'data');
      Api.testCodeGenerate2({ id: row.id, test: true }).then((res) => {
        if (res.code == 200) {
          this.$message.success(`${$t('messages.GenerateCode_i18')}: ${res.data}`)
        } else {
          this.$message.error(`error`)
        }
      })
    },
    handleSegementCheck(row) {
      const segmentList = row.segmentList || []
      let digit = 0
      let data = {}
      segmentList.forEach((item) => {
        digit = digit + Number(item.ruleCtx.digit)
        data = {
          ...data,
          ...item.ruleCtx,
          digit: undefined,
        }
      })
      data.digit = digit

      const params = {
        ruleName: segmentList.map((item) => item.ruleName).join(','),
      }

      console.log(params, 'params')
      console.log(data, 'data')
      Api.testCodeGenerate(params, data).then((res) => {
        if (res.code == 200) {
          this.$message.success(`Generate Code: ${res.data}`)
        } else {
          this.$message.error(`error`)
        }
      })
    },
    setCaseCOdeRule(list = []) {
      let code = ''
      list.forEach((item, index) => {
        // 回显区分
        if (item.ruleName === 'segment-fetch-template') {
          //嵌套
          const _templateValue = JSON.parse(item.ruleCtx[item.ruleName + '-value'] || '{}')
          const _segmentIds = _templateValue.segmentIdList
          const selectSegments = this.allSegementMap.filter((item) => _segmentIds.includes(item.id))
          const _segmentCase = this.getSegementCaseByList(selectSegments)
          code = code + (index > 0 ? ` - ${_segmentCase}` : `${_segmentCase}`)
        } else if (item.ruleName === 'oem-template') {
          //自定义
          code = code + (index > 0 ? ' - O' : 'O')
        } else {
          for (let i = 0; i < item.ruleCtx.digit; i++) {
            if (index > 0 && i === 0) {
              code = code + ' - X'
            } else {
              code = code + 'X'
            }
          }
        }
      })
      return code
    },
    // 通过segement list 获取SegementCase
    getSegementCaseByList(list) {
      let code = ''

      list.forEach((item, index) => {
        if (item.ruleName === 'oem-template') {
          code = code + 'O'
        } else {
          for (let i = 0; i < item.ruleCtx.digit; i++) {
            code = code + 'X'
          }
        }
      })
      return code
    },
  },
}
</script>

<style scoped lang="less">
.btnContain {
  margin-bottom: 8px;
}
</style>
