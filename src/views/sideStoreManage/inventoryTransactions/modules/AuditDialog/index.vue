<template>
  <el-dialog
    modal-append-to-body
    :append-to-body="true"
    class="dialog"
    title="Audit"
    width="1200px"
    v-model="visible"
    :before-close="() => handle('cancle')"
  >
    <MaterialModel
      ref="material"
      :params="{ search_EQ_status: 0 }"
      :introduce="true"
      :isBatch="isBatch"
      :dialogDetailProps="dialogDetailProps"
    />
    <template #footer>
      <el-button @click="handle('cancle')">{{ $t('messages.sys_button_Cancle') }}</el-button>
      <el-button type="primary" @click="handle('comfirm')">{{ $t('messages.sys_button_Confirm') }}</el-button>
    </template>
  </el-dialog>
</template>

<script>
import Pagination from "@/components/Pagination/index";
import MaterialModel from "./materiaModel";

export default {
  components: {
    Pagination,
    MaterialModel,
  },
  props: {
    dialogVisible: {
      type: Boolean,
      required: true,
    },
    // 修改父组件数据
    changeParentData: {
      type: Function,
      required: true,
    },
    // 修改父组件数据
    isBatch: {
      type: Boolean,
      default: true,
    },
    dialogDetailProps: {
      type: Object,
      default() {
        return {};
      },
      require:false
    },
  },
  data() {
    return {
      searchForm: {
        search_LIKE_name: "",
        search_LIKE_code: "",
        // search_LIKE_type:'库位'
      },
      tableDate: [],
      pageData: {
        page: 1,
        size: 10,
        total: 0,
      },
      search_IN_materialTypeId: "",
      selectTreeData: {},
    };
  },
  computed: {
    visible: {
      get() {
        return this.dialogVisible
      },
      set(visible) {
        this.$emit('update:dialogVisible', visible)
      }
    },
  },
  methods: {
    handle(type, data) {
      if (type === "cancle") {
        this.changeParentData("selectDataDialogVisible", false);
        this.$emit("close");
      }
      if (type === "comfirm") {
        let detailBOList = JSON.parse(JSON.stringify(this.$refs["material"].selectTableList))
        this.$emit(
          "submitCallBack",
          {
            ...this.dialogDetailProps,
            detailBOList:detailBOList.map(item=>{
              return {
                ...item,
              }
            })          }
        );
        this.$emit("close");
      }
    },
    getList() {
      Api.listByPage({
        ...this.searchForm,
        search_IN_materialTypeId: this.search_IN_materialTypeId,
        rows: this.pageData.size,
        page: this.pageData.page,
        del: 0,
      }).then((res) => {
        this.tableData = res.data.data;
        this.pageData.total = res.data.total;
      });
    },
    handleMaterialClick(data) {
      this.search_IN_materialTypeId = id;
      this.pageData.page = 1;
      this.getList();
    },
    changeDialog(row) {
      this.$emit("update:dialogVisible",!this.dialogVisible);
      if (row) {
        this.formData = row;

        if (row.materials) {
          this.$refs.dialog.selectList = row.materials;
        }
        this.formData.materialTypeId = row.id
          ? row.materialTypeId
          : this.selectTreeData.id;
        this.formData.materialTypeName = row.id
          ? row.materialTypeName
          : this.selectTreeData.name;
      }
      // 如果是关闭弹窗，就刷新列表
      if (!this.dialogVisible) {
        this.getList();
      }
    },

    setStrFristToUp(str = "") {
      if (typeof str === "string" && /^[a-zA-Z]+$/.test(str)) {
        let strArr = str.split("");
        strArr[0] = strArr[0].toLocaleUpperCase();
        return strArr.join("");
      } else {
        return str;
      }
    },
  },
};
</script>

  <style scoped lang="less">
.leftBar {
  margin-bottom: 10px;
}
.leftBar::before {
  content: "";
  width: 4px;
  height: 12px;
  display: inline-block;
  background: #505961;
  margin-right: 4px;
}
.dialog ::v-deep .el-form-item__content {
  width: calc(100% - 120px);
}
</style>
