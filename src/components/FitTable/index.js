import FitTable from './table'
import FitTableColumn from './table-column'

FitTable.install = (Vue, {
  table = 'ElTable',
  column = 'ElTableColumn'
} = {}) => {
  Vue.component(table || FitTable.name, FitTable)
  Vue.component(column || FitTableColumn.name, FitTableColumn)
}

export {
  FitTable,
  FitTableColumn
}

export default FitTable
