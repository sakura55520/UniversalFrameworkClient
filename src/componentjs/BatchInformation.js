//批次信息
import * as Api from '@/api/dataConfig/passingStation'
import * as lotCreateApi from '@/api/dataConfig/lotCreate'
import {listAll} from '@/api/dataConfig/currencyApi'

export function unified_buttonEvent(_this, component, index) {
  if (component.code === 'add1') {
    _this.$refs.SelectprocessPath[0].dialogVisible = true
    // console.log("1111");
    // let lotCode = 'Test-999-' + Math.floor(Date.now() / 1000);
    //  _this.$prompt('Please enter the pathID', 'Tips', {
    //   confirmButtonText: 'confirm',
    //   cancelButtonText: 'close',
    //   inputPattern: /\S+/,
    //   inputErrorMessage: 'Please enter the pathID'
    // }).then(({ value }) => {
    //     lotCreateApi.create({
    //     "parentId": 0,
    //     "lotCode": {
    //       "code": lotCode
    //     },
    //     "productSnapshot": {
    //       "productId": 1
    //     },
    //     "routeSnapshot": {
    //       "id": value
    //     },
    //     "extra": {
    //       "type": 999
    //     }
    //   }).then(res=>{
    //     if (res.data) {
    //       _this.$message.success('流程创建完成')
    //       _this.fetchData()
    //     }
    //   });
    // })

    return;
  }
  if (component.code === 'add2') {
    console.log("2222");
    let lotCode = 'Test-999-' + Math.floor(Date.now() / 1000);
    lotCreateApi.create({
      "parentId": 0,
      "lotCode": {
        "code": lotCode
      },
      "productSnapshot": {
        "productId": 1
      },
      "routeSnapshot": {
        "id": 181
      },
      "extra": {
        "type": 111
      }
    }).then(res=>{
      if (res.data) {
        _this.$message.success('流程创建完成')
        _this.fetchData()
      }
    });
    return;
  }
  if (component.disabled) return
  const row = _this.tableList[index]
  const functionObj = {
    50: 'execute',
    100: 'executeCallback',
    200: 'preInStation'
  }
  const functionName = functionObj[row.routerxLot$processStatus]
  const lotIdList = row.routerxLot$extra ? row.routerxLot$extra.pair : []
  if (functionName) {
    _this.$confirm(_this.$t('messages.batchInformation_executeTip'), _this.$t('messages.current_message_box'), {
      confirmButtonText: _this.$t('messages.current_confirm'),
      cancelButtonText: _this.$t('messages.current_close'),
      type: 'warning'
    }).then(() => {
      handleRequest(_this, row, lotIdList, functionName)
    }).catch(e => {
      _this.handelBatchInfo()
    })
  } else {
    //执行进出站逻辑
    getComponent(_this, row, lotIdList)
  }
}

export function unified_buttonDisabled(component, row) {
  return row.routerxLot$status === -50 || (![0, 50].includes(row.routerxLot$status) && ![0, 50, 150, 250].includes(row.routerxLot$processStatus))
}

//获取站点渲染from数据
function getComponent(_this, row, lotIdList) {
  if (!row.routerxLot$id) return
  Api.renderFrom({lotId: row.routerxLot$id}).then(res => {
    if (res.data == null) {
      _this.$confirm(_this.$t('messages.batchInformation_executeTip'), _this.$t('messages.current_message_box'), {
        confirmButtonText: _this.$t('messages.current_confirm'),
        cancelButtonText: _this.$t('messages.current_close'),
        type: 'warning'
      }).then(() => {
        const functionName = row.routerxLot$processStatus === 0 ? 'inStation' : 'outStation'
        handleRequest(_this, row, lotIdList, functionName)
      }).catch(e => {
        _this.handelBatchInfo()
      })
      return
    }
    res.data.lotId = row.routerxLot$id
    res.data.currentLotCode = row.routerxLot$currentLotCode
    res.data.routerId = row.routerxLot$routerId
    res.data.processCode = row.routerxProcessConfig$code
    if (lotIdList && lotIdList.length > 0) {
      const otherLotId = lotIdList.filter(id => id !== row.routerxLot$id)
      const renderFromList = otherLotId.map(lotId => {
        return Api.renderFrom({lotId})
      })
      renderFromList.push(listAll("353e51e8-bb77-4167-963a-214bcd210bba",'GeneralController', {
        'id.IN': otherLotId.join(','),
        pageKey: "353e51e8-bb77-4167-963a-214bcd210bba"
      }))
      //获取所有请求数据
      Promise.all(renderFromList).then(all => {
        const rowList = all.pop().data
        const resList = all.map((item, i) => {
          item.data.lotId = otherLotId[i]
          item.data.currentLotCode = rowList[i].routerxLot$currentLotCode
          item.data.routerId = rowList[i].routerxLot$routerId
          item.data.processCode = rowList[i].routerxProcessConfig$code
          return item.data
        })
        resList.unshift(res.data)
        (_this.$refs.BatchInformation[0] || _this.$refs.BatchInformation).getComponent(row.routerxProcessConfig$name, resList)
      })
    } else {
      (_this.$refs.BatchInformation[0] || _this.$refs.BatchInformation).getComponent(row.routerxProcessConfig$name, [res.data])
    }
  }).catch(e => {
    console.log(e);
    _this.handelBatchInfo()
  })
}

//请求后端接口
function handleRequest(_this, row, lotIdList, functionName) {
  const list = lotIdList && lotIdList.length > 0 ? lotIdList.map(lotId => {
    return Api[functionName]({lotId: lotId})
  }) : [Api[functionName]({lotId: row.routerxLot$id})]
  Promise.all(list).then(res => {
    _this.$message.success(_this.$t('messages.batchInformation_executionCompleted'))
    if(_this.fetchData)_this.fetchData()
    if(_this.handelBatchInfo)_this.handelBatchInfo()
  })
}

export default {unified_buttonEvent, unified_buttonDisabled}
