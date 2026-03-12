import request from "@/utils/request";

const RequestURL = "/warehouse/warehouseMaterialUnpackRecord";
/*
 * 查询
 * */
export function fetchData(params) {
  return request({
    url: RequestURL + "/listByPage",
    method: "get",
    params,
  });
}

/*
 * 更新
 * */
export function updateData(data) {
  return request({
    url: RequestURL + "/update",
    method: "post",
    data,
  });
}

/*
 * 删除
 * */
export function deleteData(params) {
  return request({
    url: RequestURL + "/delete",
    method: "post",
    params,
  });
}

// 导入url
export const importUrl =
  import.meta.env.VITE_BASE_API +
  "/warehouse/warehouseMaterialUnpackRecord/import";

// 导出url
export const urlExport =
  import.meta.env.VITE_BASE_API + "/warehouse/warehouseMaterialUnpackRecord/export";

export function fetchAuxiliaryData(params) {
  return request({
    url: "/warehouse/warehouseMaterialUnpackRecord/auxiliary/listByPage",
    method: "get",
    params,
  });
}