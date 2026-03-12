import request from '@/utils/request'

// 分页获取编码规则列表
export function listByPage(params,data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/listByPage',
        method: 'post',
        params,
        data
    })
}

// Segment写入
export function saveSegment(data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/saveSegment',
        method: 'post',
        data
    })
}

// code写入
export function saveCode(data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/saveCode',
        method: 'post',
        data
    })
}

// code更新
export function updateCode(data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/updateCode',
        method: 'post',
        data
    })
}

// 生成编码
export function generate(id) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/generate?id=' + id,
        method: 'post',
        data:{}
    })
}

// 获取全量列表
export function listAll(params) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/listAll',
        method: 'get',
        params
    })
}

export function listAllSegment() {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/listAllSegment',
        method: 'post',
    })
}

// 根据id或者name查询code
export function queryCodeById(id) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/queryCode?id=' + id,
        method: 'post',
    })
}

export function queryCodeByName(ingotCode) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/queryCode?name=' + ingotCode,
        method: 'get',
    })
}

export function deleteCode(data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/deleteCode',
        method: 'post',
        data
    })
}

// code 测试(新增页)
export function testCodeGenerate1(params,data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/testCodeGenerate',
        method: 'post',
        params,
        data
    })
}

// code 测试(列表页)
export function testCodeGenerate2(params) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/generate',
        method: 'post',
        params,
        data:{}
    })
}

// segement 测试
export function testSegmentGenerate(params,data) {
    return request({
        isJson: true,
        url:'/MarkCodeGenController/testSegmentGenerate',
        method: 'post',
        params,
        data
    })
}
