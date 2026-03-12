//处理换卡模式逻辑
import { cloneDeep } from 'lodash-es'
export function handelReverseMode(reverseMode,tableDataOne,tableDataThree,t) {
  let rule = ''
  if(reverseMode === 'Carrier-Change-Backward'){
    tableDataThree.forEach((element,i) => {
      const oneWaferList = cloneDeep(tableDataOne[i].wafers.filter(item => item.waferCode))
      const treeWaferList = []
      element.wafers = []
      oneWaferList.reverse()
      for (let s = 1; s <= 25; s++) {
        const temp = oneWaferList[s-1]
        if(temp){
          temp.slotNo = 26-s
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: 26-s,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList
    })
  }else if(reverseMode === 'Carrier-Change-Forward'){
    tableDataThree.forEach((element,i) => {
      const oneWaferList = cloneDeep(tableDataOne[i].wafers.filter(item => item.waferCode))
      const treeWaferList = []
      element.wafers = []
      oneWaferList.reverse()
      for (let s = 1; s <= 25; s++) {
        const temp = oneWaferList[s-1]
        if(temp){
          temp.slotNo = s
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: s,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList.reverse()
    })
  }else if(reverseMode === 'Carrier-Change-Parallel'){
    tableDataThree.forEach((element,i) => {
      const list = JSON.parse(JSON.stringify(tableDataOne[i].wafers))
      const treeWaferList = []
      element.wafers = []
      for (let slotNo = 25; slotNo > 0; slotNo--) {
        const temp = list.find(item => item.slotNo === slotNo)
        if(temp){
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: slotNo,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList
    })
  }else if(reverseMode === 'Same-Carrier-Return'){
    tableDataThree.forEach(element => {
      const oneWaferList = cloneDeep(element.wafers.filter(item => item.waferCode))
      const treeWaferList = []
      for (let slotNo = 1; slotNo <= 25; slotNo++) {
        const temp = oneWaferList[slotNo-1]
        if(temp){
          temp.slotNo = 26-slotNo
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: 26-slotNo,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList
    })
  }else if(reverseMode === 'Carrier-Change-Reverse-Backward'){
    tableDataThree.forEach((element,i) => {
      const oneWaferList = cloneDeep(tableDataOne[i].wafers.filter(item => item.waferCode))
      const treeWaferList = []
      element.wafers = []
      oneWaferList.reverse()
      for (let s = 1; s <= 25; s++) {
        const temp = oneWaferList[s-1]
        if(temp){
          temp.slotNo = 26-s
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: 26-s,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList.reverse()
    })
  }else if(reverseMode === 'Carrier-Change-Reverse-Forward'){
    tableDataThree.forEach((element,i) => {
      const oneWaferList = cloneDeep(tableDataOne[i].wafers.filter(item => item.waferCode))
      const treeWaferList = []
      element.wafers = []
      oneWaferList.reverse()
      for (let s = 1; s <= 25; s++) {
        const temp = oneWaferList[s-1]
        if(temp){
          temp.slotNo = s
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo: s,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      element.wafers = treeWaferList
    })
  }else if(reverseMode === 'Carrier-Change-Reverse-Parallel'){
    tableDataThree.forEach((element,i) => {
      const oneWaferList = cloneDeep(tableDataOne[i].wafers)
      const treeWaferList = []
      element.wafers = []
      for (let slotNo = 25; slotNo > 0; slotNo--) {
        const temp = oneWaferList.find(item => item.slotNo === slotNo)
        if(temp){
          treeWaferList.push(temp)
        }else{
          treeWaferList.push({
            slotNo,
            level: '',
            waferCode: '',
            sourceSubLotCode: '',
            sourceSlot: '',
          })
        }
      }
      treeWaferList.forEach((element,i) => {
        element.slotNo = i + 1
      });
      element.wafers = treeWaferList
    })
  }else if(reverseMode === 'Regeneration-Backward'){
    let oneWaferList = []
    tableDataOne.forEach(element => {
      const reverseList = cloneDeep(element.wafers.filter(item => item.waferCode))
      reverseList.reverse()
      oneWaferList = oneWaferList.concat(reverseList)
    })
    tableDataThree.forEach((element) => {
      const list = oneWaferList.splice(0,oneWaferList.length > 25 ? 25 : oneWaferList.length)
      const treeWaferList = []
      if(list.length > 0) {
        for (let index = 25; index > 0; index--) {
          const item = list[25-index];
          if(item){
            item.sourceCarrier = item.carrierCode
            item.sourceSlot = item.slotNo
            item.slotNo = index
            treeWaferList.push(item)
          }else{
            treeWaferList.push({
              slotNo:index,
              level: '',
              waferCode: '',
              sourceSubLotCode: '',
              sourceSlot: '',
            })
          }
        }
      }else if(list.length === 25){
        list.forEach((element,i) => {
          element.slotNo = 25 - i
          treeWaferList.push(element)
        });
      }else{
        rule += `${t('messages.ReverseModeLogicText_i18')}${element.carrierCode}${t('messages.ReverseModeLogicText1_i18')}\n`
      }
      element.wafers = treeWaferList
    })
    if (oneWaferList.length > 0) {
      rule = `${t('messages.ReverseModeLogicText2_i18')}\n`
    }
  }else if(reverseMode === 'Regeneration-Fackward'){
    let oneWaferList = []
    const map = {}
    let filedI = 0
    tableDataOne.forEach(element => {
      const reverseList = cloneDeep(element.wafers.filter(item => item.waferCode))
      oneWaferList = reverseList.concat(oneWaferList)
      if(oneWaferList.length >= 25) {
        map[filedI] = oneWaferList.splice(oneWaferList.length - 25,oneWaferList.length)
        filedI++
      }
    })
    if(oneWaferList.length > 0) {
      map[filedI] = oneWaferList
    }
    let endIndex = 0
    tableDataThree.forEach((element,index) => {
      endIndex = index
      element.wafers = []
      const list = map[index] || []
      const treeWaferList = []
      if(list && list.length > 0) {
        if(list.length < 25) {
          list.reverse()
          for (let index = 25; index > 0; index--) {
            const item = list[index - 1];
            if(item){
              item.slotNo = index
              treeWaferList.push(item)
            }else{
              treeWaferList.push({
                slotNo: index,
                level: '',
                waferCode: '',
                sourceSubLotCode: '',
                sourceSlot: '',
              })
            }
          }
        }else if(list.length === 25){
          list.forEach((element,i) => {
            element.slotNo = 25 - i
            treeWaferList.push(element)
          });
        }else{
          rule += `${t('messages.ReverseModeLogicText_i18')}${element.carrierCode}${t('messages.ReverseModeLogicText1_i18')}\n`
        }
        element.wafers = treeWaferList
      }
    })
    if(map[endIndex + 1]){
      rule = `${t('messages.ReverseModeLogicText2_i18')}\n`
    }
  }else if(reverseMode === 'Regeneration-Reverse-Backward'){
    let oneWaferList = []
    const map = {}
    let filedI = 0
    tableDataOne.forEach(element => {
      if(!element.wafers)element.wafers = []
      const reverseList = cloneDeep(element.wafers.filter(item => item.waferCode))
      oneWaferList = reverseList.concat(oneWaferList)
      if(oneWaferList.length >= 25) {
        map[filedI] = oneWaferList.splice(oneWaferList.length - 25,oneWaferList.length)
        filedI++
      }
    })
    if(oneWaferList.length > 0) {
      map[filedI] = oneWaferList
    }
    let endIndex = 0
    tableDataThree.forEach((element,index) => {
      endIndex = index
      element.wafers = []
      const list = map[index] || []
      const treeWaferList = []
      if(list && list.length > 0) {
        if(list.length < 25) {
          list.reverse()
          for (let index = 25; index > 0; index--) {
            const item = list[index-1];
            if(item){
              item.slotNo = 26 - index
              treeWaferList.push(item)
            }else{
              treeWaferList.push({
                slotNo:  26 - index,
                level: '',
                waferCode: '',
                sourceSubLotCode: '',
                sourceSlot: '',
              })
            }
          }
        }else if(list.length === 25){
          list.forEach((element,i) => {
            element.slotNo = i + 1
            treeWaferList.push(element)
          });
        }else{
          rule += `${t('messages.ReverseModeLogicText_i18')}${element.carrierCode}${t('messages.ReverseModeLogicText1_i18')}\n`
        }
        element.wafers = treeWaferList
      }
    })
    if(map[endIndex + 1]){
      rule = `${t('messages.ReverseModeLogicText2_i18')}\n`
    }
  }else if(reverseMode === 'Regeneration-Reverse-Forward'){
    let oneWaferList = []
    tableDataOne.forEach(element => {
      const reverseList = cloneDeep(element.wafers.filter(item => item.waferCode))
      reverseList.reverse()
      oneWaferList = oneWaferList.concat(reverseList)
    })
    tableDataThree.forEach((element) => {
      const list = oneWaferList.splice(0,oneWaferList.length > 25 ? 25 : oneWaferList.length)
      const treeWaferList = []
      if(list.length > 0) {
        for (let index = 25; index > 0; index--) {
          const item = list[25-index];
          if(item){
            item.sourceCarrier = item.carrierCode
            item.sourceSlot = item.slotNo
            item.slotNo = 26-index
            treeWaferList.push(item)
          }else{
            treeWaferList.push({
              slotNo:26-index,
              level: '',
              waferCode: '',
              sourceSubLotCode: '',
              sourceSlot: '',
            })
          }
        }
      }else if(list.length === 25){
        list.forEach((element,i) => {
          element.slotNo = i + 1
          treeWaferList.push(element)
        });
      }else{
        rule += `${t('messages.ReverseModeLogicText_i18')}${element.carrierCode}${t('messages.ReverseModeLogicText1_i18')}\n`
      }
      element.wafers = treeWaferList
    })
    if (oneWaferList.length > 0) {
      rule = `${t('messages.ReverseModeLogicText2_i18')}\n`
    }
  }
  return rule
}
