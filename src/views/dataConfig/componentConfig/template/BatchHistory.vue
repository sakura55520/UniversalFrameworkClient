<!-- 批次操作履历详情 -->
<template>
  <div>
    <el-dialog v-model="dialogFormVisible" fullscreen :title="$t('messages.BatchOperationDetail_i18')">
      <div class="batch-history-card">
        <div class="batch-history-card-header">
          <img :src="operationTypeMap[lotInfo.operationType]?.icon" />
          <h3>{{$t('messages.OperationRecordInfo_i18')}}</h3>
        </div>
        <el-table :data="[lotInfo]" border style="width: 100%">
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')">
            <template #default="scope">
              <el-button type="primary" link @click="showDetailDialog(newLotCode)">{{
                newLotCode
              }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="operationType" :label="$t('messages.OperationType_i18')">
            <template #default="scope">
              <div style="display: flex; gap: 5px">
                <img :src="operationTypeMap[scope.row.operationType]?.icon" />
                <div>{{ formatType(scope.row.operationType) }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="createUser" :label="$t('messages.operator')" />
          <el-table-column prop="gmtCreate" :label="$t('messages.updateTime')" />
          <el-table-column prop="processName" :label="$t('messages.current_siteName')" />
        </el-table>
        <el-divider />
        <div>
          <h3>{{$t('messages.BatchOperationDetail_i18')}}</h3>
          <template v-if="operationList.length == 0">
            <div style="width: 100%; text-align: center">
              <el-empty />
            </div>
          </template>
          <template v-else>
            <el-form label-position="top">
              <template v-if="lotInfo.operationType == 1">
                <el-button
                  style="margin: 10px 0px"
                  type="primary"
                  @click="showAllWaferDialog([], 'unpackOperationList')"
                  >{{ $t('messages.BatchDetailTrack_i18') }}</el-button
                >
                <template v-if="operationList[0].extra?.createLotType == 1">
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.ParentBatchCode_i18')">
                        <el-input
                          class="link-input"
                          :value="lotInfo.lotCode"
                          readonly
                          @click="showDetailDialog(lotInfo.lotCode, 'source')"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.BatchSplittingType_i18')">
                        <el-input value="Lot拆分" readonly />
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item :label="$t('messages.NewLotCodeAfterSplitting_i18')">
                        <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                          <el-row>
                            <el-col :span="12">
                              <el-input
                                class="link-input"
                                v-model="unpackOperationList[0].extra.targetLotCode"
                                readonly
                                @click="
                                  showDetailDialog(
                                    unpackOperationList[0].extra.targetLotCode,
                                    'target'
                                  )
                                "
                              />
                            </el-col>
                          </el-row>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SplitBatchReason_i18')">
                        <el-input v-model="operationList[0].extra.reason" readonly />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </template>
                <template v-if="operationList[0].extra?.createLotType == 2">
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.ParentBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="lotInfo.lotCode"
                          readonly
                          @click="showDetailDialog(lotInfo.lotCode, 'source')"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.BatchSplittingType_i18')">
                        <el-input value="Sublot拆分" readonly />
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item :label="$t('messages.SplitBatchSublot_i18')">
                        <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                          <div v-for="(item, index) in unpackOperationList" :key="index">
                            <el-row>
                              <el-col :span="12">
                                <el-input
                                  class="link-input"
                                  v-model="item.subLotCode"
                                  readonly
                                  @click="
                                    showDetailDialog(lotInfo.lotCode, 'target', item.subLotCode)
                                  "
                                />
                              </el-col>
                            </el-row>
                          </div>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SplitBatchReason_i18')">
                        <el-input v-model="operationList[0].extra.reason" readonly />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </template>
              </template>
              <template v-if="lotInfo.operationType == 2">
                <el-button
                  style="margin: 10px 0px"
                  type="primary"
                  @click="showAllWaferDialog([], 'unpackOperationList')"
                  >{{ $t('messages.BatchDetailTracking_i18') }}</el-button
                >
                <div v-for="(item, index) in mergeOperationList" :key="index" class="barrelList">
                  <div class="barrelListHeadLine">
                    <div class="barrelListHeadLine-title">
                      <el-tag>{{ index + 1 }}</el-tag>
                    </div>
                  </div>
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SourceBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="item.extra.sourceLotCode"
                          readonly
                          @click="showDetailDialog(item.extra.sourceLotCode, 'source', null, true)"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.TargetBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="item.extra.targetLotCode"
                          readonly
                          @click="showDetailDialog(item.extra.targetLotCode, 'target')"
                        />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>
                <el-col :span="12">
                  <el-form-item :label="$t('messages.ApprovalBatchReason_i18')">
                    <el-input v-model="operationList[0].extra.reason" readonly />
                  </el-form-item>
                </el-col>
              </template>
              <template v-if="lotInfo.operationType == 3">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.BasketTippingMode_i18')">
                      <el-input :value="getReverSeModeText(operationList[0].extra.reverseMode)" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.SiliconWaferTotalNumber_i18')">
                      <el-input
                        :value="operationList.reduce((pre, cur) => (pre += cur.waferNum || 0), 0)"
                        readonly
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.TransferDetails_i18')">
                      <div style="width: 100%">
                        <div
                          class="transfer-container"
                          v-for="(item, index) in operationList"
                          :key="index"
                        >
                          <div>{{ $t('messages.transfer_i18') }} # {{ index + 1 }}</div>
                          <div class="transfer-line">
                            <div class="transfer-box">
                              <div style="font-weight: bold">
                                {{ item.extra?.sourceCarrier }}
                              </div>
                              <el-button
                                type="primary"
                                link
                                @click="showDetailDialog(lotInfo.lotCode)"
                                >{{ item.subLotCode }}</el-button
                              >
                              <div>{{ item.waferNum }}{{$t('messages.piece')}}</div>
                            </div>
                            <el-icon size="18" color="#3B82F6"><Right /></el-icon>
                            <div class="transfer-box">
                              <div style="font-weight: bold">
                                {{ item.extra?.carrierCode }}
                              </div>
                              <el-button
                                type="primary"
                                link
                                @click="showDetailDialog(lotInfo.lotCode)"
                                >{{ item.subLotCode }}</el-button
                              >
                              <div>{{ item.waferNum }}片</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 4">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.DetentionCode_i18')">
                      <el-input v-model="operationList[0].extra.detentionCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReasonDetention_i18')">
                      <el-input v-model="operationList[0].extra.detentionRemark" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.DetentionSite_i18')">
                      <el-input v-model="operationList[0].extra.detentionProcessName" readonly />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 5">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReleaseCode_i18')">
                      <el-input v-model="operationList[0].extra.detentionCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReasonRelease_i18')">
                      <el-input v-model="operationList[0].extra.detentionRemark" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReleaseSite_i18')">
                      <el-input v-model="operationList[0].extra.detentionProcessName" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.DetentionDuration_i18')">
                      <el-input
                        :value="
                          operationList[0].extra.detentionTime ||
                          operationList[0].extra.detentionTime == 0
                            ? `${parseInt(operationList[0].extra.detentionTime / 60)}${$t('messages.Hour_i18')}${
                                operationList[0].extra.detentionTime % 60
                              }${$t('messages.Minute_i18')}`
                            : ''
                        "
                        readonly
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 6">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.NumberDefectiveItems_i18')">
                      <el-input
                        class="link-input"
                        :value="`${lotInfo.badNum}${$t('messages.Piece_i18')}(${$t('messages.ClickViewDetails_i18')})`"
                        readonly
                        @click="showAllWaferDialog([2, 3, 9], 'operationList')"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 7">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.NumberGoodFfilms_i18')">
                      <el-input
                        class="link-input"
                        :value="`${lotInfo.goodNum}${$t('messages.Piece_i18')}(${$t('messages.ClickViewDetails_i18')})`"
                        readonly
                        @click="showAllWaferDialog([0, 1], 'operationList')"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 8">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.EntryMethod_i18')">
                      <el-input v-model="operationList[0].extra.currentPassType" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.EntryStation_i18')">
                      <el-input v-model="processMap[operationList[0].extra.processCode]" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.growthYield_equipmentCode')">
                      <el-input v-model="operationList[0].extra.equipmentCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ProcessFormula_i18')">
                      <el-input v-model="operationList[0].extra.recipeCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ArrivalTime_i18')">
                      <el-input v-model="operationList[0].extra.currentPassTime" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.NextStop_i18')">
                      <el-input
                        v-model="processMap[operationList[0].extra.nextProcessCode]"
                        readonly
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 9">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ExitMethod_i18')">
                      <el-input v-model="operationList[0].extra.currentPassType" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ExitStation_i18')">
                      <el-input v-model="processMap[operationList[0].extra.processCode]" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.growthYield_equipmentCode')">
                      <el-input v-model="operationList[0].extra.equipmentCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ProcessFormula_i18')">
                      <el-input v-model="operationList[0].extra.recipeCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.DepartureTime_i18')">
                      <el-input v-model="operationList[0].extra.currentPassTime" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.NextStop_i18')">
                      <el-input
                        v-model="processMap[operationList[0].extra.nextProcessCode]"
                        readonly
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.DurationSite_i18')">
                      <el-input
                        :value="
                          operationList[0].extra.consumingTime ||
                          operationList[0].extra.consumingTime == 0
                            ? `${parseInt(operationList[0].extra.consumingTime / 60)}${$t('messages.Hour_i18')}${
                                operationList[0].extra.consumingTime % 60
                              }${$t('messages.Minute_i18')}`
                            : ''
                        "
                        readonly
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 10">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReasonReturn_i18')">
                      <el-input v-model="operationList[0].extra.reason" readonly />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 11">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="`${$t('messages.StartingStation_i18')}Code`">
                      <el-input v-model="operationList[0].extra.sourceProcessCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.StartingStationName_i18')">
                      <el-input v-model="operationList[0].extra.sourceProcessName" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="`${$t('messages.TargetSite_i18')}Code`">
                      <el-input v-model="operationList[0].extra.targetProcessCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.TargetSiteName_i18')">
                      <el-input v-model="operationList[0].extra.targetProcessName" readonly />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 12">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.OriginalCrystalCompilation_i18')">
                      <el-input v-model="operationList[0].extra.sourceLotCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.TargetCrystalEditing_i18')">
                      <el-input v-model="operationList[0].extra.targetLotCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.ReworkPath_i18')">
                      <el-input v-model="operationList[0].extra.routeName" readonly />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 13">
                <el-row>
                  
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 14">
                <el-button
                  style="margin: 10px 0px"
                  type="primary"
                  @click="showAllWaferDialog([], 'unpackOperationList')"
                >
                  {{$t('messages.BatchDetailTrack_i18')}}
                </el-button>
                <template v-if="operationList[0].extra?.createLotType == 1">
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.ParentBatchCode_i18')">
                        <el-input
                          class="link-input"
                          :value="operationList[0].extra.sourceLotCode"
                          readonly
                          @click="showDetailDialog(lotInfo.lotCode, 'source')"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.BatchSplittingType_i18')">
                        <el-input value="Lot拆分" readonly />
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item :label="$t('messages.NewLotCodeAfterSplitting_i18')">
                        <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                          <div v-for="(item, index) in uniqUnpackOperationList" :key="index">
                            <el-row>
                              <el-col :span="12">
                                <el-input
                                  class="link-input"
                                  v-model="item.extra.targetLotCode"
                                  readonly
                                  @click="
                                    showDetailDialog(
                                      item.extra.targetLotCode,
                                      'target'
                                    )
                                  "
                                />
                              </el-col>
                            </el-row>
                          </div>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SplitBatchReason_i18')">
                        <el-input v-model="operationList[0].extra.reason" readonly />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </template>
                <template v-if="operationList[0].extra?.createLotType == 2">
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.ParentBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="lotInfo.lotCode"
                          readonly
                          @click="showDetailDialog(lotInfo.lotCode, 'source')"
                          />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.BatchSplittingType_i18')">
                        <el-input value="Sublot拆分" readonly />
                      </el-form-item>
                    </el-col>
                    <el-col :span="24">
                      <el-form-item :label="$t('messages.NewSublotCodeAfterSplitting_i18')">
                        <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                          <div v-for="(item, index) in unpackOperationList" :key="index">
                            <el-row>
                              <el-col :span="12">
                                <el-input
                                  class="link-input"
                                  v-model="item.subLotCode"
                                  readonly
                                  @click="
                                    showDetailDialog(lotInfo.lotCode, 'target', item.subLotCode)
                                  "
                                />
                              </el-col>
                            </el-row>
                          </div>
                        </div>
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SplitBatchReason_i18')">
                        <el-input v-model="operationList[0].extra.reason" readonly />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </template>
              </template>
              <template v-if="lotInfo.operationType == 15">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.OriginalCrystalCompilation_i18')">
                      <el-input v-model="operationList[0].extra.sourceLotCode" readonly/>
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 16">
                <el-button
                  style="margin: 10px 0px"
                  type="primary"
                  @click="showAllWaferDialog([], 'unpackOperationList')"
                  >{{$t('messages.BatchDetailTracking_i18')}}</el-button
                >
                <div v-for="(item, index) in mergeOperationList" :key="index" class="barrelList">
                  <div class="barrelListHeadLine">
                    <div class="barrelListHeadLine-title">
                      <el-tag>{{ index + 1 }}</el-tag>
                    </div>
                  </div>
                  <el-row>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.SourceBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="item.extra.sourceLotCode"
                          readonly
                          @click="showDetailDialog(item.extra.sourceLotCode, 'source', null, true)"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="$t('messages.TargetBatchCode_i18')">
                        <el-input
                          class="link-input"
                          v-model="item.extra.targetLotCode"
                          readonly
                          @click="showDetailDialog(item.extra.targetLotCode, 'target')"
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="`${$t('messages.Source_i18')}BlockId`">
                        <el-input
                          v-model="item.extra.sourceBlockId"
                          readonly
                        />
                      </el-form-item>
                    </el-col>
                    <el-col :span="12">
                      <el-form-item :label="`${$t('messages.Target_i18')}BlockId`">
                        <el-input
                          v-model="item.extra.targetBlockId"
                          readonly
                        />
                      </el-form-item>
                    </el-col>
                  </el-row>
                </div>
                <el-col :span="12">
                  <el-form-item :label="$t('messages.ReasonForLot_i18')">
                    <el-input v-model="operationList[0].extra.reason" readonly />
                  </el-form-item>
                </el-col>
              </template>
              <template v-if="lotInfo.operationType == 17">
                <el-button
                  style="margin: 10px 0px"
                  type="primary"
                  @click="showAllWaferDialog([], 'unpackOperationList')"
                  >{{$t('messages.CradleExchangeDetailTracking_i18')}}</el-button
                >
                <el-form-item :label="$t('messages.BasketTippingMode_i18')">
                  <el-input
                    :value="getReverSeModeText(operationList[0].extra.reverseMode)"
                    readonly
                  />
                </el-form-item>
                <el-row>
                  <el-col :span="6">
                    <el-form-item :label="$t('messages.SourceBatchCode_i18')">
                      <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                        <div v-for="(item, index) in sourceOperationList" :key="index">
                          <el-row>
                            <el-col :span="12">
                              <el-input
                                class="link-input"
                                v-model="item.subLotCode"
                                readonly
                                @click="
                                  showDetailDialog(
                                    item.subLotCode,
                                    'source'
                                  )
                                "
                              />
                            </el-col>
                          </el-row>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6"> 
                    <el-form-item :label="$t('messages.SourceBasketCoding_i18')">
                      <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                        <div v-for="(item, index) in sourceOperationList" :key="index">
                          <el-row>
                            <el-col :span="12">
                              <el-input
                                v-model="item.extra.sourceCarrier"
                                readonly
                              />
                            </el-col>
                          </el-row>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6">
                    <el-form-item :label="$t('messages.TargetBatchCode_i18')">
                      <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                        <div v-for="(item, index) in sourceOperationList" :key="index">
                          <el-row>
                            <el-col :span="12">
                              <el-input
                                class="link-input"
                                v-model="item.targetLotCode"
                                readonly
                                @click="
                                  showDetailDialog(
                                    item.targetLotCode,
                                    'target'
                                  )
                                "
                              />
                            </el-col>
                          </el-row>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="6"> 
                    <el-form-item :label="$t('messages.TargetBasketCoding_i18')">
                      <div style="display: flex; flex-direction: column; gap: 10px; width: 100%">
                        <div v-for="(item, index) in sourceOperationList" :key="index">
                          <el-row>
                            <el-col :span="12">
                              <el-input
                                v-model="item.extra.targetCarrier"
                                readonly
                              />
                            </el-col>
                          </el-row>
                        </div>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
              <template v-if="lotInfo.operationType == 20">
                <el-row>
                  <el-col :span="12">
                    <el-form-item :label="`${$t('messages.StartingStation_i18')}Code`">
                      <el-input v-model="operationList[0].extra.sourceProcessCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.StartingStationName_i18')">
                      <el-input v-model="operationList[0].extra.sourceProcessName" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="`${$t('messages.TargetSite_i18')}Code`">
                      <el-input v-model="operationList[0].extra.targetProcessCode" readonly />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item :label="$t('messages.TargetSiteName_i18')">
                      <el-input v-model="operationList[0].extra.targetProcessName" readonly />
                    </el-form-item>
                  </el-col>
                </el-row>
              </template>
            </el-form>
          </template>
        </div>
      </div>
      <template #footer>
        <el-button @click="closeMainDialog">{{ $t('messages.sys_button_Cancle') }}</el-button>
      </template>
    </el-dialog>
    <el-dialog
      :title="$t('messages.BasicBatchInformation_i18')"
      v-model="dialogSublotVisible"
      fullscreen
      append-to-body
      :before-close="closeDialog"
    >
      <template #header>
        <h3 style="font-weight: bold;color: black;">{{$t('messages.BasicBatchInformation_i18')}}</h3>
        <div style="color: black;">{{ tempLotInfo.gmtCreate }}</div>
      </template>
      <div class="batch-history-card">
        <div class="batch-history-card-header">
          <h3>{{$t('messages.lotInfo_menu')}}</h3>
        </div>
        <el-table :data="[tempLotInfo]" border style="width: 100%">
          <el-table-column prop="lotCode" :label="$t('messages.LotCode_i18')" />
          <el-table-column prop="totalWaferNum" :label="$t('messages.TotalNumber_i18')" >
            <template #default="scope">
              {{ filterSubLots.reduce((total, item) => total + item.waferNum, 0) }}
            </template>
          </el-table-column>
          <el-table-column prop="productCode" :label="$t('messages.current_productCode')" />
          <el-table-column prop="productName" :label="$t('messages.current_productName')" />
          <el-table-column prop="subLotNum" :label="$t('messages.NumberSubBatches_i18')" >
            <template #default="scope">
              {{ filterSubLots.length }}
            </template>
          </el-table-column>
        </el-table>
        <el-divider />
        <div class="batch-history-card-header">
          <h3>{{$t('messages.Subbatch_i18')}}{{$t('messages.ListInformation_i18')}}</h3>
        </div>
        <el-table :data="filterSubLots" border style="width: 100%">
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="240px">
            <template #default="scope">
              <div style="display: flex; align-items: center; gap: 5px">
                <div>
                  {{ scope.row.subLotCode }}
                </div>
                <el-tag v-if="scope.row.subLotCode == selectedSubLotCode">{{ $t('messages.Current_i18') }}</el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="waferNum" :label="$t('messages.allotLog_count')" min-width="100px" />
          <el-table-column prop="carrierCode" :label="$t('messages.CradleCoding_i18')" min-width="100px" />
          <el-table-column prop="status" :label="$t('messages.current_status')">
            <template #default="scope">
              <el-tag v-if="scope.row.status || scope.row.status == 0">{{
                scope.row.status
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="processName" :label="$t('messages.CurrentSite_i18')" min-width="100px" />
          <el-table-column v-if="lotInfo.operationType == 6" :label="$t('messages.ScrapMark_i18')">
            <template #default="scope">
              <el-tag v-if="scope.row.extra?.isReject" >{{$t('messages.yes')}}</el-tag>
              <el-tag v-else type="danger">{{$t('messages.no')}}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="operation" :label="$t('messages.current__operate')" min-width="120px">
            <template #default="scope">
              <el-button type="primary" link @click="showWaferDialog(scope.$index)">
                <el-icon style="margin-right: 5px"><View /></el-icon>
                {{ $t('messages.filedRole_seach') }}{{ $t('messages.SheetDetails_i18') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="dialogSublotVisible = false">{{
          $t('messages.common_cancel')
        }}</el-button>
      </template>
    </el-dialog>
    <el-dialog :title="$t('messages.SheetDetails_i18')" v-model="dialogWaferVisible" fullscreen append-to-body>
      <template #header>
        <h3 style="font-weight: bold;color: black;">{{$t('messages.SheetDetails_i18')}}</h3>
        <div style="color: black;">
          {{$t('messages.LotCode_i18')}}：{{ tempLotInfo.lotCode || lotInfo.lotCode }} | {{$t('messages.SubBatchNo_i18')}}：{{
            subLotInfo.subLotCode
          }}
        </div>
      </template>
      <div class="batch-history-card">
        <el-form :model="searchForm" :inline="true" class="search-header-style">
          <el-form-item :label="$t('messages.SliceEncoding_i18')">
            <el-input v-model="searchForm['waferCode']" clearable style="width: 200px"></el-input>
          </el-form-item>
          <el-form-item :label="$t('messages.FilmSubType_i18')">
            <el-select
              v-model="searchForm['waferType']"
              multiple
              clearable
              collapse-tags
              max-collapse-tags="2"
              style="width: 350px"
            >
              <el-option
                v-for="(item, index) in rankClassMap"
                :label="item.label"
                :key="index"
                :value="parseInt(item.value)"
              />
            </el-select>
          </el-form-item>
          <el-form-item :label="$t('messages.BadCode_i18')">
            <el-select
              v-model="searchForm['ngCode']"
              multiple
              clearable
              collapse-tags
              max-collapse-tags="1"
              style="width: 350px"
            >
              <el-option
                v-for="(item, index) in badnessCodeMap"
                :label="`${item.code}(${item.name})`"
                :key="index"
                :value="item.code"
              />
            </el-select>
          </el-form-item>
          <el-form-item class="form-seach-button">
            <el-button type="primary" @click="fetchWaferData">
              <el-icon><Search /></el-icon> {{ $t('messages.current_search') }}</el-button
            >
            <el-button @click="resetWaferData">
              <el-icon><RefreshLeft /></el-icon> {{ $t('messages.current_clear') }}</el-button
            >
          </el-form-item>
        </el-form>
        <el-table :data="currentWafers" border style="width: 100%">
          <el-table-column prop="waferCode" :label="$t('messages.SliceEncoding_i18')" min-width="160px"/>
          <el-table-column prop="slotNo" :label="$t('messages.SlotNO_i18')" min-width="70px"/>
          <el-table-column prop="subLotCode" :label="$t('messages.SubBatchNo_i18')" min-width="180px"/>
          <el-table-column prop="carrierCode" :label="$t('messages.CradleCoding_i18')" min-width="90px"/>
          <el-table-column prop="waferType" :label="$t('messages.FilmSubType_i18')" min-width="90px">
            <template #default="scope">
              <el-tag>{{
                rankClassMap.find((item) => item.value == scope.row.waferType)?.label
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ngCode" :label="$t('messages.BadCode_i18')" min-width="90px"/>
          <el-table-column prop="ngReason" :label="$t('messages.BadCause_i18')" min-width="90px"/>
          <el-table-column v-if="lotInfo.operationType == 6" :label="$t('messages.ScrapMark_i18')" min-width="160px">
            <template #default="scope">
              <el-tag v-if="scope.row.extra?.isReject" >{{$t('messages.yes')}}</el-tag>
              <el-tag v-else type="danger">{{$t('messages.no')}}</el-tag>
            </template>
          </el-table-column>
          <template v-if="lotInfo.operationType == 1 || lotInfo.operationType == 2 || lotInfo.operationType == 16 || lotInfo.operationType == 17">
            <el-table-column prop="extra.sourceLotCode" :label="$t('messages.OriginalBatchCode_i18')" min-width="120px"/>
            <el-table-column
              prop="extra.sourceSubLotCode"
              :label="$t('messages.SourceSublotID_i18')"
              min-width="180px"
            />
            <el-table-column prop="extra.sourceSlotNo" :label="$t('messages.OriginalBasketSlotPosition_i18')" min-width="90px" />
          </template>
          <el-table-column :label="$t('messages.MarkingCode_i18')" prop="extra.lotMarkCode" min-width="130" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="dialogWaferVisible = false">{{
          $t('messages.common_cancel')
        }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import MaterialInfo from '@/views/dataConfig/componentConfig'
import * as currencyApi from '@/api/currencyApi'
import { getSelecteDatas } from '@/utils/select'
import unpack_icon from '@/assets/svgs/unpack.svg'
import carrier_icon from '@/assets/svgs/carrier.svg'
import detain_icon from '@/assets/svgs/detain.svg'
import in_icon from '@/assets/svgs/in.svg'
import merge_icon from '@/assets/svgs/merge.svg'
import ng_icon from '@/assets/svgs/ng.svg'
import out_icon from '@/assets/svgs/out.svg'
import release_icon from '@/assets/svgs/release.svg'
import back_icon from '@/assets/svgs/back.svg'
import skip_icon from '@/assets/svgs/skip.svg'
import save_icon from '@/assets/svgs/merge.svg'
import { isEmpty, uniqBy } from 'lodash-es'

export default {
  components: {
    MaterialInfo,
  },
  props: {
    saveTemp: {
      type: Object,
      required: true,
    },
  },
  data() {
    return {
      formData: {},
      tableData: [],
      dialogFormVisible: false,
      asComponentShow: {
        headerShow: true, // 是否显示搜索框
        treeShow: false, // 是否显示左边树
        tableisEditAble: false, // 是否显示表格的操作相关按钮
        dialogShow: false, // 是否显示form表单
        selectType: 'single',
        paginationShow: true,
      },
      dialogTextMap: {},
      dialogStatus: '',
      dialogSublotVisible: false,
      tempRowsData: null, // 当前选择的行数据
      selectedData: {}, // 选择的物料数据
      positionSourceMap: [],
      positionMap: [],
      rules: {
        deviceTypeName: { required: true, message: 'Necessary Input', trigger: 'blur' },
      },
      operationTypes: [],
      unpack_icon,
      lotInfo: {},
      tempLotInfo: {},
      subLotInfo: {},
      subLots: [],
      wafers: [],
      currentWafers: [],
      dialogWaferVisible: false,
      searchForm: {
        waferCode: '',
        waferType: [],
        ngCode: [],
      },
      operationList: [],
      reverseModeOptions: [],
      operationTypeMap: {
        1: {
          color: 'rgb(37,99,235)',
          icon: unpack_icon,
        },
        2: {
          color: 'rgb(22,163,74)',
          icon: merge_icon,
        },
        3: {
          color: 'rgb(147,51,234)',
          icon: carrier_icon,
        },
        4: {
          color: 'rgb(234,88,12)',
          icon: detain_icon,
        },
        5: {
          color: 'rgb(22,163,74)',
          icon: release_icon,
        },
        6: {
          color: 'rgb(220,38,38)',
          icon: ng_icon,
        },
        7: {
          color: 'rgb(100,100,100)',
          icon: ng_icon,
        },
        8: {
          color: 'rgb(59,130,246)',
          icon: in_icon,
        },
        9: {
          color: 'rgb(79,70,229)',
          icon: out_icon,
        },
        10: {
          color: 'rgb(79,70,229)',
          icon: back_icon,
        },
        11: {
          color: 'rgb(79,70,229)',
          icon: skip_icon,
        },
        16: {
          color: 'rgb(79,70,229)',
          icon: save_icon,
        },
        17: {
          color: 'rgb(147,51,234)',
          icon: carrier_icon,
        },
      },
      processMap: {},
      badnessCodeMap: [],
      rankClassMap: [],
      selectedSubLotCode: null,
    }
  },
  computed: {
    newLotCode(){
      if(this.lotInfo.operationType == 2 && this.mergeOperationList.length > 0){
        return this.mergeOperationList[0].extra.targetLotCode
      }else{
        return this.lotInfo.lotCode
      }
    },
    filterSubLots(){
      if(this.lotInfo.operationType === 14 || this.lotInfo.operationType === 1){
        if (!this.subLots || this.subLots.length === 0) {
          return [];
        }
        const trueItems = this.subLots.filter(item => item.extra?.isSource === true);
        const falseItems = this.subLots.filter(item => item.extra?.isSource === false);
        return falseItems.length === this.subLots.length ? this.subLots : trueItems;
      }
      return this.subLots;
    },
    mergeOperationList() {
      let obj = {}
      return this.operationList
        .reduce((pre, cur) => {
          let key = `${cur.extra.sourceLotCode}_${cur.extra.targetLotCode}`
          if (!obj[key]) {
            obj[key] = true
            pre.push(cur)
          }
          return pre
        }, [])
        .filter((item) => item.extra.isSource)
    },
    unpackOperationList() {
      return this.operationList.filter((item) => !item.extra.isSource)
    },
    uniqUnpackOperationList() {
      return uniqBy(this.unpackOperationList, 'extra.targetLotCode')
    },
    sourceOperationList() {
      return this.operationList.filter((item) => item.extra.isSource).map(item => {
        let matched = this.unpackOperationList.find(ele => item.extra?.targetCarrier == ele.extra?.carrierCode)
        return {
          ...item,
          targetLotCode: matched?.subLotCode,
        }
      })
    },
  },
  watch: {
    dialogFormVisible() {
      if (this.dialogFormVisible) {
        this.init()
      }
    },
  },
  created() {
    getSelecteDatas('operationType', this.operationTypes)
    getSelecteDatas('carrier_change_mode', this.reverseModeOptions)
    getSelecteDatas('sortLevel', this.rankClassMap).then(() => {
      this.rankClassMap.unshift({ label: this.$t('messages.empty_i18'), value: 0 })
    })
    this.getStationMap()
  },
  mounted() {},
  methods: {
    getReverSeModeText(value){
      const data = this.reverseModeOptions.find(item => item.value == value)
      return data ? data.label : ''
    },
    async getStationMap() {
      let processMap = {}
      const res = await currencyApi.currencyGet(`/routerx/v2/process/list`)
      ;(res.data || []).forEach((item) => {
        processMap[item.code] = item.name
      })
      this.processMap = processMap
    },
    async init() {
      currencyApi
        .currencyGet('BizLotController/listReasonByProcess', {
          type: 3,
          processCode: this.lotInfo.processCode,
        })
        .then((res) => {
          this.badnessCodeMap = res.data || []
        })
      let res = await currencyApi.currencyPost(`/XLotBatchResumeLogDetailController/selectList`, {
        'batchResumeLogId.EQ': this.lotInfo.id,
      })
      this.operationList = res.data || []
      let ids = this.operationList.map((item) => item.id)
      if (ids.length == 0) {
        this.lotInfo.badNum = 0
        this.lotInfo.goodNum = 0
      } else {
        if (this.lotInfo.operationType == 6) {
          currencyApi
            .currencyPost(`/XLotBatchResumeWaferDetailLogController/selectList`, {
              'batchResumeDetailLogId.IN': ids,
            })
            .then((res) => {
              this.lotInfo.badNum = (res.data || []).filter(
                (item) => item.waferType == '2' || item.waferType == '3' || item.waferType == '9'
              ).length
            })
        }
        if (this.lotInfo.operationType == 7) {
          currencyApi
            .currencyPost(`/XLotBatchResumeWaferDetailLogController/selectList`, {
              'batchResumeDetailLogId.IN': ids,
            })
            .then((res) => {
              this.lotInfo.goodNum = (res.data || []).filter(
                (item) => !item.waferType || item.waferType == '1'
              ).length
            })
        }
      }
    },
    closeMainDialog() {
      this.tableData = []
      this.formData = {}
      this.dialogFormVisible = false
    },
    closeDialog() {
      this.dialogSublotVisible = false
    },
    showDetailDialog(lotCode, type, subLotCode, filter) {
      if(!lotCode) return
      this.selectedSubLotCode = subLotCode
      this.dialogSublotVisible = true
      currencyApi
        .currencyPost(`/XLotBatchResumeLogDetailController/selectList`, {
          'batchResumeLogId.EQ': this.lotInfo.id,
        })
        .then((res) => {
          let data = res.data || []
          if (type == 'source') data = data.filter((item) => item.extra.isSource)
          if (type == 'target') data = data.filter((item) => !item.extra.isSource)
          if (filter) data = data.filter((item) => item.subLotCode.indexOf(lotCode) > -1)
          this.subLots = data
          this.tempLotInfo = {
            lotCode,
            productCode: this.lotInfo.productCode,
            productName: this.lotInfo.productName,
            totalWaferNum: this.subLots.reduce((pre, cur) => {
              return pre + cur.waferNum
            }, 0),
            subLotNum: this.subLots.length,
          }
        })
    },
    showAllWaferDialog(waferType, list) {
      if(this[list].length == 0) return this.$message.warning(this.$t('messages.sys_NoData'))
      this.searchForm = {
        waferCode: '',
        waferType,
        ngCode: [],
      }
      this.tempLotInfo = {
        lotCode: this.newLotCode,
      }
      this.subLotInfo = {
        subLotCode: this[list].map((item) => item.subLotCode).join(','),
      }
      this.dialogWaferVisible = true
      currencyApi
        .currencyPost(`/XLotBatchResumeWaferDetailLogController/selectList`, {
          'batchResumeDetailLogId.IN': this[list].map((item) => item.id),
        })
        .then((res) => {
          this.wafers = res.data || []
          this.fetchWaferData()
        })
    },
    showWaferDialog(index) {
      this.searchForm = {
        waferCode: '',
        waferType: [],
        ngCode: [],
      }
      this.subLotInfo = this.subLots[index]
      this.dialogWaferVisible = true
      currencyApi
        .currencyPost(`/XLotBatchResumeWaferDetailLogController/selectList`, {
          'batchResumeDetailLogId.IN': [this.subLotInfo.id],
        })
        .then((res) => {
          this.wafers = res.data || []
          this.fetchWaferData()
        })
    },
    formatType(type) {
      const matched = this.operationTypes.find((item) => item.value == type)
      return matched ? matched.key : ''
    },
    fetchWaferData() {
      let data = JSON.parse(JSON.stringify(this.wafers))
      data.forEach((item) => {
        if (!item.waferType) item.waferType = 0
      })
      if (this.searchForm['waferCode'])
        data = data.filter((item) => item.waferCode.indexOf(this.searchForm['waferCode']) > -1)
      if (!isEmpty(this.searchForm['waferType']))
        data = data.filter((item) => this.searchForm['waferType'].includes(item.waferType))
      if (!isEmpty(this.searchForm['ngCode']))
        data = data.filter((item) => this.searchForm['ngCode'].includes(item.ngCode))
      this.currentWafers = data
    },
    resetWaferData() {
      this.searchForm = {
        waferCode: '',
        waferType: [],
        ngCode: [],
      }
      this.fetchWaferData()
    },
  },
}
</script>

<style scoped lang="less">
.formInputStyle {
  width: 200px;
}

.batch-history-card {
  padding: 20px;
  border-radius: 10px;

  .batch-history-card-header {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
  }
}

.transfer-container {
  width: inherit;
  border: 1px solid #e2e5e6;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 10px;
  .transfer-line {
    width: 100%;
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
    .transfer-box {
      border: 1px solid #e2e5e6;
      border-radius: 10px;
      padding: 20px;
      text-align: center;
    }
  }
}

.link-input {
  /deep/.el-input__inner {
    color: #409eff;
  }
}

.barrelList{
  display: flex;
  flex-direction: column;
  padding: 0 16px 16px 16px;
  border: 1px dashed #DCDFE6;
  margin-bottom: 16px;
  background: #FAFCFF;
  .barrelListHeadLine{
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    border-bottom: 1px dashed #A7D0FA;
    padding: 8px 0;
    .barrelListHeadLine-title .el-tag{
      height: 32px;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid #1283F9;
      background: #EDF5FF;
      font-weight: bold;
      line-height: 32px;
    }
  }
}
</style>
