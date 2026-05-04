<template>
  <Title title="계약 관리" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">대상</div>
        </template>
        <el-input v-model="data.search.custCompany.compName" placeholder="고객명" style="margin-left: 5px; width: 150px"
          @keyup.enter="handleEnterKey" />
        <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px"
          @keyup.enter="handleEnterKey" />
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">업체관리코드</div>
        </template>
        <el-input v-model="data.search.compCntrNo" placeholder="업체관리코드" style="margin-left: 5px; width: 200px"
          @keyup.enter="handleEnterKey" />
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">청구방법</div>
        </template>
        <el-select v-model="data.search.billType" placeholder="청구방법" size="small"
          style="margin-left: 5px; width: 100px">
          <el-option v-for="item in data.billingtypes" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">점검자/영업자</div>
        </template>
        <el-input v-model="data.search.checkMemName" placeholder="점검자명" style="margin-left: 5px; width: 200px"
          @keyup.enter="handleEnterKey" />
        <el-input v-model="data.search.salesMemName" placeholder="영업자명" style="margin-left: 5px; width: 200px"
          @keyup.enter="handleEnterKey" />

      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">계약상태</div>
        </template>
        <el-select v-model="data.search.cntrStat" placeholder="상태" size="small" style="margin-left: 5px; width: 100px">
          <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
        <div style="align-items: center; float: right">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">과세유형</div>
        </template>
        <el-select v-model="data.search.vatFlag" placeholder="과세유형" size="small" style="margin-left: 5px; width: 100px">
          <el-option v-for="item in data.vatFlags" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">월매출 실행여부</div>
        </template>
        <div style="display: flex; justify-content: space-between">
          <el-radio-group v-model="data.search.billFlag">
            <el-radio value="">전체</el-radio>
            <el-radio value="01">실행</el-radio>
            <el-radio value="02">미실행</el-radio>
          </el-radio-group>
          <div style="flex: 1; display: flex; align-items: center; justify-content: right">
            <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
          </div>
        </div>
      </el-descriptions-item>
    </el-descriptions>


    <div style="flex: 1; text-align: right; gap: 5">
      <el-button v-if="canWrite" size="small" type="warning" @click="clickExcel" style="margin-right: -5px">엑셀</el-button>
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: -5px">삭제</el-button> -->
      <el-button v-if="canWrite" size="small" type="success" @click="clickSingle">등록</el-button>
    </div>
  </div>

  <div style="margin-top: 10px; margin-bottom: 20px; display: flex; justify-content: space-evenly">
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">계약 유지 수</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.currentuser }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.useCnt }}</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">계약 해지 수</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.user }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.cancelCnt }}</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">계약금액</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ util.money(data.status.money) }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ util.money(data.summary.totalPrice) }}</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">관리점수 현황</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.score }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.totalWeight }} / {{
        data.summary.totalScore }}</p>
    </div>
  </div>

  <div class="wrapper">
    <div class="table-wrapper">
      <h3>검색결과 {{ data.total }}건</h3>
      <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef"
        @sort-change="handleSortChange" @selection-change="changeList" v-infinite="getItems"
        :infinite-scroll-delay="500">
        <el-table-column type="selection" v-model="data.item.cntrSeq" width="40" align="center" />
        <el-table-column prop="compCntrNo" min-width="60" align="right" label="업체관리코드" sortable="custom" />
        <el-table-column prop="building.bdName" label="건물명" min-width="240" align="left" header-align="center"
          sortable="custom">
        </el-table-column>
        <el-table-column prop="custCompany.compName" label="고객명" min-width="240" max-width="160" align="left"
          header-align="center" sortable="custom" />
        <el-table-column label="계약기간" align="center" min-width="100">
          <template #default="scope"> {{ util.viewDate(scope.row.cntrSdate) }} ~ {{ util.viewDate(scope.row.cntrEdate)
          }} </template>
        </el-table-column>
        <el-table-column label="계약용량" align="right" min-width="80">
          <template #default="scope">
            <span v-if="scope.row.cntrStat == '01'">{{ scope.row.building.totPower }}</span>
          </template>
        </el-table-column>
        <el-table-column label="계약관리점수" align="right" min-width="80">
          <template #default="scope">
            <span v-if="scope.row.cntrStat == '01'">{{ Number(scope.row.building.weight).toFixed(1) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="측정관리점수" align="right" min-width="80">
          <template #default="scope">
            <span v-if="scope.row.cntrStat == '01'">{{ Number(scope.row.building.realWeight).toFixed(1) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="계약금액" align="right" width="80">
          <template #default="scope"> {{ util.money(scope.row.totalPrice) }} 원 </template>
        </el-table-column>
        <el-table-column prop="cntrStatName" label="상태" align="center" min-width="60" sortable="custom" />
        <el-table-column prop="taxFlagName" label="계산서발행" align="center" min-width="60" sortable="custom" />
        <el-table-column prop="billType" label="청구방법" align="center" min-width="80" sortable="custom">
          <template #default="scope">
            {{ scope.row.billTypeName }}
          </template>
        </el-table-column>
        <el-table-column prop="billDate" label="청구일" align="center" min-width="70" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.billDate > 0">{{ scope.row.billDate }} 일</span>
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="납부기한" align="center" min-width="80" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.dueDate > 0">
              {{ scope.row.dueMonthName }} {{ scope.row.dueDate }}일
            </span>
          </template>
        </el-table-column>

        <el-table-column prop="salesMemName" label="영업자명" align="center" min-width="80" sortable="custom" />
        <el-table-column prop="checkMemName" label="점검자명" align="center" min-width="80" sortable="custom" />

        <el-table-column prop="checkMember.memTel" label="점검자연락처" align="center" min-width="80" />

        <el-table-column label="설비현황" align="center" width="80">
          <template #default="scope">
            <el-button size="small" type="primary" @click="clickFacility(scope.row)">설비현황</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>

  <el-dialog v-model="data.multi" width="800px">
    <y-table>
      <y-tr>
        <y-th>*파일등록</y-th>
        <y-td>
          <el-row>
            <el-col :span="12">
              <el-text tag="b"> 설정대상 <br /><br /></el-text>
              <el-text style="font-size: 12px">
                <br />
                <!-- A열 = 건물명<br />
                B열 = 대표자<br />
                C열 = 사업자번호<br />
                D열 = 주소<br />
                E열 = 상세주소 -->
              </el-text>
            </el-col>
            <el-col :span="12">
              <!-- <div style="flex: 1; text-align: right; gap: 5">
                <el-upload class="upload" :action="external.upload" :headers="headers" :show-file-list="true"
                  :on-success="handleFileSuccess" :auto-upload="true"
                  :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
                  v-model:file-list="external.files" :limit="1">
                  <template #trigger>
                    <el-button type="success" style="margin-right: 10px"> 엑셀 등록 </el-button>
                  </template>
                  <el-button type="primary" @click="clickDownloadExcelExample"> 예제파일 다운로드 </el-button>
                </el-upload>
              </div> -->
            </el-col>
          </el-row>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickDataSubmit">등록</el-button>
    </template>
  </el-dialog>

  <!-- 계약 상세 다이얼로그 -->
  <el-dialog v-model="data.detail" width="1600px">
    <table>
      <colgroup>
        <col width="50%">
        <col width="50%">
      </colgroup>
      <tbody>
        <tr>
          <td style="padding-right: 5px;">
            <y-table cols style="width: 800px">
              <y-tr>
                <y-th style="width: 120px">지킴이 계약번호</y-th>
                <y-td>
                  <span v-if="data.item.cntrSeq > 0">{{ data.item.cntrSeq }}</span>
                  <el-input type="hidden" v-model="data.item.cntrSeq" />
                </y-td>
                <y-th style="width: 120px">업체관리코드</y-th>
                <y-td>
                  <el-input v-model="data.item.compCntrNo" style="width: 250px" @change="checkCompCntrNo" />
                </y-td>
              </y-tr>
            </y-table>
            <span style="color:blue;">건물정보 (점검대상)</span>
            <!-- 건물 -->
            <y-table>
              <colgroup>
                <col width="15%">
                <col width="35%">
                <col width="15%">
                <col width="35%">
              </colgroup>
              <y-tr>
                <y-th>건물명</y-th>
                <y-td colspan="3">
                  <el-input type="hidden" v-model="data.item.building.bdSeq" />
                  <el-input v-model="data.item.building.bdName" style="width: 250px" />
                  <el-button v-if="data.item.cntrSeq === 0" size="small" type="primary"
                    @click="showBuildingList">찾기</el-button>
                  <el-button v-if="canWrite && data.item.cntrSeq === 0" size="small" type="primary"
                    @click="reset('building')">신규</el-button>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계산서정보</y-th>
                <y-td colspan="3">
                  <el-checkbox v-model="data.item.custBdSync" label="고객정보와 동일" @change="clickCustBdSyc" />
                  <table class="center">
                    <colgroup>
                      <col width="12%">
                      <col width="38%">
                      <col width="12%">
                      <col width="38%">
                    </colgroup>
                    <tbody>
                      <tr>
                            <th>건물사업자명</th>
                            <td style="text-align: left;">
                              <el-input v-model="data.item.building.bdBizName" style="width: 265px" />
                            </td>
                            <th>대표자명</th>
                            <td><el-input v-model="data.item.building.bdCeoName"
                                v-bind:disabled="data.item.custBdSync" />
                            </td>
                          </tr>
                          <tr>
                            <th>사업자번호</th>
                            <td><el-input v-model="data.item.building.bdBizNo" v-bind:disabled="data.item.custBdSync" />
                            </td>
                            <th>종사업장</th>
                            <td><el-input v-model="data.item.building.bdBizBranch" maxlength="4"
                                @input="data.item.building.bdBizBranch = String(data.item.building.bdBizBranch || '').replace(/[^0-9]/g, '').slice(0, 4)" />
                            </td>
                          </tr>
                      <tr>
                        <th>업태</th>
                        <td><el-input v-model="data.item.building.bdBizType" v-bind:disabled="data.item.custBdSync" />
                        </td>
                        <th>종목</th>
                        <td><el-input v-model="data.item.building.bdBizItem" v-bind:disabled="data.item.custBdSync" />
                        </td>
                      </tr>
                      <tr>
                        <th>주소</th>
                        <td><el-input v-model="data.item.building.bdBizAddr" v-bind:disabled="data.item.custBdSync" />
                        </td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.bdBizAddrDtl" v-bind:disabled="data.item.custBdSync" />
                        </td>
                      </tr>
                      <tr>
                        <th>계산서 품목명</th>
                        <td>
                          <div style="display: flex; flex-direction: column; gap: 6px">
                            <el-radio-group v-model="data.item.building.taxItemType">
                              <el-radio-button size="small" value="01">적요명</el-radio-button>
                              <el-radio-button size="small" value="02">직접입력</el-radio-button>
                            </el-radio-group>
                            <el-input
                              v-model="data.item.building.taxItemName"
                              :disabled="(data.item.building.taxItemType || '01') === '01'"
                            />
                          </div>
                        </td>
                        <th>품목 비고</th>
                        <td><el-input v-model="data.item.building.taxItemRemark" />
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>건물주소</y-th>
                <y-td colspan="3">
                  <table class="center">
                    <colgroup>
                      <col width="12%">
                      <col width="38%">
                      <col width="12%">
                      <col width="38%">
                    </colgroup>
                    <tbody>
                      <tr>
                        <th>우편번호</th>
                        <td style="text-align: left;"><el-input v-model="data.item.building.bdZipcode"
                            style="width: 100px" /></td>
                      </tr>
                      <tr>
                        <th>주소</th>
                        <td><el-input v-model="data.item.building.bdAddr" /></td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.bdAddrDtl" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>건물관리자</y-th>
                <y-td colspan="3">
                  <table class="center">
                    <colgroup>
                      <col width="12%">
                      <col width="38%">
                      <col width="12%">
                      <col width="38%">
                    </colgroup>
                    <tbody>
                      <tr>
                        <th>관리자명</th>
                        <td><el-input v-model="data.item.building.bdManager" /></td>
                      </tr>
                      <tr>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.building.bdManagerTel" /></td>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.building.bdManagerEmail" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약/회계담당자</y-th>
                <y-td colspan="3">
                  <el-checkbox v-model="data.item.taxMemSync" label="건물관리자와 동일" @change="clickTaxMemSync" />
                  <table class="center">
                    <colgroup>
                      <col width="12%">
                      <col width="38%">
                      <col width="12%">
                      <col width="38%">
                    </colgroup>
                    <tbody>
                      <tr>
                        <th>계약담당자명</th>
                        <td>
                          <el-input v-bind:disabled="data.item.taxMemSync" v-model="data.item.taxMemName" />
                        </td>
                      </tr>
                      <tr>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.taxMemTel" v-bind:disabled="data.item.taxMemSync" /></td>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.taxMemEmail" v-bind:disabled="data.item.taxMemSync" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>관리형태</y-th>
                <y-td colspan="3">
                  <el-radio-group v-model="data.item.cntrType">
                    <el-radio-button size="small" value="01">안전관리</el-radio-button>
                    <el-radio-button size="small" value="02">상주대행</el-radio-button>
                    <el-radio-button size="small" value="10">유지보수</el-radio-button>
                    <el-radio-button size="small" value="11">안전관리 + 유지보수</el-radio-button>
                    <el-radio-button size="small" value="12">상주대행 + 유지보수</el-radio-button>
                  </el-radio-group>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>점검 담당자</y-th>
                <y-td>
                  <el-input type="hidden" v-if="data.item.checkMember" v-model="data.item.checkMember.memSeq" />
                  <el-input v-if="data.item.checkMember" v-model="data.item.checkMember.memName" style="width:100px" readonly />
                  <el-button size="small" @click="showMemSearch('check', true)">점검자변경</el-button>
                  <el-button v-if="canWrite" size="small" type="danger" @click="reset('check')">삭제</el-button>
                </y-td>
                <y-th>2nd 담당자</y-th>
                <y-td>
                  <el-input type="hidden" v-if="data.item.subMember" v-model="data.item.subMember.memSeq" />
                  <el-input v-if="data.item.subMember" v-model="data.item.subMember.memName" style="width:100px"
                    readonly />
                  <el-button size="small" @click="showMemSearch('sub', true)">2nd변경</el-button>
                  <el-button v-if="canWrite" size="small" type="danger" @click="reset('sub')">삭제</el-button>
                </y-td>
              </y-tr>
              <!-- <y-tr>
            <y-th>건물용도</y-th>
            <y-td><el-input v-model="data.item.building.bdPurpose" /></y-td>
            <y-th>관할기관명</y-th>
            <y-td><el-input v-model="data.item.building.adminOrgan" /></y-td>
          </y-tr>
          <y-tr v-if="data.item.cntrType != '10'">
            <y-th>한전고객번호</y-th>
            <y-td><el-input v-model="data.item.building.kepcoNo" /></y-td>
            <y-th>안전공사고객번호</y-th>
            <y-td><el-input v-model="data.item.building.kescoNo" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>설비정보</y-th>
            <y-td colspan="3">
              <table class="center">
                <y-tr>
                  <y-th>계약용량</y-th>
                  <y-th colspan="2">전압형태</y-th>
                  <y-th>월점검횟수</y-th>
                  <y-th>계약기준점수</y-th>
                  <y-th>측정기준점수</y-th>
                </y-tr>
                <y-tr>
                  <y-td>
                    <el-input v-model="data.item.building.totPower" />
                  </y-td>
                  <y-td colspan="2">
                    <el-radio-group v-model="data.item.building.voltType">
                      <el-radio-button size="small" value="01">저압</el-radio-button>
                      <el-radio-button size="small" value="02">특고압</el-radio-button>
                    </el-radio-group>
                  </y-td>
                  <y-td><el-input v-model="data.item.building.monthCheckCnt" /></y-td>
                  <y-td><el-input v-model="data.item.building.weight" style="width: 100px" /></y-td>
                  <y-td><el-input v-model="data.item.building.realWeight" style="width: 100px" /></y-td>
                </y-tr>

                <y-tr rowspan="2">
                  <y-th colspan="2">수전</y-th>
                  <y-th colspan="2">발전</y-th>
                  <y-th colspan="2">태양광</y-th>
                </y-tr>
                <y-tr>
                  <y-th>용량</y-th>
                  <y-th>전압</y-th>
                  <y-th>용량</y-th>
                  <y-th>전압</y-th>
                  <y-th>용량</y-th>
                  <y-th>전압</y-th>
                </y-tr>
                <tr>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.rcvPower" style="width: 80px" />kW</y-td>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.rcvVolt" style="width: 80px" />V</y-td>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.genPower" style="width: 80px" />kW</y-td>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.genVolt" style="width: 80px" />V</y-td>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.solPower" style="width: 80px" />kW</y-td>
                  <y-td style="white-space: nowrap;"><el-input v-model="data.item.building.solVolt" style="width: 80px" />V</y-td>
                </tr>
                
              </table>
            </y-td>
          </y-tr> -->
            </y-table>
          </td>
          <td style="vertical-align: bottom;">
            <div style="height:45px; vertical-align: top; text-align: right; padding-right: 30px;">
              <el-button size="default" @click="clickCancel">닫기</el-button>
              <el-button v-if="canWrite" size="default" type="primary" @click="clickSave">저장</el-button>
            </div>

            <span style="color:blue;">고객정보</span>
            <!-- 고객 -->
            <y-table cols>
              <y-tr>
                <y-th>고객명</y-th>
                <y-td colspan="3">
                  <el-input type="hidden" v-model="data.item.custCompany.compSeq" />
                  <el-input v-model="data.item.custCompany.compName" style="width: 250px" />
                  <el-button size="small" type="primary" @click="showCustomerList">찾기</el-button>
                  <el-button v-if="canWrite" size="small" type="primary" @click="reset('custCompany')">신규</el-button>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>사업자번호</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizNo" /></y-td>
                <y-th>대표자명</y-th>
                <y-td><el-input v-model="data.item.custCompany.ceoName" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>업태</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizType" /></y-td>
                <y-th>종목</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizItem" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>전화번호</y-th>
                <y-td><el-input v-model="data.item.custCompany.compTel" /></y-td>
                <y-th>팩스번호</y-th>
                <y-td><el-input v-model="data.item.custCompany.compFax" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>이메일</y-th>
                <y-td><el-input v-model="data.item.custCompany.compEmail" /></y-td>
                <y-th>우편번호</y-th>
                <y-td><el-input v-model="data.item.custCompany.compZipcode" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>주소</y-th>
                <y-td><el-input v-model="data.item.custCompany.compAddr" /></y-td>
                <y-th>상세주소</y-th>
                <y-td><el-input v-model="data.item.custCompany.compAddrDtl" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>수신처 정보</y-th>
                <y-td colspan="3">
                  <el-checkbox v-model="data.item.rcvSync" label="건물주소와 동일" @change="clickRcvSyc" />
                  <table class="center">
                    <colgroup>
                      <col width="12%">
                      <col width="38%">
                      <col width="12%">
                      <col width="38%">
                    </colgroup>
                    <tbody>
                      <tr>
                        <th>우편번호</th>
                        <td style="text-align: left;"><el-input v-model="data.item.building.rcvZipcode"
                            v-bind:disabled="data.item.rcvSync" style="width: 100px" /></td>
                      </tr>
                      <tr>
                        <th>주소</th>
                        <td><el-input v-model="data.item.building.rcvAddr" v-bind:disabled="data.item.rcvSync" /></td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.rcvAddrDtl" v-bind:disabled="data.item.rcvSync" />
                        </td>
                      </tr>
                      <tr>
                        <th>수신자명</th>
                        <td><el-input v-model="data.item.building.rcvName" /></td>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.building.rcvTel" /></td>
                      </tr>
                      <tr>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.building.rcvEmail" /></td>
                        <th>팩스번호</th>
                        <td><el-input v-model="data.item.building.rcvFax" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
            </y-table>
          </td>
        </tr>
        <tr>
          <td style="vertical-align: top; padding-top: 10px;">
            <span style="color:blue;">계약정보</span>
            <y-table>
              <y-tr>
                <y-th>계악기간</y-th>
                <y-td colspan="3">
                  <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrSdate"
                    format="YYYY.MM.DD" value-format="YYYYMMDD" /> ~
                  <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrEdate"
                    format="YYYY.MM.DD" value-format="YYYYMMDD" />
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>청구형태</y-th>
                <y-td colspan="3">
                  <el-radio-group v-model="data.item.billType">
                    <el-radio-button size="small" value="01">지로</el-radio-button>
                    <el-radio-button size="small" value="02">계산서</el-radio-button>
                    <el-radio-button size="small" value="03">카드</el-radio-button>
                    <el-radio-button size="small" value="04">CMS</el-radio-button>
                    <el-radio-button size="small" value="05">현금</el-radio-button>
                  </el-radio-group>
                </y-td>
              </y-tr>
              <y-tr v-if="data.item.billType === '04'">
                <y-th>CMS 설정</y-th>
                <y-td colspan="3">
                  <y-table>
                    <colgroup>
                      <col width="15%">
                      <col width="35%">
                      <col width="15%">
                      <col width="35%">
                    </colgroup>
                    <y-tr>
                      <y-th>CMS 상태</y-th>
                      <y-td colspan="3">
                        <el-radio-group v-model="data.item.custCompany.cmsStat">
                        <el-radio-button size="small" value="01">신규</el-radio-button>
                        <el-radio-button size="small" value="02">유지</el-radio-button>
                        <el-radio-button size="small" value="03">해지</el-radio-button>
                      </el-radio-group>
                      </y-td>
                    </y-tr>
                    <y-tr>
                      <y-th>출금은행</y-th>
                      <y-td>
                        <el-select v-model="data.item.custCompany.cmsBank" placeholder="은행 선택">
                          <el-option v-for="bank in data.bankList" :key="bank.codeValue" :label="bank.codeName" :value="bank.codeValue" />
                        </el-select>
                      </y-td>
                      <y-th>출금계좌</y-th>
                      <y-td>
                        <el-input v-model="data.item.custCompany.cmsAccnt" placeholder="숫자만 입력"
                          @input="data.item.custCompany.cmsAccnt = data.item.custCompany.cmsAccnt.replace(/[^0-9]/g, '')" />
                      </y-td>
                    </y-tr>
                    <y-tr>
                      <y-th>이용동의문서</y-th>
                      <y-td colspan="3">CMS 상태가 신규일 경우 동의자료 업로드 필수 (jpg, gif, png 파일만 업로드 가능합니다.)
                        <el-upload ref="cmsUploadRef" class="upload" :multiple="false" :headers="headers"
                          :show-file-list="true" :auto-upload="false"
                          accept=".gif, .jpg, .jpeg, .png"
                          v-model:file-list="data.item.cmsFile">
                          <template #trigger>
                            <el-button type="primary">파일 선택</el-button>
                          </template>
                        </el-upload>
                        <img v-if="data.item.custCompany.cmsFileName" :src="data.item.custCompany.cmsFileName" width='100'/>
                      </y-td>
                    </y-tr>
                  </y-table>

                </y-td>
              </y-tr>
              <y-tr>
                <y-th>과세유형</y-th>
                <y-td>
                  <el-radio-group v-model="data.item.vatFlag" @click="vatFlagClicked" @change="vatFlagChanged">
                    <el-radio-button size="small" value="01">과세</el-radio-button>
                    <el-radio-button size="small" value="02">비과세</el-radio-button>
                    <el-radio-button size="small" value="03">소매매출</el-radio-button>
                  </el-radio-group>
                </y-td>
                <y-th>계산서발행</y-th>
                <y-td>
                  <el-radio-group v-model="data.item.taxFlag">
                    <el-radio-button size="small" value="01">발행</el-radio-button>
                    <el-radio-button size="small" value="02">미발행</el-radio-button>
                  </el-radio-group>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약금액</y-th>
                <y-td colspan="3">
                  <div><el-checkbox v-model="data.item.amountDirectInput" label="직접입력" @change="amountDirectInputChanged" /></div>
                  공급가 <el-input v-model.number="data.item.supplyPrice" style="width: 100px"
                    @change="changeSupplyPrice" /> 원
                  부가세 <el-input v-model.number="data.item.vat" :disabled="!data.item.amountDirectInput" style="width: 100px" /> 원
                  총액 <el-input v-model.number="data.item.totalPrice" :disabled="!data.item.amountDirectInput" style="width: 100px" /> 원
                </y-td>
              </y-tr>
              <y-tr>
                <y-th> 청구(작성)일 </y-th>
                <y-td> 매월 <el-input v-model="data.item.billDate" style="width: 50px" /> 일 </y-td>
                <y-th>
                  납부기한
                </y-th>
                <y-td>
                  <el-radio-group v-model="data.item.dueMonth">
                    <el-radio-button size="small" value="01">당월</el-radio-button>
                    <el-radio-button size="small" value="02">차월</el-radio-button>
                  </el-radio-group>
                  &nbsp;&nbsp;&nbsp;&nbsp;
                  <el-select v-model="data.item.dueDate" size="small" style="width: 60px">
                    <el-option v-for="item in data.dueDates" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>일
                </y-td>
              </y-tr>
              <!-- <y-tr>
      <y-th>정기점검일</y-th>
      <y-td>
        <el-date-picker v-model="data.item.lastdate" type="date" size="small" style="width: 120px" format="YYYY.MM.DD" value-format="YYYY-MM-DD" />
      </y-td>
    </y-tr> -->
              <y-tr>
                <y-th>계약상태</y-th>
                <y-td colspan="3">
                  <el-radio-group v-model="data.item.cntrStat">
                    <el-radio-button size="small" value="01">진행</el-radio-button>
                    <el-radio-button size="small" value="02">종료</el-radio-button>
                  </el-radio-group>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>영업 담당자</y-th>
                <y-td colspan="3">
                  <el-input type="hidden" v-model="data.item.salesMemSeq" />
                  <el-input v-model="data.item.salesMemName" style="width:250px" readonly />
                  <el-button size="small" @click="showMemSearch('sales', true)">영업자변경</el-button>
                  <el-button v-if="canWrite" size="small" type="danger" @click="reset('sales')">삭제</el-button>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>세금계산서 비고</y-th>
                <y-td colspan="3">
                  <el-input v-model="data.item.taxRemark" />
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약 특이사항</y-th>
                <y-td colspan="3">
                  <el-input v-model="data.item.remark" :rows="5" type="textarea" />
                </y-td>
              </y-tr>
            </y-table>
          </td>
          <td style="vertical-align: top; padding-top: 10px;">
            <!-- 첨부파일 목록 -->
            <span style="color:blue;">계약 관련 파일 목록</span>
            <y-table>
              <y-tr>
                <y-td>
                  <div class="upload-container">
                    <el-upload :headers="headers" :multiple="true" :show-file-list="true" :auto-upload="false"
                      v-model:file-list="data.item.files">
                      <el-button size="small" type="success">파일 선택</el-button>
                    </el-upload>
                    <el-button size="small" type="primary" @click="clickFileUpload">업로드</el-button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-td>
                  <el-table :data="data.item.fileList" border :height="340" ref="delRef"
                    @selection-change="delRefChange">
                    <el-table-column type="selection" width="40" align="center" />
                    <el-table-column label="등록일" align="center" width="140">
                      <template #default="scope">
                        {{ util.timestampToDate(scope.row.regDtm) }}
                      </template>
                    </el-table-column>
                    <el-table-column label="파일명" prop="orgName" />
                    <el-table-column label="다운로드" width="100">
                      <template #default="scope">
                        <el-button size="small" type="primary" @click="download(scope.row.fileSeq)">다운로드</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                  <el-button v-if="canWrite" style="float:right;" size="small" type="danger" @click="deleteCompFile">선택삭제</el-button>
                </y-td>
              </y-tr>
            </y-table>
          </td>
        </tr>
      </tbody>
    </table>
    <template #footer>
      <el-button size="small" @click="clickCancel">닫기</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSave">저장</el-button>
    </template>
  </el-dialog>

  <!-- 고객업체 및 건물 등록화면 시작 -->
  <el-dialog v-model="data.dialog_company" width="800px">
    <!-- <CompanyFormDialog ref="companyFormDialog" />  -->

    <Title title="고객 기본 정보" />
    <y-table>
      <y-tr>
        <y-th style="width: 110px">고객 사업자명<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>사업자번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.bizNo" @change="checkCustBizNo" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.ceoName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compTel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compEmail" />
        </y-td>
      </y-tr>
    </y-table>

    <div style="display: flex; justify-content: space-between; gap: 5px" v-if="data.item.custCompany.compSeq > 0">
      <Title title="건물 정보" />

      <div style="flex: 1; text-align: right; gap: 5; margin-top: 15px">
        <el-button size="small" type="success" @click="clickInsertBuilding">건물 추가</el-button>
      </div>
    </div>

    <el-table :data="data.buildingList" border height="200" @row-click="clickUpdateBuilding" ref="buildingRef"
      @selection-change="changeListBuilding" v-if="data.item.custCompany.compSeq > 0">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="bdName" label="건물명" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" align="left" width="70" />
      <el-table-column prop="bdCeoName" label="대표자" align="left" width="80" />
      <el-table-column prop="bdBizNo" label="사업자번호" align="left" width="120" />
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="closeCustCompDialog">닫기</el-button>
      <el-button size="small" type="primary" @click="saveCompany">저장</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="building.visible" width="800px">
    <y-table>
      <y-tr>
        <y-th style="width: 150px">건물명(점검대상)<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>사업자번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-checkbox v-model="building.check" label="고객정보와 동일" @click="clickCheck" />
          <el-input v-model="building.bdBizNo" v-bind:disabled="building.check" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>건물대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdCeoName" v-bind:disabled="building.check" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>건물관리자 연락처<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdManagerTel" placeholder="숫자만 입력" />
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>우편번호</y-th>
        <y-td>
          <el-input v-model="building.bdZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="building.bdAddrDtl" />
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>우편수령지 우편번호</y-th>
        <y-td>
          <el-checkbox v-model="building.checkpost" label="건물정보와 동일" @click="clickCheckPost" />
          <el-input v-model="building.rcvZipcode" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 주소</y-th>
        <y-td>
          <el-input v-model="building.rcvAddr" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 상세주소</y-th>
        <y-td>
          <el-input v-model="building.rcvAddrDtl" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편 수신자</y-th>
        <y-td>
          <el-input v-model="building.rcvName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 전화번호</y-th>
        <y-td>
          <el-input v-model="building.rcvTel" />
        </y-td>
      </y-tr>

    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancelBuilding">닫기</el-button>
      <el-button size="small" type="primary" @click="clickSubmitBuilding">저장</el-button>
    </template>
  </el-dialog>
  <!-- 고객업체 및 건물 등록화면 끝 -->

  <!-- 설비 관리 화면 시작 -->
  <el-dialog v-model="data.visibleFacility" :width="width(100)">
    <FacilityInsert />
  </el-dialog>

  <el-dialog v-model="data.visibleBusiness" width="800px">
    <!-- <el-table :data="data.business.items" border @row-click="clickUpdate" ref="listRef" v-infinite="getItems" height="500"> -->
    <el-table :data="data.business.items" border @row-click="clickUpdate" ref="listRef" height="500">
      <el-table-column prop="building.bdName" label="건물명" align="left" />
      <el-table-column label="계약기간" align="center" width="160">
        <template #default="scope"> {{ scope.row.cntrSdate }} ~ {{ scope.row.cntrEdate }} </template>
      </el-table-column>
      <el-table-column label="계약금액" align="right" width="80">
        <template #default="scope"> {{ util.money(scope.row.supplyPrice + scope.row.vat) }} 원 </template>
      </el-table-column>
      <el-table-column prop="cntrStatName" label="상태" align="center" width="50" />
    </el-table>

    <template #footer>
      <el-button size="small" @click="data.visibleBusiness = false">취소</el-button>
    </template>
  </el-dialog>

  <!-- 점검자 정보 -->
  <el-dialog v-model="data.visibleInspector" width="800px">
    점검자 정보
    <y-table style="margin: 10px 0px">
      <y-tr>
        <y-th style="width: 80px">이름</y-th>
        <y-td>
          {{ data.item.checkMember?.memName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>소속</y-th>
        <y-td>
          {{ data.item.checkMember?.deptName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.checkMember?.memTel }}
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" type="primary" @click="clickInspector">담당자 변경</el-button>
      <el-button size="small" type="success" v-if="data.inspectorchange" @click="clickInspectorSave">저장</el-button>
      <el-button size="small" @click="clickCancelInspector">닫기</el-button>
    </template>
  </el-dialog>

  <!-- 직원목록 -->
  <el-dialog v-model="data.visibleInspectors" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-input v-model="data.member.memName" placeholder="직원명을 입력하세요." style="width: 250px"
        @keyup.enter.native="searchMember(true)" />
      <el-button size="small" class="filter-item" style="margin-right: 20px;" type="primary"
        @click="searchMember(true)">검색</el-button>
      <el-input type="hidden" v-model="data.memRoleType" />
    </div>
    <!-- <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef" @current-change="changeInspectorList" style="height: 600px" v-infinite="getInspectors"> -->
    <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef"
      @row-click="clickSubmitInspector" style="height: 600px" v-infinite="searchMember">
      <el-table-column prop="memId" label="로그인아이디" align="left" />
      <el-table-column prop="memName" label="이름" align="left" width="80" />
      <el-table-column label="팀" align="left" width="100">
        <!-- <template #default="scope">
          {{ getDepartment(scope.row.department) }}
        </template> -->
      </el-table-column>
      <el-table-column prop="memEmail" label="이메일" align="left" />
      <el-table-column prop="memTel" label="연락처" align="left" width="100" />
      <!-- <el-table-column label="권한" align="center" width="70">
        <template #default="scope">
          {{ getLevel(scope.row.level) }}
        </template>
      </el-table-column> -->
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleInspectors = false">닫기</el-button>
      <!--<el-button size="small" type="primary" @click="clickSubmitInspector">등록</el-button>-->
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleBuilding" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-autocomplete v-model="data.popBdName" :fetch-suggestions="buildingSearch" clearable class="inline-input w-50"
        value-key="bdName" placeholder="업체명/건물명" @clear="clearBuilding" @select="handleBuildingSelect"
        style="width: 300px" />
    </div>
    <el-table :data="data.buildingList" highlight-current-row border :height="height(170)" ref="listRef"
      style="height: 600px">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button v-if="scope.row.cntrStatName != '진행'" size="small" class="filter-item" type="success"
            @click="selBuilding(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="bdName" label="건물명" header-align="center" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" header-align="center" align="left" width="80" />
      <el-table-column label="주소" header-align="center" align="left">
        <template #default="scope">
          {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }}
        </template>
      </el-table-column>
      <el-table-column prop="custCompany.compName" label="고객명" header-align="center" align="left" width="120" />
      <el-table-column prop="custCompany.bizNo" label="사업자번호" header-align="center" align="left" width="100" />
      <el-table-column prop="custCompany.ceoName" label="대표자명" header-align="center" align="left" width="80" />
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleBuilding = false">닫기</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleComp" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-autocomplete v-model="data.popCompName" :fetch-suggestions="compSearch" clearable class="inline-input w-50"
        value-key="compName" placeholder="업체명/건물명" @clear="clearCompany" @select="handleCustCompSelect"
        style="width: 300px" />
    </div>
    <el-table :data="data.customerList" highlight-current-row border :height="height(170)" ref="listRef"
      style="height: 600px">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button size="small" class="filter-item" type="success" @click="selCustCompany(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="compName" label="고객명" header-align="center" align="left" width="180" />
      <el-table-column prop="bizNo" label="사업자번호" header-align="center" align="left" width="120" />
      <el-table-column prop="ceoName" label="대표자명" header-align="center" align="left" width="80" />
      <el-table-column label="소속건물" align="left" header-align="center" min-width="200">
        <template #default="scope">
          <div v-for="bd in scope.row.buildingList">{{ bd.bdName }}</div>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleComp = false">닫기</el-button>
    </template>
  </el-dialog>

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, getCurrentInstance, computed, watch } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Building, Company, Customercompanylist, Companylist, Department } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import type { UploadProps } from 'element-plus'
import Extra from '~/models/extra'
import moment from 'moment'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = Customer

const item = {
  cntrSeq: 0,
  number: 0,
  // type: Customer.type.outsourcing,
  // checkdate: 1,  //점검일 사용 안함. 
  // checkMemSeq: 0,
  // checkMemName: '',
  // checkMemTel: '',
  // checkMemEmail: '',
  preCompCntrNo: '',
  cntrSdate: null,
  cntrEdate: null,
  supplyPrice: null,
  vat: null,
  totalPrice: 0,
  amountDirectInput: false,
  cntrType: '01',
  billDate: 1,
  taxMemSync: false,
  custBdSync: false,  //건물정보가 고객정보와 동일 여부. 
  rcvSync: false,
  taxMemSyncFlag: '02',
  taxMemName: '',
  taxMemTel: '',
  taxMemEmail: '',
  billType: '02',
  cntrStat: '01',
  compSeq: 0,
  bdSeq: 0,
  user: 0,
  vatFlag: '01',
  oldVatFlag: '',
  dueMonth: '01',
  dueDate: null,
  custCompany: {
    compSeq: 0,
    compName: '',
  },
  checkMember: {
    memSeq: 0,
    memName: '',
    memTel: '',
    memEmail: '',
  },
  subMember: {
    memSeq: 0,
    memName: '',
    memTel: '',
    memEmail: '',
  },
  building: {
    bdSeq: null,
    bdName: '',
    bdBizAddr: '',
    bdBizAddrDtl: '',
    kepcoNo: '',
    kescoNo: '',
    taxItemType: '01',
    taxItemName: '',
    taxItemRemark: '',
  },
  files: [],
  fileList: [],
  // CMS 관련 필드들
  cmsId: '',
  cmsBank: '',
  cmsAccount: '',
  cmsAgreementFiles: [],
  // extra: {
  //   building: {
  //     id: null,
  //   },
  //   company: {
  //     id: 0,
  //   },
  // },
}

interface companyModel {
  compSeq: number,
  compName: string,
}

const user = {
  memSeq: 0,
  memId: '',
  memPwd: '',
  memName: '',
  memEmail: '',
  memTel: '',
  level: 1,
  approval: 1,
  rejectreason: '',
  // status: 1,
  memStat: '01',
  compSeq: 0,
  department: 0,
  date: '',
  page: {
    pageNo: 1,
    pageSize: 50,
    totalCnt: 0,
  },
}

const company = {
  compSeq: 0,
  compName: '',
  bizNo: '',
  ceoName: '',
  compZipcode: '',
  compAddr: '',
  compAddrDtl: '',
  compType: '02',
  compTel: '',
  compEmail: ''
}

const building = reactive({
  visible: false,
  check: false,
  checkpost: false,
  bdSeq: 0,
  bdName: '',
  bdBizNo: '',
  bdCeoName: '',
  bdManager: '',
  bdManagerTel: '',
  bdManagerEmail: '',
  bdAddr: '',
  bdAddrDtl: '',
  bdZipcode: '',
  rcvZipcode: '',
  rcvAddr: '',
  rcvAddrDtl: '',
  rcvName: '',
  rcvTel: '',
  items: [],
})

const external = reactive({
  type: 1,
  filename: '',
  originalfilename: '',
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [],
})

const data = reactive({
  session: {
    level: 0,
    company: 0,
  },
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  company: {},
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  popCompName: '',
  popBdName: '',
  // page: 1,
  // pagesize: 50,
  item: util.clone(item),
  visible: false, //
  single: false,  //계약 단건 등록 창
  detail: false,  //계약 종합관리 창
  dialog_company: false, //
  multi: false,
  visibleFacility: false,
  visibleBusiness: false,
  visibleInspector: false,
  visibleInspectors: false,
  visibleComp: false,
  visibleBuilding: false,
  search: {
    name: '',
    compCntrNo: null,
    company: {},
    building: {
      bdName: null,
    },
    custCompany: {
      compName: null,
      compSeq: null,
    },
    billType: '',
    cntrType: null,
    cntrStat: '01',
    vatFlag: '',
    checkMemName: '',
    salesMemName: '',
    type: 0,
    startdate: '',
    status: 1,
    enddate: '',
  },
  summary: {
    useCnt: 0,
    cancelCnt: 0,
    totalPrice: 0,
    totalWeight: 0,
  },
  customerList: [],
  // companys: [],
  // users: [],
  contractList: [],
  memberList: [],
  buildingList: [],
  allBuildingList: [],
  allCustomerList: [],
  business: {
    items: [],
    total: 0,
  },
  departments: [],
  inspector: 0,
  dummyInspector: util.clone(user),
  member: util.clone(user),
  inspectors: [],
  inspectorTotal: 0,
  inspectorpage: 1,
  inspectorpagesize: 20,
  memRoleType: null,
  // member: {
  //   memName: '',
  //   memId: '',
  //   page: {
  //     pageNo: 1,
  //     pageSize: 20,
  //     totSize: 0,
  //   }
  // },
  types: [
    { id: 0, name: ' ' },
    { id: 1, name: '직영' },
    { id: 2, name: '위탁관리' },
  ],
  statuss: [
    { id: '', name: '계약상태' },
    { id: '01', name: '진행' },
    { id: '02', name: '종료' },
  ],
  billingtypes: [
    { id: '', name: '청구방법' },
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  vatFlags: [
    { id: '', name: '과세유형' },
    { id: '01', name: '과세' },
    { id: '02', name: '비과세' },
    { id: '03', name: '소매매출' },
  ],
  dueMonths: [
    { id: '', name: '선택' },
    { id: '01', name: '당월' },
    { id: '02', name: '차월' },
  ],
  dueDates: [
    { id: '', name: '선택' },
    { id: '1', name: '1' },
    { id: '2', name: '2' },
    { id: '3', name: '3' },
    { id: '4', name: '4' },
    { id: '5', name: '5' },
    { id: '6', name: '6' },
    { id: '7', name: '7' },
    { id: '8', name: '8' },
    { id: '9', name: '9' },
    { id: '10', name: '10' },
    { id: '11', name: '11' },
    { id: '12', name: '12' },
    { id: '13', name: '13' },
    { id: '14', name: '14' },
    { id: '15', name: '15' },
    { id: '16', name: '16' },
    { id: '17', name: '17' },
    { id: '18', name: '18' },
    { id: '19', name: '19' },
    { id: '20', name: '20' },
    { id: '21', name: '21' },
    { id: '22', name: '22' },
    { id: '23', name: '23' },
    { id: '24', name: '24' },
    { id: '25', name: '25' },
    { id: '26', name: '26' },
    { id: '27', name: '27' },
    { id: '28', name: '28' },
    { id: '29', name: '29' },
    { id: '30', name: '30' },
    { id: '31', name: '31' },
  ],
  building: {
    bdBizNo: '',
  },
  inspectorchange: false,
  bankList: [],
})

const ensureTaxItemType = (target: any) => {
  if (!target) {
    return
  }
  if (util.isEmpty(target.taxItemType)) {
    target.taxItemType = util.isEmpty(target.taxItemName) ? '01' : '02'
  }
}

watch(
  () => data.item.building,
  (building) => {
    ensureTaxItemType(building)
  },
  { immediate: true }
)

watch(
  () => data.item.building?.taxItemType,
  (type) => {
    if ((type || '01') === '01' && data.item.building) {
      data.item.building.taxItemName = ''
    }
  },
  { immediate: true }
)

watch(
  () => data.item.building?.taxItemName,
  (name) => {
    if ((data.item.building?.taxItemType || '01') === '01' && !util.isEmpty(name) && data.item.building) {
      data.item.building.taxItemName = ''
    }
  }
)

const handleEnterKey = async (event) => {
  if (event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}

async function clickSearch() {
  // console.log("clickSearch")
  await getItems(true)
}

function clickInspectorSearch() {
  searchMember(true)
}

async function initData() {
  let res = await Customer.init()
  // console.log(res)
  let result = res.result;
  if (result.code === 1) {
    data.company = res.company;
    data.summary = res.summary;
    data.memberList = res.memberList;

    data.memberList = [{ memSeq: 0, memName: '' }, ...res.memberList]

    const customerList = res.customerList;

    //고객목록 생성 및 가나다순 정렬 -> 동일 고객을 그루핑하고 하위에 buildingList를 담음
    data.allCustomerList = customerList.reduce((result, company) => {
      const compSeq = company.compSeq;
      if (!result[compSeq]) {
        result[compSeq] = { company, buildingList: [] };
      }
      result[compSeq] = { ...company, buildingList: result[compSeq].buildingList };

      result[compSeq].buildingList.push(company.building);

      return result;
    }, {});

    data.allCustomerList = Object.values(data.allCustomerList);
    data.allCustomerList = data.allCustomerList.sort((a, b) => a.compName.localeCompare(b.compName));
    //리스트를 건물 중심으로 재설정, 가나다순 정렬
    // data.buildingList = customerList.filter(company => !util.isEmpty(company.building)).sort((a, b) => a.building.bdName?.localeCompare(b.building.bdName));
    data.allBuildingList = customerList.map(({ building, ...companyRest }) => ({
      ...building,
      custCompany: { ...companyRest }
    })).sort((a, b) => a.bdName?.localeCompare(b.bdName));

    data.customerList = util.clone(data.allCustomerList);
    data.buildingList = util.clone(data.allBuildingList);
    //console.log(data.item.buildingList)
    console.log(data.customerList)
    // console.log(data.buildingList)

  }
}

//계약목록 가져오기
async function getItems(reset: boolean) {
  if (isFetchingMainItems.value) {
    return
  }

  if (reset !== true) {
    if (data.total > 0 && data.items.length >= data.total) {
      return
    }

    const wrapEl = getTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      const atBottom = scrollHeight <= Math.ceil(scrollTop + clientHeight)
      if (atBottom) {
        if (lastMainInfiniteTriggerScrollTop.value === scrollTop) {
          return
        }
        lastMainInfiniteTriggerScrollTop.value = scrollTop
      }
    }
  } else {
    lastMainInfiniteTriggerScrollTop.value = null
  }

  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
    initData();
  } else {
    if (data.total < data.page.pageSize) {
      // console.log("total < pageSize")
      return;
    }
  }
  isFetchingMainItems.value = true
  try {
    console.log("검색 전 page::", data.page);
    data.search.page = data.page
    let res = await model.getContractList(data.search)
    // console.log(res);
    let result = res.result;
    if (result.code != 1) {
      util.alert(result.msg)
      return;
    }
    const contractList = res.contractList;
    let items = []
    console.log("검색 후 page::", res.page);
    const page = res.page;
    data.page = page;

    for (let i = 0; i < contractList.length; i++) {
      let item = contractList[i]

      item.index = (data.page.pageNo - 1) * data.page.pageSize + i
      items.push(item)

      // data.items.push(item)
    }
    if (reset === true || data.page.pageNo === 1) {
      data.items = items
    } else {
      data.items.push(...items)
    }

    if (page.pageNo === 1 || page.totalCnt > 0) {
      console.log(`${page.pageNo} ${page.totalCnt}`);
      data.total = page.totalCnt;
    }
    data.page.pageNo++
    //은행코드 목록
    res = await Customer.listCode('BANK');
    if (util.checkResponse(res)) {
      data.bankList = res.codeList;
    }
  } finally {
    isFetchingMainItems.value = false
  }
}

/**
 * 계약관련 업무파일 업로드
 */
async function clickFileUpload() {
  console.log(data.item.files)
  if (util.isEmpty(data.item.files)) {
    util.alert("파일을 선택해주세요.");
    return;
  }
  util.loading(true);

  //let filenames = external.files.map(item => item.response.filename)
  // await Extra.external(external.type, filenames)
  const uploadParam = {
    fileList: data.item.files,
    cntrSeq: data.item.cntrSeq,
    bdSeq: data.item.bdSeq,
  };
  console.log(uploadParam);
  const res = await Extra.fileUpload(uploadParam);
  const result = res.result;
  util.loading(false);
  if (util.isEmpty(res)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;
  } else if (result.code != 1) {
    util.alert(result.msg);
    return;
  } else {
    util.alert("저장되었습니다.");
    await listCompFile();
  }

  data.item.files = [];
}

//파일 다운로드
async function download(fileSeq: number) {
  // location.href= import.meta.env.VITE_API_URL + "/api/v1/download/file/" + fileSeq;
  window.open(import.meta.env.VITE_API_URL + "/api/v1/download/file/" + fileSeq, "_blank");
}

async function deleteCompFile() {
  const seqs = delRef.value.map(item => item.fileSeq);
  if (util.isEmpty(seqs)) {
    util.alert("선택된 파일이 없습니다.");
    return;
  }
  if (confirm("삭제하시겠습니까?")) {
    util.loading(true);
    const res = await Extra.deleteCompFile(seqs.join(','));
    const result = res.result;
    util.loading(false);
    if (util.checkResponse(res)) {
      //화면 목록에서 빼기
      const fileList = data.item.fileList.filter(item => !seqs.includes(item.fileSeq));
      data.item.fileList = fileList;

      util.alert("삭제되었습니다.");
    }
  }

  // util.loading(true);
  // const res = await Extra.deleteCompFile(seqs.join(','));
  // const result = res.result;
  // util.loading(false);
  // if(util.checkResponse(res)) {
  //   //화면 목록에서 빼기

  //   util.alert("삭제되었습니다.");
  // }
}

/**
 * 업체 목록 다이얼로그 보이기
 */
function showCustomerList() {
  // console.log(data.customerList);
  data.customerList = util.clone(data.allCustomerList);
  data.popCompName = '';
  data.visibleComp = true;
}
function showBuildingList() {
  data.buildingList = util.clone(data.allBuildingList);
  data.popBdName = '';
  data.visibleBuilding = true;
}

async function searchCompany(reset: boolean) {

}

/**
 * 선택된 건물정보 반영
 * @param bdSeq 
 */
async function selBuilding(building: any) {
  //console.log(bdSeq);
  // const res = await Building.get(bdSeq);
  // console.log(res)
  // if(util.checkResponse(res)) {
  //     data.item.building = util.clone(res.building);
  // }
  data.item.building = util.clone(building);
  data.visibleBuilding = false;
}

/**
 * 계약 다이얼로그에 선택된 고객업체정보 반영
 */
async function selCustCompany(company: any) {
  // const res = await Company.get(compSeq);
  // console.log(res)
  // if(util.checkResponse(res)) {
  //     data.item.custCompany = util.clone(res.company);
  //     console.log(data.item.custCompany);
  // }
  console.log(company)
  data.item.custCompany = util.clone(company);
  data.visibleComp = false;
}

/**
 * 점검자/2nd/영업자 삭제
 * @param type 
 */
async function reset(type: string) {
  switch (type) {
    case "check":
      data.item.checkMember.memSeq = '';
      data.item.checkMember.memName = '';
      break;
    case "sub":
      data.item.subMember.memSeq = '';
      data.item.subMember.memName = '';
      break;
    case "sales":
      data.item.salesMemSeq = '';
      data.item.salesMemName = '';
      break;
    case "custCompany":
      data.item.custCompany = {};
      break;
    case "building":
      data.item.building = {};
      data.item.taxMemName = '';
      data.item.taxMemTel = '';
      data.item.taxMemEmail = '';
      break;
  }
}


const clickExcel = () => {
  let url = `/api/v1/download/contract/excel?${util.objectToQueryString(data.search)}`
  let filename = `건물계약목록-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}

async function checkCompCntrNo() {
  console.log(data.item.preCompCntrNo);
  const res = await model.selectContractByCompCntrNo(data.item.compCntrNo);
  if (util.checkResponse(res)) {
    if (!util.isEmpty(res.contract)) {
      util.alert("이미 존재하는 고객번호입니다.");
      data.item.compCntrNo = data.item.preCompCntrNo;
      return;
    }
  }
}

async function selectCustomer() {
  const res = await Customercompanylist.selectCustomer({
    compSeq: data.item.custCompany.compSeq
  })
  console.log(res)
  const result = res.result
  if (result.code != 1) {
    alert(result.msg)
    return
  }
  const customer = res.customer
  data.item.custCompany = customer
  console.log(customer.buildingList)
  // data.item.building.items = customer.buildingList
  // data.buildingList = customer.buildingList.filter((b) => {return b.cntrStat === '00'})
  data.buildingList = customer.buildingList

}

/**
 * 사업자번호 중복체크
 */
const checkCustBizNo = async () => {
  const bizNo = data.item.custCompany.bizNo
  if (util.isEmpty(bizNo) || util.isEmpty(bizNo.trim().replaceAll("-", ""))) {
    util.alert("사업자번호를 입력하세요.")
    return
  }
  const res = await Customercompanylist.listCustomer({ bizNo });
  console.log(res)
  const result = res.result
  if (util.checkResult(result)) {
    if (res.customerList.length > 0) {
      util.alert("중복된 사업자번호입니다.")
      data.item.custCompany.bizNo = ""
      return
    }
  }

}

/**
 * 고객목록에서 고객명 또는 건물명으로 검색
 */
const compSearch = (str: string, callback: any) => {
  const result = str ? data.allCustomerList.filter(compSearchFilter(str)) : data.allCustomerList
  console.log(callback);
  callback(result)
}
const compSearchFilter = (queryString: string) => {
  return (comp: any) => {
    let isOk = comp.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    if (!isOk) {
      comp.buildingList.forEach((b) => {
        if (b.bdName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0) {
          isOk = true;
        }
      })
    }
    return isOk;
  }
}
//등록창에서 검색된 업체 선택 이벤트 발생시 처리
const handleCustCompSelect = (company: any) => {
  // console.log("@@handleCustCompSelect::" + company)
  data.customerList = util.clone(data.allCustomerList.filter((b) => b.compSeq === company.compSeq));
  //selectCustomer()
}

const buildingSearch = (str: string, callback: any) => {
  const result = str ? data.allBuildingList.filter(buildingSearchFilter(str)) : data.allBuildingList
  callback(result)
}
const buildingSearchFilter = (queryString: string) => {
  return (bd: any) => {
    // console.log(bd);
    let isOk = bd.bdName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    if (!isOk) {
      isOk = bd.custCompany.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    }
    return isOk;
  }
}
//등록창에서 검색된 업체 선택 이벤트 발생시 처리
const handleBuildingSelect = (bd: any) => {
  console.log(bd);
  data.buildingList = util.clone(data.allBuildingList.filter((b) => b.bdSeq === bd.bdSeq));

  //console.log(data.item.buildingList);
  // data.item.custCompany = company
  //selectCustomer()
}


//등록창 검색에서 업체 삭제시 이벤트
const clearCompany = () => {
  data.item.custCompany = util.clone(item.custCompany);
}
const clearBuilding = () => {
  data.item.building = util.clone(item.building);
}

/**
 * 영업자별 건물 계약 목록
 * @param salesMemSeq 
 */
async function getBusiness(salesMemSeq: number) {
  console.log("영업자 클릭 => " + salesMemSeq)
  if (salesMemSeq > 0) {
    const res = await model.getContractList({
      salesMemSeq,
      page: {
        pageSize: -1,
      }
    })
    // let res = await model.find({
    //   company: data.search.company,
    //   // building: data.search.building,
    //   salesuser: salesuser,
    //   orderby: 'cu_id desc',
    // })
    console.log(res)

    data.business.total = res.page.totalCnt
    data.business.items = res.contractList
  }

}

/**
 * 직원 검색 팝업
 * type -> check: 선임자, sub: 점검자(2nd), sales: 영업자
 * @param reset 
 */
const showMemSearch = async (type: string, reset: boolean) => {
  searchMember(reset)
  data.memRoleType = type;
  data.visibleInspectors = true
}

const searchMember = async (reset: boolean) => {
  if (isFetchingMembers.value) {
    return
  }

  if (reset !== true) {
    if (data.member.page.totalCnt > 0 && data.memberList.length >= data.member.page.totalCnt) {
      return
    }

    const wrapEl = getTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      const atBottom = scrollHeight <= Math.ceil(scrollTop + clientHeight)
      if (atBottom) {
        if (lastMemberInfiniteTriggerScrollTop.value === scrollTop) {
          return
        }
        lastMemberInfiniteTriggerScrollTop.value = scrollTop
      }
    }
  } else {
    lastMemberInfiniteTriggerScrollTop.value = null
  }

  isFetchingMembers.value = true
  try {
  if (reset === true) {
    data.member.page = {
      pageNo: 1,
      pageSize: 50,
    }
  }

  const res = await Extra.usersearch({
    memName: data.member.memName,
    memStat: '02',
    page: data.member.page
  })
  console.log(res)
  const result = res.result
  if (util.checkResult(result)) {
    const page = res.page
    const memList = res.memberList

    if (reset === true || page.pageNo === 1) {
      data.memberList = memList;
    } else {
      data.memberList.push(...memList);
    }

    data.member.page.pageNo++
    data.member.page.totalCnt = page.totalCnt
  }
  // data.member.page = {
  //   totCou
  // }
  } finally {
    isFetchingMembers.value = false
  }
}

async function clickSingle() {
  console.log("@@clickSingle")
  console.log(item)
  data.item = util.clone(item)

  // data.buildings = [{ bdSeq: 0, bdName: ' ' }]
  data.detail = true
  // data.detail = true;
  // data.visible= false
  data.visible = false
  // data.dialog_company = false
}

/**
 * 테이블 row 클릭시 계약상세 또는 담당자 레이어 팝업
 * @param item 계약데이터
 * @param index row정보
 */
async function clickUpdate(item: any, index: any) {
  console.log(item)
  // console.log(index.no)
  if (index == null) {
    return
  }
  const no = index.no
  const label = index.label
  console.log(no + ", " + label)

  if (no == 0 || label === "설비현황") {
    return
  }

  if (label == "영업자명") {
    util.loading(true)
    getBusiness(item.salesMemSeq)
    util.loading(false)
    data.visibleBusiness = true
    return
  }

  if (label == "점검자명") {
    data.item = util.clone(item)

    data.inspectorchange = false
    data.inspector = item.checkMember
    data.visibleInspector = true
    return
  }
  // 계약 상세정보 조회
  let res = await model.selectContract(item.cntrSeq);

  if (util.checkResponse(res)) {
    data.item = res.contract;
    if(!util.isEmpty(data.item.custCompany.cmsFileName)){
      data.item.custCompany.cmsFileName = import.meta.env.VITE_API_URL + data.item.custCompany.cmsFileName;
    }
    console.log(data.item);
  }
  await listCompFile();
  /*
  let res = await Building.find({
    company: item.company.id,
    orderby: 'b_name',
  })

  data.buildings = [{ id: 0, name: ' ' }, ...res.items]
  */

  // item.company = item.extra.company.id
  // item.building = item.extra.building.id

  // changeCompany(item.custCompany.compSeq)
  // changeBuilding(item.building.bdSeq)

  // data.item = util.clone(item);
  data.item.preCompCntrNo = data.item.compCntrNo;
  if(!util.isEmpty(item.checkMemSeq)) {
    res = await User.get(item.checkMemSeq)
    const result = res.result
    if (util.isEmpty(result)) {
      util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
      return
    } else if (result.code != 1) {
      util.alert(result.msg)
      return
    }
    const member = res.member
    if (member != null) {
      data.inspect = member
    } else {
      data.inspect = util.clone(user)
    }
  }
  

  if (data.item.taxMemSyncFlag === "01") {
    data.item.taxMemSync = true;
  } else {
    data.item.taxMemSync = false;
  }
  console.log(res)

  // data.single = true
  data.detail = true
}

//클릭시 정렬
const handleSortChange = ({ prop, order }) => {
  console.log("@@handleSortChange::", prop, order);
  console.log(util.toSnakeCase(prop));
  // let orderType = util.toSnakeCase(prop);
  let orderType = prop;
  switch (orderType) {
    case "compCntrNo":
      orderType = "ct.comp_cntr_no";
      break;
    case "custCompany.compName":
      orderType = "cu.comp_name";
      break;
    case "building.bdName":
      orderType = "b.bd_name";
      break;
    case "cntrStatName":
      orderType = "ct.cntr_stat";
      break;
    case "billType":
      orderType = "ct.bill_type";
      break;
    case "billDate":
      orderType = "ct.bill_date";
      break;
    case "dueDate":
      orderType = "ct.due_month||ct.due_date";
      break;
    case "checkMemName":
      orderType = "cm.mem_name";
      break;
    case "salesMemName":
      orderType = "ct.sales_mem_name";
      break;
  }
  let orderBy = order === 'ascending' ? 'asc' : 'desc';
  data.page.orderType = orderType;
  data.page.orderBy = orderBy;

  console.log(orderType, orderBy);
  if (util.isEmpty(orderType)) {
    util.alert("정렬할 컬럼을 선택하세요.");
    return;
  }

  getItems(true);

};

//계약 관련 파일목록 조회
async function listCompFile() {
  const res = await Extra.listCompFile({
    cntrSeq: data.item.cntrSeq,
    page: {
      pageSize: -1,
    }
  });
  console.log(res)
  if (util.checkResponse(res)) {
    data.item.fileList = res.fileList;
  }
}


function clickInspector() {
  searchMember(true)
  data.visibleInspectors = true
}

//화면 로딩시 계약 요약정보와 건물계약 리스트 불러옴
onMounted(async () => {
  data.session = store.getters['getUser']

  util.loading(true)

  // await initData()
  await getItems(true)

  data.visible = false
  util.loading(false)
})

function clickCancel() {
  data.detail = false;
  data.single = false
  data.multi = false
  data.visible = false
  data.dialog_company = false
}

function closeCustCompDialog() {
  data.dialog_company = false
}

function clickCancelInspector() {
  data.member = util.clone(user)
  data.visibleInspector = false
}

const listRef = ref<InstanceType<typeof ElTable>>()
const isFetchingMainItems = ref(false)
const lastMainInfiniteTriggerScrollTop = ref<number | null>(null)
const isFetchingMembers = ref(false)
const lastMemberInfiniteTriggerScrollTop = ref<number | null>(null)
const getTableWrapEl = (): HTMLElement | null => {
  const refVal = listRef.value as any
  const tableVm = Array.isArray(refVal) ? refVal[0] : refVal
  const el = tableVm?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref([])
const delRef = ref([])
const setCurrent = (row?: User) => {
  listRef.value!.setCurrentRow(row)
}

const toggleListSelection = rows => {
  if (rows) {
    rows.forEach(row => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
  }
}
const changeList = val => {
  console.log(val)
  listSelection.value = val
  console.log(listRef.value)
}

const clickSubmitInspector = (val) => {
  console.log("clickSubmitInspector.dummyInspector::")
  console.log(val)
  data.dummyInspector = val
  if (data.dummyInspector == null) {
    return
  }
  console.log(data.dummyInspector)
  // data.item.checkMemName = data.dummyInspector.memName
  // data.item.checkMemSeq = data.dummyInspector.memSeq
  // console.log("checkMemSeq:: " + data.item.checkMemSeq)
  if (data.memRoleType === "sales") {
    data.item.salesMemSeq = data.dummyInspector.memSeq;
    data.item.salesMemName = data.dummyInspector.memName;
  } else if (data.memRoleType === "sub") {
    data.item.subMember = data.dummyInspector;
  } else {
    data.item.checkMember = data.dummyInspector
  }

  data.visibleInspectors = false
  data.inspectorchange = true
  data.dummyInspector = util.clone(user)

}

function clickDeleteMulti() {
  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let item = {
        id: value.id,
      }

      await model.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

/**
 * 고객업체 등록/수정 처리
 */
async function saveCompany() {
  let item = util.clone(data.item.custCompany)

  if (item.compName == '') {
    util.alert('고객 사업자명을 입력하세요')
    return
  }

  if (item.ceoName == '') {
    util.alert('대표자명을 입력하세요')
    return
  }

  if (item.bizNo == '') {
    util.alert('사업자번호를 입력하세요')
    return
  }
  item.bizNo = item.bizNo.replaceAll("-", "");
  // if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) == false) {
  //   alert('사업자번호 양식이 맞지 않습니다')
  //   return    
  // }
  if (/^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) == false) {
    alert('사업자번호 형식이 맞지 않습니다')
    return
  }

  if (item.compZipcode == '') {
    util.alert('주소를 입력하세요')
    return
  }
  if (item.compAddr == '') {
    util.alert('주소를 입력하세요')
    return
  }

  if (item.compTel == '') {
    util.alert('연락처를 입력하세요')
    return
  }

  // if (item.compEmail == '') {
  //   util.alert('이메일을 입력하세요')
  //   return
  // }
  const param = {
    compSeq: item.compSeq,
    compName: item.compName,
    ceoName: item.ceoName,
    bizNo: item.bizNo,
    compZipcode: item.compZipcode,
    compAddr: item.compAddr,
    compAddrDtl: item.compAddrDtl,
    compTel: item.compTel,
    compEmail: item.compEmail,
  }


  let isDone = false
  util.loading(true)

  // let res
  if (item.compSeq > 0) {
    const res = await Company.update(param)
    const result = res.result
    if (result.code === 1) {
      util.alert('저장 되었습니다')

    } else {
      util.alert(result.msg)
    }
  } else {
    item.company = data.session.compSeq
    const res = await Company.insert(param)
    console.log(res)
    const result = res.result
    if (result.code === 1) {
      data.customerList = res.customerList;
      data.item.custCompany.compSeq = res.custCompSeq
      // console.log(data.item.custCompany.compSeq)
      data.buildingList = []
      util.alert('등록 되었습니다')
    } else {
      util.alert(result.msg)
    }
  }

  //

  await getItems(true)

  if (item.compSeq > 0) {
    // data.visible = false
    // data.single = false
    data.dialog_company = false
  } else {

  }
  util.loading(false)
}

/**
 * 계약정보 저장
 */
async function clickSave() {
  let item = util.clone(data.item)
  console.log("@@clickSubmit: 계약 등록")
  console.log(item)
  // return;

  const cntrSeq = item.cntrSeq
  const compCntrNo = item.compCntrNo;
  const bdSeq = item.building.bdSeq
  const cntrType = item.cntrType
  const cntrStat = item.cntrStat
  // const bdManager = item.bdManager
  // const bdManagerTel = item.bdManagerTel
  const checkMemSeq = item.checkMember?.memSeq
  const checkMemName = item.checkMember?.memName
  const taxMemName = item.taxMemName
  const taxMemTel = item.taxMemTel
  const taxMemEmail = item.taxMemEmail
  const taxMemSyncFlag = item.taxMemSyncFlag
  const cntrSdate = item.cntrSdate
  const cntrEdate = item.cntrEdate
  const billType = item.billType
  const vatFlag = item.vatFlag
  const taxFlag = item.taxFlag;
  const supplyPrice = item.supplyPrice
  const vat = item.vat
  const totalPrice = item.totalPrice
  const billDate = item.billDate
  const dueMonth = item.dueMonth
  const dueDate = item.dueDate
  const remark = item.remark
  const taxRemark = item.taxRemark
  const salesMemSeq = item.salesMemSeq
  const salesMemName = item.salesMemName

  // const bdManager = item.building.bdManager;
  // const bdManagerTel = item.building.bdManagerTel;
  // const bdManagerEmail = item.building.bdManagerEmail;

  const subMember = item.subMember;

  const building = item.building;
  const custCompany = item.custCompany;

  // if(bdSeq == undefined || bdSeq === 0) {
  //   util.alert("계약 대상 건물을 지정하세요.");
  //   return;
  // }

  // console.log(item.subMember);

  // return;
  building.cntrType = cntrType;
  if (item.custBdSync) {
    building.custSyncFlag = "01";
    building.bdBizNo = data.item.custCompany.bizNo;
    building.bdCeoName = data.item.custCompany.ceoName;
    building.bdBizType = data.item.custCompany.bizType;
    building.bdBizItem = data.item.custCompany.bizItem;
    building.bdBizAddr = data.item.custCompany.compAddr;
    building.bdBizAddrDtl = data.item.custCompany.compAddrDtl;
  } else {
    building.custSyncFlag = "02";
  }

  if (data.item.rcvSync) {
    building.rcvSyncFlag = "01";
    building.rcvZipcode = data.item.building.bdZipcode;
    building.rcvAddr = data.item.building.bdAddr;
    building.rcvAddrDtl = data.item.building.bdAddrDtl;
  } else {
    building.rcvSyncFlag = "02";
  }

  if (!util.isEmpty(building.bdBizBranch)) {
    building.bdBizBranch = String(building.bdBizBranch ?? '').replace(/[^0-9]/g, '').slice(0, 4)
    if (!/^[0-9]{4}$/.test(String(building.bdBizBranch))) {
      util.alert('종사업장 식별번호는 4자리 숫자만 입력하세요.')
      return
    }
  }

  if (util.isEmpty(custCompany.compName)) {
    util.alert("고객명을 입력하세요.");
    return;
  }
  if (util.isEmpty(custCompany.bizNo)) {
    util.alert("고객 사업자번호를 입력하세요.");
    return;
  }
  if (util.isEmpty(building.bdName)) {
    util.alert("건물명을 입력하세요.");
    return;
  }

  if ((building.taxItemType || '01') === '02' && util.isEmpty(building.taxItemName)) {
    util.alert("세금계산서 품목명을 입력하세요.");
    return;
  }

  if(billType === '04') {
    if(util.isEmpty(custCompany.cmsBank)) {
      util.alert('출금은행을 선택하세요.');
      return;
    }
    if(util.isEmpty(custCompany.cmsAccnt)) {
      util.alert('출금계좌번호를 입력하세요.');
      return;
    }
    if(custCompany.cmsStat === '01' && util.isEmpty(data.item.cmsFile) && util.isEmpty(custCompany.cmsFileSeq)) {
      util.alert('이용동의 자료를 첨부하세요.');
      return;
    }
  }

  const params = {
    bdSeq,
    cntrSeq,
    compCntrNo,
    cntrType,
    cntrStat,
    checkMemSeq,
    checkMemName,
    salesMemSeq,
    salesMemName,
    taxMemName,
    taxMemTel,
    taxMemEmail,
    taxMemSyncFlag,
    cntrSdate,
    cntrEdate,
    billType,
    vatFlag,
    taxFlag,
    supplyPrice,
    vat,
    totalPrice,
    billDate,
    dueMonth,
    dueDate,
    remark,
    taxRemark,
    subMember,
    building,
    custCompany,
  }


  if (util.isEmpty(cntrSeq) || cntrSeq == 0) {
    console.log(supplyPrice);
    // if (util.isEmpty(bdSeq) || bdSeq === 0) { 
    //   util.alert('건물을 선택하세요')
    //   return
    // }
    if (util.isEmpty(taxMemName)) {
      util.alert("계약담당자를 입력하세요.")
      return
    }

    if (util.isEmpty(cntrType)) {
      util.alert("건물 관리형태를 선택하세요.")
      return
    }
    if (util.isEmpty(cntrSdate)) {
      util.alert("계약시작일을 선택하세요.")
      return
    }
    if (util.isEmpty(vatFlag)) {
      util.alert("과세유형을 선택하세요.")
      return
    }
    if (util.isEmpty(taxFlag)) {
      util.alert("계산서발행여부를 선택하세요.")
      return
    }
    if (data.item.amountDirectInput) {
      if (util.isEmpty(totalPrice) || totalPrice === 0) {
        util.alert("총액을 입력하세요.")
        return
      }
    } else {
      if (util.isEmpty(supplyPrice) || supplyPrice === 0) {
        util.alert("공급가를 입력하세요.")
        return
      }
    }
    if (util.isEmpty(dueDate)) {
      util.alert("납부기한일을 선택하세요.")
      return
    }
    if (util.isEmpty(checkMemSeq) || checkMemSeq === 0) {
      util.alert("점검자를 선택하세요.")
      return
    }

  }

  util.confirm("저장하시겠습니까?", async function () {
    util.loading(true);

    // CMS 설정일 때 파일 업로드 처리
    if (billType === '04' && data.item.cmsFile && data.item.cmsFile.length > 0) {
      const compFile = {
        fileCate: "CMS_AGREE",
        maxSize: 1024 * 300,
        fileList: data.item.cmsFile,
      }
      console.log(compFile);
      const upRes = await Extra.fileUpload(compFile);
      console.log(upRes);
      if (util.isEmpty(upRes)) {
        util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
        return;
      } else if (upRes.result.code != 1) {
        util.alert(upRes.result.msg);
        return;
      }
      params.custCompany.cmsFileSeq = upRes.fileList[0].fileSeq;
    }

    // util.loading(false)
    console.log(params);

    let res = null
    if (cntrSeq > 0) {
      res = await model.update(params)
    } else {
      res = await model.insert(params)
    }
    console.log("@@ 계약내용 저장 후 response =>")
    console.log(res)

    util.loading(false)

    const result = res.result;
    if (util.checkResult(result)) {
      util.alert("저장 되었습니다.")
      await getItems(true)
      data.detail = false
      data.single = false
      data.visible = false
      data.dialog_company = false
    }
  }, function () { });


}

async function clickSubmit() {
  let item = util.clone(data.item)
  console.log("@@clickSubmit: 계약 등록")
  console.log(item)

  const cntrSeq = item.cntrSeq
  const compCntrNo = item.compCntrNo;
  const bdSeq = item.building.bdSeq
  const cntrType = item.cntrType
  const cntrStat = item.cntrStat
  const kepcoNo = item.building.kepcoNo
  const kescoNo = item.building.kescoNo
  // const bdManager = item.bdManager
  // const bdManagerTel = item.bdManagerTel
  const checkMemSeq = item.checkMember.memSeq
  const checkMemName = item.checkMember.memName
  const taxMemName = item.taxMemName
  const taxMemTel = item.taxMemTel
  const taxMemEmail = item.taxMemEmail
  const taxMemSyncFlag = item.taxMemSyncFlag
  const cntrSdate = item.cntrSdate
  const cntrEdate = item.cntrEdate
  const billType = item.billType
  const vatFlag = item.vatFlag
  const supplyPrice = item.supplyPrice
  const vat = item.vat
  const billDate = item.billDate
  const dueMonth = item.dueMonth
  const dueDate = item.dueDate
  const remark = item.remark
  const salesMemSeq = item.salesMemSeq
  const salesMemName = item.salesMemName

  const bdManager = item.building.bdManager;
  const bdManagerTel = item.building.bdManagerTel;
  const bdManagerEmail = item.building.bdManagerEmail;

  const subMember = item.subMember;

  if (bdSeq == undefined || bdSeq === 0) {
    util.alert("계약 대상 건물을 지정하세요.");
    return;
  }

  console.log(item.subMember);

  // return;

  const params = {
    bdSeq,
    cntrSeq,
    cntrType,
    cntrStat,
    checkMemSeq,
    checkMemName,
    salesMemSeq,
    salesMemName,
    taxMemName,
    taxMemTel,
    taxMemEmail,
    taxMemSyncFlag,
    cntrSdate,
    cntrEdate,
    billType,
    vatFlag,
    supplyPrice,
    vat,
    billDate,
    dueMonth,
    dueDate,
    remark,
    subMember,
    building: {
      bdSeq,
      bdManager,
      bdManagerTel,
      bdManagerEmail,
      kepcoNo,
      kescoNo,
    },
  }

  if (util.isEmpty(cntrSeq) || cntrSeq == 0) {
    console.log(supplyPrice);
    if (util.isEmpty(bdSeq) || bdSeq === 0) {
      util.alert('건물을 선택하세요')
      return
    }
    if (util.isEmpty(cntrType)) {
      util.alert("계약형태를 선택하세요.")
      return
    }
    if (util.isEmpty(vatFlag)) {
      util.alert("과세유형을 선택하세요.")
      return
    }
    if (util.isEmpty(cntrSdate)) {
      util.alert("계약시작일을 선택하세요.")
      return
    }
    if (util.isEmpty(supplyPrice) || supplyPrice === 0) {
      util.alert("공급가를 입력하세요.")
      return
    }
    if (util.isEmpty(taxMemName)) {
      util.alert("계약담당자를 입력하세요.")
      return
    }

    if (util.isEmpty(checkMemSeq) || checkMemSeq === 0) {
      util.alert("점검자를 선택하세요.")
      return
    }

  }

  util.loading(true)

  util.loading(false)
  console.log(params);

  let res = null
  if (cntrSeq > 0) {
    res = await model.update(params)
  } else {
    res = await model.insert(params)
  }
  console.log("@@ 계약내용 저장 후 response =>")
  console.log(res)

  // util.loading(false)

  const result = res.result
  if (util.checkResult(result)) {
    util.alert("저장 되었습니다.")
    await getItems(true)
    data.single = false
    data.visible = false
    data.dialog_company = false
  }


}

const delRefChange = val => {
  delRef.value = val
  // console.log(delRef.value);
}

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)
  external.filename = response.filename
  external.originalfilename = response.originalfilename
}

function getCompany(compSeq: number) {
  let items = data.customerList.filter(item => item.compSeq == compSeq)

  if (items.length == 0) {
    return {
      compSeq: 0,
      compName: '',
      bizNo: '',
    }
  }

  return items[0]
}

function getDepartment(id) {
  let items = data.departments.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getBuilding(id) {
  let items = data.buildingList.filter(item => item.bdSeq == id)
  console.log(`@@getBuildingList::`)
  console.log(items)
  if (items.length == 0) {
    return {
      bdSeq: 0,
      bdName: '',
      bdBizNo: '',
    }
  }
  console.log(items[0])

  return items[0]
}

function getUser(id) {
  // let items = data.users.filter(item => item.id == id)
  let items = data.memberList.filter(item => item.memSeq == id)

  if (items.length == 0) {
    return {
      name: '',
      tel: '',
      email: '',
      company: 0,
      department: 0,
    }
  }

  return items[0]
}

function getLevel(id) {
  if (id > 5) {
    return ''
  }

  return User.levels[id]
}

function clickFacility(item) {
  console.log(item);
  // router.push(`/management/facility/${item.building.bdSeq}`)
  window.open(`/report/facility/${item.building.bdSeq}`);
  //data.visibleFacility = true
}

/**
 * 건물 목록
 * @param item compSeq
 */
async function changeCompany(item) {
  console.log("@@changeCompany -> building.find")
  let res = await Building.find({
    custCompSeq: item,
    cntrStat: '02',
    page: {
      pageSize: -1
    }
    // orderby: 'b_name',
  })
  const result = res.result
  if (util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
    return
  } else if (result.code != 1) {
    util.alert(result.msg)
    return
  }
  data.buildingList = res.buildingList
  console.log(res.buildingList)
  // data.buildingList = [{ bdSeq: 0, bdName: ' ' }, ...res.items]
  data.building = { bdBizNo: '' }
}

function changeBuilding(id) {
  let building = getBuilding(id)
  if (building.bdBizNo == '') {
    let company = getCompany(building.custCompSeq)

    building.bdBizNo = company.bizNo
  }

  data.building = building
}

async function clickDataSubmit() {
  util.loading(true)
  let filename = external.files[0].response.filename
  await Extra.customer(filename)
  clickCancel()
  util.alert('저장되었습니다')
  util.loading(false)
}

const bill = reactive({
  visible: false,
  month: 1,
  durationmonth: [],
  months: [
    { id: 1, name: '1개월' },
    { id: 2, name: '2개월' },
    { id: 3, name: '3개월' },
    { id: 4, name: '4개월' },
    { id: 5, name: '5개월' },
    { id: 6, name: '6개월' },
    { id: 7, name: '7개월' },
    { id: 8, name: '8개월' },
    { id: 9, name: '9개월' },
    { id: 10, name: '10개월' },
    { id: 11, name: '11개월' },
    { id: 12, name: '12개월' },
  ],
  durationmonths: [
    { id: 1, name: '1월' },
    { id: 2, name: '2월' },
    { id: 3, name: '3월' },
    { id: 4, name: '4월' },
    { id: 5, name: '5월' },
    { id: 6, name: '6월' },
    { id: 7, name: '7월' },
    { id: 8, name: '8월' },
    { id: 9, name: '9월' },
    { id: 10, name: '10월' },
    { id: 11, name: '11월' },
    { id: 12, name: '12월' },
  ],
  base: 0,
  year: new Date().getFullYear(),
  billTypes: [
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  billType: '',
  durationtypes: [
    { id: 1, name: '기간별' },
    { id: 2, name: '지정월' },
  ],
  durationtype: 1,
  oldItems: [],
  items: [],
})

function clickDownloadExcelExample() {
  let url = '/api/download/customerexample'
  let filename = `건물 및 계약.xlsx`
  util.download(store, url, filename)
}

function getCompanyInfo(item) {
  if (item.id == 0) {
    return ''
  }

  return `${item.name} (${item.companyno})`
}

/**
 * 점검자 변경
 */
async function clickInspectorSave() {
  util.loading(true);

  let item = util.clone(data.item)
  // console.log(item);
  const params = {
    cntrSeq: item.cntrSeq,
    bdSeq: item.building.bdSeq,
    manType: "SENIOR",
    memSeq: item.checkMember.memSeq,
    memName: item.checkMember.memName,
    // salesMemSeq: item.salesMemSeq,
    // salesMemName: item.salesMemName,
  }

  // console.log(params)

  // await model.update(params)
  await Building.updateBdMem(params);

  await getItems(true)

  // data.visibleInspector = false
  // data.inspect = util.clone(user)
  util.loading(false)
}
const vatFlagClicked = () => {
  console.log("@@vatFlagClicked::" + data.item.vatFlag);
  data.item.oldVatFlag = data.item.vatFlag
}

const amountDirectInputChanged = () => {
  if (!data.item.amountDirectInput) {
    vatFlagChanged()
  }
}

/**
 * 과세여부에 따라 공급가, 부가세 값 변경 -> 과세/비과세/소매매출
 * 비과세(02): 총액 = 공급가, 부가세 0
 * 과세(01): 부가세=공급가/10, 총액=공급가+부가세
 * 소매매출(03): 공급가를 총액으로 놓고 공급가/부가세 재계산
 */
const vatFlagChanged = () => {
  // const vatFlag = data.item.vatFlag
  console.log("@@vatFlagChanged::" + data.item.vatFlag)
  if (data.item.amountDirectInput) {
    return
  }

  //이전 선택 값이 소매매출이었으면서 과세/비과세 선택시 총액을 공급가로 옮겨놓고 시작
  if (data.item.oldVatFlag === "03" && data.item.vatFlag != "03") {
    data.item.supplyPrice = data.item.totalPrice
  }

  switch (data.item.vatFlag) {
    case "01":  //과세
      data.item.vat = parseInt(data.item.supplyPrice / 10)
      data.item.totalPrice = data.item.supplyPrice + data.item.vat
      break;
    case "02":  //비과세
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = 0
      break;
    case "03":  //소매매출
      //총액 기준으로 공급가+부가세 계산
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = parseInt(data.item.totalPrice / 11)
      data.item.supplyPrice = data.item.totalPrice - data.item.vat
      break;
  }
}

/**
 * 공급가 변경시 부가세와 총액 변경
 */
const changeSupplyPrice = () => {
  const isChecked = data.item.vatFlagCheck
  const supplyPrice = data.item.supplyPrice
  if (data.item.amountDirectInput) {
    return
  }

  console.log("@@changeSupplyPrice::" + isChecked)
  if (isChecked) {
    data.item.vat = 0
    data.item.vatPrice = supplyPrice
  } else {
    data.item.vat = parseInt(supplyPrice / 10);
    data.item.totalPrice = supplyPrice + data.item.vat
  }
}



/**
 * 건물정보 수정화면. 데이터 매핑 처리
 * @param item 
 * @param index 
 */
function clickUpdateBuilding(item, index) {
  console.log("@@@clickUpdateBuilding")
  console.log(item)
  if (item.custSyncFlag == '01') {
    building.check = true
  } else {
    building.check = false
  }

  if (item.rcvSyncFlag == '01') {
    building.checkpost = true
  } else {
    building.checkpost = false
  }

  building.bdSeq = item.bdSeq
  building.bdZipcode = item.bdZipcode
  building.bdAddr = item.bdAddr
  building.bdAddrDtl = item.bdAddrDtl
  // building.bdBizType = item.bizType
  // building.businessitem = item.businessitem

  building.bdManager = item.bdManager
  // building.checkount = item.checkount
  building.custCompSeq = item.custCompSeq
  building.bdBizNo = item.bdBizNo
  // building.contractvolumn = item.contractvolumn
  // building.district = item.district
  building.bdName = item.bdName
  building.bdCeoName = item.bdCeoName
  // building.periodic = item.periodic
  building.rcvZipcode = item.rcvZipcode
  building.rcvAddr = item.rcvAddr
  building.rcvAddrDtl = item.rcvAddrDtl
  building.rcvName = item.rcvName
  // building.posttel = item.posttel
  // building.score = item.score
  // building.totalweight = item.totalweight
  // building.usage = item.usage
  // building.volttype = item.volttype
  // building.weight = item.weight

  building.visible = true
}

const bulidingRef = ref<InstanceType<typeof ElTable>>()
const buildingSelection = ref([])

const changeListBuilding = val => {
  buildingSelection.value = val
}

//건물 사업자정보가 고객정보와 동일 여부
function clickCheck() {
  console.log(data.item.custCompany)
  if (building.check == false) {
    building.bdBizNo = data.item.custCompany.bizNo
    building.bdCeoName = data.item.custCompany.ceoName
  } else {
    building.bdBizNo = ''
    building.bdCeoName = ''
  }
}

//우편물 수령지 정보가 건물정보와 동일 여부
function clickCheckPost() {
  console.log(building.bdAddr + ", " + building.checkpost)
  if (!building.checkpost) {
    building.rcvZipcode = building.bdZipcode
    building.rcvAddr = building.bdAddr
    building.rcvAddrDtl = building.bdAddrDtl
  } else {
    building.rcvZipcode = ''
    building.rcvAddr = ''
    building.rcvAddrDtl = ''
    // building.rcvName = ''
    // building.rcvTel = ''
  }
}

/**
 * 계약담당자가 건물관리자와 동일 여부
 * 계약담당자 이름, 전화번호, 이메일을 건물관리자와 동기화
 */
function clickTaxMemSync() {
  if (data.item.taxMemSync) {
    data.item.taxMemSyncFlag = "01";
    data.item.taxMemName = data.item.building.bdManager;
    data.item.taxMemTel = data.item.building.bdManagerTel;
    data.item.taxMemEmail = data.item.building.bdManagerEmail;
  } else {
    data.item.taxMemSyncFlag = "02";
  }
  console.log(data.item.taxMemSync + ", " + data.item.taxMemSyncFlag);
}

/**
 * 건물의 사업자번호와 대표자명을 고객 데이터와 동기화여부
 */
function clickCustBdSyc() {
  if (data.item.custBdSync) {
    data.item.building.custSyncFlag = "01";
    data.item.building.bdBizNo = data.item.custCompany.bizNo;
    data.item.building.bdCeoName = data.item.custCompany.ceoName;
    data.item.building.bdBizType = data.item.custCompany.bizType;
    data.item.building.bdBizItem = data.item.custCompany.bizItem;
    data.item.building.bdBizAddr = data.item.custCompany.compAddr;
    data.item.building.bdBizAddrDtl = data.item.custCompany.compAddrDtl;
  } else {
    data.item.building.custSyncFlag = "02";
  }
}

function clickRcvSyc() {
  if (data.item.rcvSync) {
    data.item.building.rcvSyncFlag = "01";
    data.item.building.rcvZipcode = data.item.building.bdZipcode;
    data.item.building.rcvAddr = data.item.building.bdAddr;
    data.item.building.rcvAddrDtl = data.item.building.bdAddrDtl;
  } else {
    data.item.building.rcvSyncFlag = "02";
  }
}


/**
 * 건물 등록 화면용 데이터 맵핑
 */
async function clickInsertBuilding() {
  building.check = false
  building.checkpost = false
  building.bdSeq = 0
  building.bdName = ''
  building.bdBizNo = ''
  building.bdManager = ''
  building.bdAddr = ''
  building.bdAddrDtl = ''
  building.rcvZipcode = ''
  building.rcvAddr = ''
  building.rcvAddrDtl = ''
  building.rcvName = ''
  building.rcvTel = ''
  building.visible = true
}


function clickCancelBuilding() {
  building.visible = false
}

/**
 * 건물 등록 처리
 */
async function clickSubmitBuilding() {
  let item = util.clone(building)
  console.log(item)

  if (item.bdName == '') {
    util.alert('건물명을 입력하세요')
    return
  }
  item.bdBizNo = item.bdBizNo.replaceAll("-", "");
  // if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
  //   alert('사업자번호 양식이 맞지 않습니다')
  //   return    
  // }
  if (/^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
    alert('사업자번호 형식이 맞지 않습니다')
    return
  }

  // item.status = 1
  item.custCompSeq = data.item.custCompany.compSeq

  if (item.check == true) {
    // item.check = 1
    item.custSyncFlag = "01"
  } else {
    // item.check = 0
    item.custSyncFlag = "02"
  }

  if (item.checkpost == true) {
    // item.checkpost = 1
    item.rcvSyncFlag = "01"
  } else {
    // item.checkpost = 0
    item.rcvSyncFlag = "02"
  }

  util.loading(true)

  if (item.bdSeq > 0) {
    await Building.update(item)
  } else {
    await Building.insert(item)
  }

  util.alert('저장되었습니다')

  util.loading(false)
  // await readBuilding()
  await selectCustomer();

  building.visible = false
}

</script>
<style>
table.center td,
table.center th {
  text-align: center;
}

/* .upload-container {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-wrap: wrap;
} */

/* 파일 목록(ul.el-upload-list)이 아래로 내려가도 레이아웃이 깨지지 않도록 */
/* .upload-container .el-upload {
  flex: none;
}
.upload-container .el-upload-list {
  width: 100%;
  min-width: 300px;
  margin-top: 8px;
} */
</style>
