import request from "@/utils/mesRequest";

export function getEqpTree() {
  return request({
    url: "/admin-api/system/factory/eqp?type=1",
    method: "get",
  });
}

/*
 * 更新
 * */
export function getDevices(params) {
  return request({
    url: "/admin-api/system/eqp/devices",
    method: "get",
    params,
  });
}