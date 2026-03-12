export interface eqpType {
  eqpId: number
  eqpName: string
  moduleId: number
  moduleName: string
}
export interface detailListType {
  contextConfigId: number
  contextId: string
  contextName: string
  id: number
}
export interface formDataType {
  detailList: detailListType[]
  eqpList: eqpType[]
  id: string
  modelName: string
}
