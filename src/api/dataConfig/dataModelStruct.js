/**
 * 请注意，这个文件唯一的作用是 减少 js对象的字段数量，减少网络开销
 * @type {string[]}
 */
export const keepFieldFromTable = ["schemaName", "tableName", "tableKey", "fieldKey",]
export const keepFieldFromField = [
  "script",
  "checkBox", "i18nKey", "i18n",
  "extra",
  "schemaName", "tableName",
  "extraField", "isExtra", "tableField", "extraJsonPath",
  "tableKey", "fieldKey",
  "editable",
  "searchable",
  "displayable",
  "fieldRule",
  "displayName",
  "fieldLength",
  "field",
  "fieldCondition",
  "orderType",
  "filedWidth",
  "uniqueConstraint",
  "notNullConstraint",
  "regexConstraint",
  "regexValue",
  "dataConstraint",
  "dataValue",
  "dataInsertConstraint",
  "dataInsertValue",
  "dataUpdateConstraint",
  "dataUpdateValue",
  "dataDeleteConstraint",
  "dataDeleteValue",
  "customConstraint",
]

export const keepFieldFromSearchConfig = [
  "modelKey",
  "table",
  "field",
  "selectType",
  "relevancy",
  "searchCondition",
  "searchValue",
  "customSql",
  "i18n",
  "tableKey", "fieldKey",
]


export function removeFieldsFromArr(arr, keep) {
  arr.forEach(a => {
    removeFieldsFromObj(a, keep)
  })
  return arr
}

export function removeFieldsFromObj(a, keep) {
  Object.keys(a).forEach(b => {
    if (!keep.includes(b)) {
      delete (a[b])
    }
  })
  return a
}


export function toTableFieldName(field) {
  let name = field.tableName;
  if (field.isExtra) {
    name = name + ": " + field.tableField + ": " + field.extraField
  } else {
    name = name + ": " + field.tableField
  }
  return name
}

export function toFieldName(field) {
  let name = "";
  if (field.isExtra) {
    name = field.tableField + ": " + field.extraField
  } else {
    name = field.tableField
  }
  return name
}


