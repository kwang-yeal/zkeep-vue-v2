<template>
  <Title title="매출 관리" />
  <div>
  <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>
      <el-input v-model="data.search.custCompName" placeholder="고객명" style="margin-left: 5px; width: 150px" @keyup.enter="handleEnterKey" />
      <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="handleEnterKey" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">업체관리코드</div>
      </template>
      <el-input v-model="data.search.contract.compCntrNo" placeholder="업체관리코드" style="margin-left: 5px; width: 200px" @keyup.enter="handleEnterKey" />
    </el-descriptions-item>
    <!-- <el-descriptions-item>
      <template #label>
        <div style="text-align: center">계약형태</div>
      </template>
      <el-select v-model="data.search.contract.cntrType" placeholder="계약형태" size="small" style="margin-left: 5px; width: 200px">
        <el-option v-for="item in data.cntrTypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </el-descriptions-item> -->
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">청구/수금방법</div>
      </template>
      <el-select v-model="data.search.billType" placeholder="청구방법" size="small" style="margin-left: 5px; width: 100px">
        <el-option v-for="item in data.billingtypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
      <el-select v-model="data.search.payType" placeholder="수금방법" size="small" style="margin-left: 5px; width: 100px">
        <el-option v-for="item in data.payTypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자명</div>
      </template>
      <el-input v-model="data.search.contract.checkMemName" placeholder="점검자명" style="margin-left: 5px; width: 200px" @keyup.enter="handleEnterKey" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">영업자명</div>
      </template>
      <el-input v-model="data.search.contract.salesMemName" placeholder="영업자명" style="margin-left: 5px; width: 200px" @keyup.enter="handleEnterKey" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">청구일</div>
      </template>
      <el-date-picker style="height: 24px; width: 150px" v-model="data.page.sdate1" format="YYYY.MM.DD" value-format="YYYYMMDD" />
      ~  <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.page.edate1" format="YYYY.MM.DD" value-format="YYYYMMDD" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">납부기한</div>
      </template>
      <el-date-picker style="height: 24px; width: 150px" v-model="data.page.sdate2" format="YYYY.MM.DD" value-format="YYYYMMDD" />
      ~ <el-date-picker style="height: 24px; width: 150px" v-model="data.page.edate2" format="YYYY.MM.DD" value-format="YYYYMMDD" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">수금일</div>
      </template>
      <el-date-picker style="height: 24px; width: 150px" v-model="data.page.sdate3" format="YYYY.MM.DD" value-format="YYYYMMDD" />
      ~ <el-date-picker style="height: 24px; width: 150px" v-model="data.page.edate3" format="YYYY.MM.DD" value-format="YYYYMMDD" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">상태</div>
      </template>
      <div style="display: flex; justify-content: space-between">
        <el-radio-group v-model="data.search.billStat">
          <el-radio value="">전체</el-radio>
          <el-radio value="10">수금</el-radio>
          <el-radio value="01">미수</el-radio>
          <el-radio value="02">부분수금</el-radio>
        </el-radio-group>
        <!-- <div style="flex: 1; display: flex; align-items: center; justify-content: right">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
        </div> -->
      </div>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">정렬순서</div>
      </template>
      <div style="display: flex; justify-content: space-between">
      <el-select v-model="data.page.orderBy" placeholder="매출번호" size="small" style="margin-left: 5px; width: 200px">
        <el-option v-for="item in data.orderTypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
      <div style="flex: 1; display: flex; align-items: center;">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
      </div>
      </div>
    </el-descriptions-item>
  </el-descriptions>
</div>

  <!-- <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px"> -->
    <div style="flex: 1; text-align: right; gap: 5">
      <el-button v-if="canWrite" size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 5px">매출삭제</el-button>
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 5px">삭제</el-button> -->
      <el-button size="small" type="primary" @click="clickExcel('myster')" style="margin-right: 5px">엑셀다운</el-button>
      <el-button size="small" type="primary" @click="clickExcel('ecount')" style="margin-right: 5px">이카운트</el-button>
      <el-button   v-if="canWrite" size="small" type="primary" @click="popTax" style="margin-right: 5px">세금계산서</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="showOverpay" style="margin-right: 20px">과수금내역</el-button>
      
    </div>
  <!-- </div> -->

  <div style="width: 80%;margin-top: 10px; margin-bottom: 20px; display: flex; justify-content: space-evenly">
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">미수합계</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.currentuser }}</p> -->
      <p style="float: right; font-weight: 700; font-size: 25px">{{ util.money(data.summary.unpayMny) }}원</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">부분수금합계</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.user }}</p> -->
      <p style="float: right; font-weight: 700; font-size: 25px">{{ util.money(data.summary.partPayMny) }}원</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">수금합계</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ util.money(data.status.money) }}</p> -->
      <p style="float: right; font-weight: 700; font-size: 25px">{{ util.money(data.summary.payMny) }}원</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">총액</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.score }}</p> -->
      <p style="float: right; font-weight: 700; font-size: 25px">{{ util.money(data.summary.totalMny) }}원</p>
    </div>
  </div>

  <!-- 메인 리스트 테이블 영역 -->
  <div class="wrapper">
    <div class="table-wrapper">
  <h3>검색결과 {{data.total}}건</h3>
  <el-table :data="data.items" border :height="height(300)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <el-table-column type="selection" width="40" align="center" :selectable="selectable" />
    <el-table-column prop="billSeq" align="right" label="매출번호" min-width="60" />
    <el-table-column prop="contract.compCntrNo" align="right" label="업체관리코드" min-width="60" />
    <el-table-column label="청구대상 월" align="center" min-width="100">
      <template #default="scope"> 
        {{ util.viewDate(scope.row.billSmonth) }} ~ {{ util.viewDate(scope.row.billEmonth) }}
      </template>
    </el-table-column>
    <el-table-column label="기간" align="center" width="60">
      <template #default="scope"> {{ scope.row.period }}개월분 </template>
    </el-table-column>
    <el-table-column prop="summary" label="적요" align="left"  min-width="100"/>      
    <el-table-column label="고객명" align="left" min-width="80">
      <template #default="scope">
        {{ scope.row.custCompName }}
      </template>
    </el-table-column>
    <el-table-column label="건물명/청구명" align="left" min-width="100">
      <template #default="scope">
        {{ scope.row.bdName }}
      </template>
    </el-table-column>
    <el-table-column label="공급가" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.supplyPrice) }} 원 </template>
    </el-table-column>
    <el-table-column label="부가세" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.vat) }} 원 </template>
    </el-table-column>
    <el-table-column label="합계" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.supplyPrice + scope.row.vat) }} 원 </template>
    </el-table-column>
    <el-table-column label="미수금" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.vat + scope.row.supplyPrice - scope.row.curPayMny) }} 원</template>
    </el-table-column>
    <el-table-column label="상태" prop="billStatName" align="center" width="70" />
    <el-table-column label="수금액" align="right" width="100">
      <template #default="scope">
        <el-input v-if="scope.row.billStat != '10'" v-model="scope.row.remainMny" style="text-align: right;"></el-input>
        <span v-else>{{ util.money(scope.row.billPay.payMny) }} 원</span>
      </template>
    </el-table-column>
    <el-table-column label="수금일" prop="billPay.payDate" align="center" width="100">
      <template #default="scope">
        <el-date-picker  v-if="scope.row.billStat != '10'" style="margin: 0px 10px 0px 0px; height: 24px; width: 150px" v-model="scope.row.payDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        <span v-else>{{ util.viewDate(scope.row.billPay?.payDate) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="수금방법" align="center" width="80">
      <template #default="scope">
        <el-select v-if="scope.row.billStat != '10'" v-model="scope.row.billType" size="small">
          <el-option v-for="item in data.payTypeArr" :value="item.id" :key="item.id" :label="item.name" />
        </el-select>
        <span v-else>{{ scope.row.billPay?.payTypeName }}</span>
      </template>
    </el-table-column>
    <el-table-column label="수금처리" align="center" width="80" class="button">
      <template #default="scope">
        <el-tooltip v-if="canWrite && scope.row.billStat != '10'" placement="top" :content="scope.row.contract.compCntrNo">
          <el-button size="small" type="primary" @click="clickPay(scope.row, $event)">수금처리</el-button>
        </el-tooltip>
        <span v-if="scope.row.billStat == '10'">{{ scope.row.contract.compCntrNo }}</span>
        
      </template>
    </el-table-column>
    <el-table-column prop="billTargetName" label="청구단위" align="center" width="80" />
    <el-table-column prop="billTypeName" label="청구방법" align="center" width="80" />
    <el-table-column prop="billDate" label="청구일" align="center" width="80" :formatter="util.tableDate" />
    <el-table-column prop="dueDate" label="납부기한" align="center" width="80" :formatter="util.tableDate" />
    <el-table-column prop="taxIssueFlag" label="계산서" align="center" width="90">
      <template #default="scope">
        <div>{{ scope.row.taxIssueFlag }}</div>
        <el-button v-if="scope.row.taxIssueFlag === '발행' && scope.row.taxIssue?.taxSeq" size="small" type="primary" @click="clickShowTaxInvoice(scope.row.taxIssue.taxSeq)">계산서보기</el-button>
      </template>
    </el-table-column>
    <el-table-column prop="contract.checkMemName" label="점검자" align="center" min-width="60" />
    <el-table-column prop="contract.salesMemName" label="영업자" align="center" min-width="60" />
    <!-- <el-table-column prop="taxMemName" label="담당자" align="left" width="80" />
    <el-table-column prop="taxMemTel" label="연락처" align="left" />
    <el-table-column prop="taxMemEmail" label="이메일" align="left" /> -->
  </el-table>
  </div>
  </div>

  <!-- 과수금 내역 시작 -->
  <el-dialog v-model="data.overpayVisible" width="900px">
    <div style="display: flex; justify-content: space-between; gap: 5px">
      <Title title="과수금 내역" />

    </div>
    
    <el-table :data="data.overpayList" border height="200" >
      <el-table-column prop="srcBillSeq" label="발생매출번호" align="center" width="80" />
      <el-table-column prop="custCompany.compName" label="고객명" align="center" width="120"/>
      <el-table-column prop="building.bdName" label="건물/청구명" align="center"/>
      <el-table-column prop="billTargetName" label="청구단위" align="center" width="80" />
      <el-table-column prop="targetSeq" label="고객번호/지킴이코드" align="center"/>
      <el-table-column prop="payTypeName" label="수금방법" align="center" width="80" />
      <el-table-column label="금액" align="right">
        <template #default="scope">
          {{util.money(scope.row.mny)}}
        </template>
      </el-table-column>
      <el-table-column prop="boStatName" label="상태" align="center" />
      <el-table-column prop="payBillSeq" label="처리매출번호" align="center" />
      <el-table-column label="과수발생일" align="center">
        <template #default="scope">
          {{ util.viewDate(scope.row.overpayDate) }}
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.overpayVisible = false">닫기</el-button>      
    </template>
  </el-dialog>
  <!-- 과수금 내역 끝 -->

  <!-- 수금 상세 -->
  <el-dialog v-model="deposit.visible" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px">
      <Title title="매출 정보" />

      <div style="flex: 1; text-align: right; gap: 5; margin-top: 15px">
        <el-button v-if="canWrite" size="small" type="primary" @click="clickSave">저장</el-button>
      </div>
    </div>
    
    <y-table>
      <y-tr>
        <y-th style="width: 90px">고객명</y-th>
        <y-td>
          {{deposit.item.custCompName}}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">건물명</y-th>
        <y-td>
          {{deposit.item.bdName}}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">금액</y-th>
        <y-td>          
          {{util.money(deposit.item.supplyPrice)}} 원
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">부가세</y-th>
        <y-td>
          {{util.money(deposit.item.vat)}} 원
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">미수금액</y-th>
        <y-td>          
          {{ util.money(deposit.item.supplyPrice + deposit.item.vat - deposit.item.curPayMny) }} 원
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">적요</y-th>
        <y-td>
          <el-input v-model="deposit.item.summary" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 90px">비고</y-th>
        <y-td>
          <el-input v-model="deposit.item.remark" />
        </y-td>
      </y-tr>
    </y-table>

    <div style="display: flex; justify-content: space-between; gap: 5px">
      <Title title="수금 내역" />

      <div style="flex: 1; text-align: right; gap: 5; margin-top: 15px">
        <el-button v-if="canWrite" size="small" type="danger" @click="clickDeleteDepositMulti" style="margin-right: -5px">수금 삭제</el-button>
        <el-button v-if="canWrite" size="small" type="success" @click="clickInsertDeposit">수금 추가</el-button>
        <!-- <el-button v-if="canWrite && !deposit.taxIssue?.taxSeq && (data.session.memId === 'myster' || data.session.memId === 'myster1' || data.session.memId === 'kin')" size="small" type="primary" @click="popTaxSingle" style="margin-right: 5px">세금계산서발행</el-button> -->
        <el-button v-if="canWrite && !deposit.taxIssue?.taxSeq" size="small" type="primary" @click="popTaxSingle" style="margin-right: 5px">세금계산서발행</el-button>
        <el-button v-if="deposit.taxIssue?.taxSeq" size="small" type="primary" @click="clickShowTaxInvoice(deposit.taxIssue.taxSeq)" style="margin-right: 5px">계산서보기</el-button>
      </div>
    </div>

    <el-table :data="deposit.items" border height="200" ref="depositRef" @selection-change="changeListDeposit">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="payTypeName" label="구분" align="center" width="80" />
      <el-table-column prop="payMny" label="금액" align="right" width="120">
        <template #default="scope">
          {{util.money(scope.row.payMny)}}
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="비고" align="left" />
      <el-table-column label="수금일" align="center" width="130">
        <template #default="scope">
          {{ util.viewDate(scope.row.payDate) }}
        </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="deposit.visible = false">닫기</el-button>      
    </template>
  </el-dialog>
  <!-- 수금 상세 끝 -->

  <!-- 수금 추가 팝업 -->
  <el-dialog v-model="deposit.visibleInsert" width="800px">
    <Title title="수금 등록" />
    
    <y-table>
      <y-tr>
        <y-th style="width: 150px">구분</y-th>
        <y-td>
          <el-radio-group v-model="deposit.temp.payType">
            <el-radio-button size="small" value="01">지로</el-radio-button>
            <el-radio-button size="small" value="02">이체</el-radio-button>
            <el-radio-button size="small" value="03">카드</el-radio-button>
            <el-radio-button size="small" value="04">CMS</el-radio-button>
            <el-radio-button size="small" value="05">현금</el-radio-button>
            <el-radio-button size="small" value="06">대손</el-radio-button>
            <el-radio-button size="small" value="07">기타</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>금액</y-th>
        <y-td>
          <el-input v-model="deposit.temp.payMny" style="width:100px;" /> 원
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>수금일</y-th>
        <y-td>
          <el-date-picker style="margin: 0px 10px 0px 0px; height: 24px; width: 150px" v-model="deposit.temp.payDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비고</y-th>
        <y-td>
          <el-input v-model="deposit.temp.remark" />
        </y-td>
      </y-tr>
    </y-table>
    
    

    <template #footer>
      <el-button size="small" @click="clickCancelDeposit">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmitDeposit">등록</el-button>
    </template>
  </el-dialog>

  <!-- 세금계산서 멀티 발행 팝업 -->
  <el-dialog v-model="taxIssue.visible" style="width: 98%;min-width: 1500px;">
    <Title title="공급자 정보" />
    <y-table style="width: 750px">
      <y-tr>
        <y-th>상호</y-th>
        <y-td>
          <el-input v-model="data.company.compName" />
        </y-td>
        <y-th style="width: 150px">사업자번호</y-th>
        <y-td>
          <el-input v-model="data.company.bizNo" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>대표자 성명</y-th>
        <y-td>
          <el-input v-model="data.company.ceoName" />
        </y-td>
        <y-th>주소</y-th>
        <y-td>
          <el-input v-model="data.company.compAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>종목</y-th>
        <y-td>
          <el-input v-model="data.company.bizItem" />
        </y-td>
        <y-th>업태</y-th>
        <y-td>
          <el-input v-model="data.company.bizType" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>담당자 성명</y-th>
        <y-td>
          <el-input v-model="data.company.taxMemName" />
        </y-td>
        <y-th>메일주소</y-th>
        <y-td>
          <el-input v-model="data.company.taxMemEmail" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          <el-input v-model="data.company.taxMemTel" />
        </y-td>
        <y-th>휴대폰번호</y-th>
        <y-td>
          <el-input v-model="data.company.taxMemHp" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>발행 안내 문자 전송</y-th>
        <y-td colspan="3">
          <el-switch v-model="taxIssue.item.invoicerSMSSendYN" />
        </y-td>
      </y-tr> -->
    </y-table>
    <Title title="세금계산서 발행" />
    <y-table style="width: 100%; margin-bottom: 10px">
      <y-tr>
        <y-th style="width: 100px">발행형태</y-th>
        <y-td>
          <div style="display: flex; align-items: center;">
            <el-select v-model="taxIssue.issueType" size="small" style="width: 150px">
              <el-option v-for="item in taxIssue.issueTypes" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
            <span v-if="store.getters['getCompany']?.popbillFlag != '01'" style="margin-right: 10px; font-size: 12px;">
              &nbsp;&nbsp; 정발행을 하시려면 <span style="color: red;">사업자 관리 > 기본정보 관리</span>에서 팝빌 연동을 해주세요.
            </span>
            
          </div>
        </y-td>
        <y-th style="width: 100px">작성일변경</y-th>
        <y-td><el-button size="small" style="margin-left: 6px;" :type="taxIssue.writeDateToToday ? 'primary' : 'default'" @click="setTaxIssueWriteDateToday">오늘날짜</el-button>
            <el-button size="small" style="margin-left: 4px;" :type="!taxIssue.writeDateToToday ? 'primary' : 'default'" @click="restoreTaxIssueWriteDates">청구일자</el-button>
            </y-td>
      </y-tr>
    </y-table>
    <!-- <el-table :data="taxIssue.items" border width="100%" :expand-row-keys="expandedRowKeys" :row-key="row => row.billSeq"> -->
    <el-table class="tax-issue-table" ref="taxIssueTableRef" :data="taxIssue.items" border width="100%" :expand-row-keys="expandedRowKeys" :row-key="row => row.billSeq" @selection-change="changeTaxIssueSelection" @expand-change="changeTaxIssueExpand">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column type="expand" width="40" align="center">
        <template #default="scope">
          <div style="padding: 6px 10px;">
            <div class="tax-issue-dtl-wrap">
              <div class="tax-issue-dtl-inner">
                <y-table class="tax-issue-dtl-table">
                  <y-tr>
                    <y-th style="width: 120px">품목명</y-th>
                    <y-th style="width: 50px">수량</y-th>
                    <y-th style="width: 90px">단가</y-th>
                    <y-th style="width: 90px">공급가</y-th>
                    <y-th style="width: 90px">부가세</y-th>
                    <y-th style="width: 160px">품목비고</y-th>
                  </y-tr>
                  <y-tr v-for="(dtl, index) in (scope.row.taxIssueDtlList || [])" :key="index">
                    <y-td><el-input v-model="dtl.itemName" /></y-td>
                    <y-td><el-input v-model="dtl.qty" /></y-td>
                    <y-td><el-input v-model="dtl.unitCost" /></y-td>
                    <y-td><el-input v-model="dtl.supplyCost" /></y-td>
                    <y-td><el-input v-model="dtl.tax" /></y-td>
                    <y-td><el-input v-model="dtl.remark" /></y-td>
                  </y-tr>
                </y-table>
              </div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="billSeq" label="매출번호" align="right" width="70" />
      <!-- <el-table-column label="문서번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custMgtKey" />
        </template>
      </el-table-column> -->
      <el-table-column label="영수/청구" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.purposeType" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.purposeTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="작성일자" align="center" width="120">
        <template #default="scope">
          <el-date-picker style="height: 24px; width: 100%" v-model="scope.row.writeDate" format="YYYY.MM.DD" value-format="YYYYMMDD" @change="() => syncTaxIssueRowDates(scope.row)" />
        </template>
      </el-table-column>
      <el-table-column label="사업자번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custBizNo" />
        </template>
      </el-table-column>
      <el-table-column label="종사업장 식별번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custTaxRegId" maxlength="4" @input="val => (scope.row.custTaxRegId = normalizeTaxRegId(val))" />
        </template>
      </el-table-column>
      <el-table-column label="상호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custCompName" />
        </template>
      </el-table-column>
      <el-table-column label="대표자" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.custCeoName" />
        </template>
      </el-table-column>
      <el-table-column label="주소" align="center" width="200">
        <template #default="scope">
          <el-input v-model="scope.row.custAddr" />
        </template>
      </el-table-column>
      <el-table-column label="업태" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.custBizType" />
        </template>
      </el-table-column>
      <el-table-column label="종목" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.custBizItem" />
        </template>
      </el-table-column>
      <el-table-column label="담당자명" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.custContactName" />
        </template>
      </el-table-column>
      <el-table-column label="메일주소" align="center" width="180">
        <template #default="scope">
          <el-input v-model="scope.row.custContactEmail" />
        </template>
      </el-table-column>
      <el-table-column label="과세형태" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.taxType" size="small">
            <el-option v-for="item in taxIssue.taxTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="품목명" align="left" width="160">
        <template #default="scope">
          <div style="display: flex; align-items: center; gap: 6px;" :style="{ justifyContent: canShowTaxIssueItemName(scope.row) ? 'flex-start' : 'center' }">
            <span v-if="canShowTaxIssueItemName(scope.row)" style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              {{ scope.row.taxItemName || scope.row.summary }}
            </span>
            <el-button size="small" type="primary" @click="() => toggleTaxIssueRowExpand(scope.row)">
              <el-icon :class="['tax-issue-item-expand', isTaxIssueRowExpanded(scope.row) ? 'is-expanded' : '']" style="font-size: 16px;">
                <ArrowDown />
              </el-icon>
            </el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="공급가액 합계" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.supplyCostTotal" />
        </template>
      </el-table-column>
      <el-table-column label="세액 합계" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.taxTotal" />
        </template>
      </el-table-column>
      <el-table-column label="합계금액" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.totalAmount" />
        </template>
      </el-table-column>
      <el-table-column label="계산서 비고" align="center" width="200">
        <template #default="scope">
          <el-input v-model="scope.row.remark1" />
        </template>
      </el-table-column>
      <el-table-column label="공급받는자 구분" align="center" width="120">
        <template #default="scope">
          <el-select v-model="scope.row.custType" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.invoiceeTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      
      <!-- <el-table-column label="과금방향" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.chargeDirection" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.chargeDirections" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column> -->
<!--       
      <el-table-column label="현금" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.cash" />
        </template>
      </el-table-column>
      <el-table-column label="수표" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.chkBill" />
        </template>
      </el-table-column>
      <el-table-column label="어음" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.note" />
        </template>
      </el-table-column>
      <el-table-column label="외상미수금" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.credit" />
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="책번호 '권'" align="center" width="100">
        <template #default="scope">
          <el-input-number v-model="scope.row.kwon" :min="1" />
        </template>
      </el-table-column>
      <el-table-column label="책번호 '호'" align="center" width="100">
        <template #default="scope">
          <el-input-number v-model="scope.row.ho" :min="1" />
        </template>
      </el-table-column> -->
      <!-- <el-table-column label="비고1" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.remark1" />
        </template>
      </el-table-column>
      <el-table-column label="비고2" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.remark2" />
        </template>
      </el-table-column>
      <el-table-column label="비고3" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.remark3" />
        </template>
      </el-table-column> -->
    </el-table>
    


    <template #footer>
      <el-button size="small" @click="taxIssue.visible = false">닫기</el-button>
      <el-button size="small" type="primary" @click="clickIssueTaxInvoice">발행</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="taxIssueSingle.visible" width="1000px" top="5vh">
    <template #header="{ titleId, titleClass }">
      <div class="my-header">
        <h4 :id="titleId" :class="titleClass">세금계산서 발행</h4>
      </div>
    </template>

    <div v-if="taxIssueSingle.items.length > 0" style="padding: 10px;">
      <!-- Top Controls -->
      <div style="display: flex; justify-content: space-between; margin-bottom: 10px; align-items: center;">
        <div style="font-size: 24px; font-weight: bold; color: #333;">전자세금계산서</div>
        <div style="display: flex; gap: 5px;">
            <el-select v-model="taxIssueSingle.issueType" size="small" style="width: 100px" placeholder="발행형태">
              <el-option v-for="item in taxIssueSingle.issueTypes" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
             <el-select v-model="taxIssueSingle.items[0].custType" size="small" style="width: 100px" placeholder="구분">
              <el-option v-for="item in taxIssueSingle.invoiceeTypes" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
            <el-select v-model="taxIssueSingle.items[0].purposeType" size="small" style="width: 100px" placeholder="영수/청구">
              <el-option v-for="item in taxIssueSingle.purposeTypes" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
             <el-select v-model="taxIssueSingle.items[0].taxType" size="small" style="width: 100px" placeholder="과세형태">
                <el-option v-for="item in taxIssueSingle.taxTypes" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
        </div>
      </div>
      
      <!-- Supplier / Recipient Block -->
      <div style="display: flex; border: 1px solid #ccc;">
        <!-- Supplier (Red) -->
        <div style="flex: 1; border-right: 1px solid #ccc; padding: 5px;">
            <div style="text-align: center; background: #ffe6e6; padding: 5px; font-weight: bold; margin-bottom: 5px; color: #ff0000;">공급자</div>
            <y-table style="width: 100%">
                <y-tr>
                    <y-th style="width: 80px;">등록번호</y-th>
                    <y-td colspan="3"><el-input v-model="data.company.bizNo" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>상호</y-th>
                    <y-td><el-input v-model="data.company.compName" /></y-td>
                    <y-th style="width: 60px;">성명</y-th>
                    <y-td><el-input v-model="data.company.ceoName" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>주소</y-th>
                    <y-td colspan="3"><el-input v-model="data.company.compAddr" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>업태</y-th>
                    <y-td><el-input v-model="data.company.bizType" /></y-td>
                    <y-th>종목</y-th>
                    <y-td><el-input v-model="data.company.bizItem" /></y-td>
                </y-tr>
                 <y-tr>
                    <y-th>이메일</y-th>
                    <y-td colspan="3"><el-input v-model="data.company.taxMemEmail" /></y-td>
                </y-tr>
            </y-table>
        </div>
        <!-- Recipient (Blue) -->
        <div style="flex: 1; padding: 5px;">
             <div style="text-align: center; background: #e6f2ff; padding: 5px; font-weight: bold; margin-bottom: 5px; color: #0000ff;">공급받는자</div>
             <y-table style="width: 100%">
                <y-tr>
                    <y-th style="width: 80px;">등록번호</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custBizNo" /></y-td>
                    <y-th style="width: 120px;">종사업장</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custTaxRegId" maxlength="4" @input="val => (taxIssueSingle.items[0].custTaxRegId = normalizeTaxRegId(val))" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>상호</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custCompName" /></y-td>
                    <y-th style="width: 60px;">성명</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custCeoName" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>주소</y-th>
                    <y-td colspan="3"><el-input v-model="taxIssueSingle.items[0].custAddr" /></y-td>
                </y-tr>
                <y-tr>
                    <y-th>업태</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custBizType" /></y-td>
                    <y-th>종목</y-th>
                    <y-td><el-input v-model="taxIssueSingle.items[0].custBizItem" /></y-td>
                </y-tr>
                 <y-tr>
                    <y-th>이메일</y-th>
                    <y-td colspan="3">
                        <div style="display:flex; gap:5px;">
                            <el-input v-model="taxIssueSingle.items[0].custContactEmail" placeholder="이메일1" />
                            <!-- <el-input placeholder="이메일2" /> -->
                        </div>
                    </y-td>
                </y-tr>
            </y-table>
        </div>
      </div>

      <!-- Summary Line -->
      <div style="margin-top: 10px;">
          <y-table style="width: 100%">
             <y-tr>
                <y-th>작성일자</y-th>
                <y-th>공급가액</y-th>
                <y-th>세액</y-th>
                <y-th>비고</y-th>
             </y-tr>
             <y-tr>
                <y-td><el-date-picker style="width: 100%" v-model="taxIssueSingle.items[0].writeDate" format="YYYY.MM.DD" value-format="YYYYMMDD" /></y-td>
                <y-td><el-input v-model="taxIssueSingle.items[0].supplyCostTotal" /></y-td>
                <y-td><el-input v-model="taxIssueSingle.items[0].taxTotal" /></y-td>
                 <y-td><el-input v-model="taxIssueSingle.items[0].remark1" /></y-td>
             </y-tr>
          </y-table>
      </div>

      <!-- Detail Items -->
      <div style="margin-top: 10px;">
          <div style="display: flex; justify-content: flex-end; gap: 6px; margin-bottom: 6px;">
              <el-button size="small" type="primary" @click="clickTaxIssueSingleDtlAdd">+추가</el-button>
              <el-button size="small" type="danger" @click="clickTaxIssueSingleDtlDelete">-삭제</el-button>
          </div>
          <y-table style="width: 100%">
              <y-tr>
                <y-th style="width: 40px; text-align: center;">
                  <el-checkbox
                    :model-value="taxIssueSingleDtlAllChecked"
                    :indeterminate="taxIssueSingleDtlIndeterminate"
                    @change="val => toggleTaxIssueSingleDtlAll(!!val)"
                  />
                </y-th>
                <y-th>일자</y-th>
                <y-th>품목</y-th>
                <y-th>규격</y-th>
                <y-th>수량</y-th>
                <y-th>단가</y-th>
                <y-th>공급가액</y-th>
                <y-th>세액</y-th>
                <y-th>비고</y-th>
              </y-tr>
              <y-tr v-for="(dtl, index) in (taxIssueSingle.items[0].taxIssueDtlList || [])" :key="index">
                <y-td style="text-align: center;">
                  <el-checkbox :model-value="taxIssueSingleDtlSelection.includes(Number(index))" @change="val => toggleTaxIssueSingleDtl(Number(index), !!val)" />
                </y-td>
                <y-td style="width: 140px; text-align: center;">
                  <el-date-picker
                    v-model="dtl.purchaseDt"
                    type="date"
                    placeholder="일자"
                    format="MM-DD"
                    value-format="YYYYMMDD"
                    style="width: 100%"
                  />
                </y-td>
                <y-td><el-input v-model="dtl.itemName" /></y-td>
                <y-td><el-input v-model="dtl.spec" /></y-td>
                <y-td><el-input v-model="dtl.qty" /></y-td>
                <y-td><el-input v-model="dtl.unitCost" /></y-td>
                <y-td><el-input v-model="dtl.supplyCost" /></y-td>
                <y-td><el-input v-model="dtl.tax" /></y-td>
                <y-td><el-input v-model="dtl.remark" /></y-td>
              </y-tr>
          </y-table>
      </div>
      
       <!-- Footer -->
      <div style="margin-top: 10px;">
          <y-table style="width: 100%">
             <y-tr>
                <y-th>합계금액</y-th>
                <y-th>현금</y-th>
                <y-th>수표</y-th>
                <y-th>어음</y-th>
                <y-th>외상미수금</y-th>
             </y-tr>
             <y-tr>
                 <y-td><el-input v-model="taxIssueSingle.items[0].totalAmount" /></y-td>
                 <y-td><el-input v-model="taxIssueSingle.items[0].cash" /></y-td>
                 <y-td><el-input v-model="taxIssueSingle.items[0].chkBill" /></y-td>
                 <y-td><el-input v-model="taxIssueSingle.items[0].note" /></y-td>
                 <y-td><el-input v-model="taxIssueSingle.items[0].credit" /></y-td>
             </y-tr>
          </y-table>
      </div>

    </div>
    
     <div v-if="store.getters['getCompany']?.popbillFlag != '01'" style="margin: 10px 0; font-size: 12px; text-align: right;">
      정발행을 하시려면 <span style="color: red;">사업자 관리 > 기본정보 관리</span>에서 팝빌 연동을 해주세요.
    </div>

    <template #footer>
      <el-button size="small" @click="taxIssueSingle.visible = false">닫기</el-button>
      <el-button size="small" type="primary" @click="clickIssueTaxInvoiceSingle">발행</el-button>
    </template>
  </el-dialog>
  
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Building, Billinglist, Company, Billing, Billinghistory } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import axios from 'axios'
import moment from 'moment'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || ''), store.getters['getUser']?.headFlag || '', store.getters['getUser']?.salesFlag || ''))

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = Billinglist

const item = {
  billSeq: 0,
  supplyPrice: 0,
  vat: 0,
  curPayMny: 0,
  period: 0,
  billType: '',
  billTypeName: '',
  billStat: '01',
  billStatName: '',
  billDate: '',
  dueDate: '',
  custCompSeq: 0,
  compSeq: 0,
  bdSeq: 0,
  taxMemName: '',
  regDtm: null,
  billPay: {},
}

const data = reactive({
  session: {
    level: 0,
    company: 0,
  },
  summary: {
    unpayMny: 0,
    partPayMny: 0,
    payMny: 0,
    totalMny: 0,
  },
  id: 0,
  mode: 'normal',
  items: [],
  company: {},
  total: 0,
  // page: 1,
  // pagesize: 0,
  page: {
    pageNo: 1,
    pageSize: 50,
    sdate1: '',
    edate1: '',
    sdate2: '',
    edate2: '',
    sdate3: '',
    edate3: '',
    orderBy: '',
  },
  item: util.clone(item),
  visible: false, 
  overpayVisible: false,
  search: {
    page: {},
    custCompany: {
      compName: null,
    },
    custCompName: null,
    building: {
      bdName: null,
    },
    contract: {
      checkMemName: null,
      salesMemName: null,
      cntrType: null,
      compCntrNo: null,
    },
    billType: '',
    payType: '',
    billStat: '',
  },
  overpayList: [],
  buildings: [],
  allbuildings: [],
  cntrTypes: [
    { id: '', name: '계약형태' },
    { id: '01', name: '안전관리' },
    { id: '02', name: '상주대행' },
    { id: '10', name: '유지보수' },
    { id: '11', name: '안전관리+유지보수' },
    { id: '12', name: '상주대행+유지보수' },
  ],
  billingtypes: [
    { id: '', name: '청구방법' },
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  payTypes: [
    { id: '', name: '수금방법' },
    { id: '01', name: '지로' },
    { id: '02', name: '이체' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
    { id: '06', name: '대손' },
    { id: '07', name: '기타' },
  ],
  billStats: [
    {id: '', name: ' 선 택 '},
    {id: '01', name: '미수'},
    {id: '02', name: '부분수금'},
    {id: '10', name: '수금'},
  ],
  statuss: [
    { id: 0, name: ' ' },
    { id: 1, name: '미수금' },
    { id: 2, name: '부분수금' },
    { id: 3, name: '수금' },
  ],
  durations: [
    { id: 1, name: '기간별' },
    { id: 2, name: '연도별' },
    { id: 3, name: '월별' },
  ],
  orderTypes: [
    {id: '', name: '매출번호'},
    {id: 'comp_cntr_no', name: '업체관리코드'},
    {id: 'cust_comp_name', name: '고객명'},
    {id: 'bd_name', name: '건물명'},
    {id: 'bill_date', name: '청구일'},
    {id: 'due_date', name: '납부기한'},
  ],
  payTypeArr: [
    {id: '', name: ' 선 택 '},
    {id: '01', name: ' 지로 '},
    {id: '02', name: ' 이체 '},
    {id: '05', name: ' 현금 '},
    {id: '03', name: ' 카드 '},
    {id: '04', name: ' CMS '},
    {id: '06', name: ' 기타 '},
  ],
  index: -1
});

/**
 * 미수건만 선택 가능
 * @param row 
 * @param index 
 */
const selectable = (row: any, index: any) => {
  // return row.billStat === "01";
  return true;
}

/**
 * 납부금액 자동완성
 * @param item 
 * @param event 
 */
function checkPayConfirm(item: any) {
  console.log(item)
  console.log(item.check)
  // const price = item.
  if(util.isEmpty(item.check) || !item.check) {
    console.log("체크됨")
    console.log(item.contract)
    console.log(item.contract.vat)

    item.payMny = Number(item.contract.supplyPrice) + Number(item.contract.vat)
    item.payDate = moment().format("yyyyMMdd")
  } else {
    console.log("체크 해제")
    item.payMny = ""
    item.payDate = ""
  }
}

const showOverpay = async(param: any) => {
  // const param = {}
  const res: any = await Billing.listOverpay(param);
  if(util.checkResponse(res)) {
    data.overpayList = res.overpayList;
    data.overpayVisible = true;
  }
}

/**
 * 수금 처리
 * @param item 
 * @param event 
 */
async function clickPay(item: any, event: any) {
  //console.log("수금처리버튼 클릭")
  console.log(item)
  // item.payMny = "100000";
  // console.log(event)
  // console.log(event.target)
  const billSeq = item.billSeq
  const payMny = item.remainMny
  const payDate = item.payDate
  const payType = item.billType //청구방법과 수금방법의 기본값을 맞추기 위해 billType 사용

  if(util.isEmpty(payMny) || payMny < 0) {
    alert("수금액을 입력하세요.")
    return
  }
  // if(payMny > item.contract.supplyPrice + item.contract.vat) {
  //   util.alert("수금액이 미수금보다 큽니다.")
  //   return
  // }
  if(util.isEmpty(payDate)) {
    util.alert("수금일을 선택하세요.")
    return
  }
  if(util.isEmpty(payType)) {
    alert("수금방법을 선택하세요.")
    return
  }
  let msg = "수금 처리 하시겠습니까?";
  if(payMny > item.contract.supplyPrice + item.contract.vat) {
    msg = "과납금액은 다음 매출 시 자동 수금 처리 됩니다. \n" + msg;
  }

  util.confirm(msg, async function() {
    util.loading(true)
    const params = {
      billSeq,
      payMny,
      payDate,
      payType,
    }
    const res: any = await Extra.addBillPay(params);
    const result = res.result
    if(util.checkResult(result)) {
      await getItems(true)
      util.alert("처리 되었습니다.")
    }
    util.loading(false)
  })
  /**
   * (title, async function () {
    util.loading(true)

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let res = await Billing.get(value.id)
      res.item.status = status
      await Extra.updateBilling(res.item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
   */
}
const handleEnterKey = async (event: any) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}
async function clickSearch() {
  await getItems(true)
}

async function initData() {
  // let res = await model.init()
  // data.buildings = [{ id: 0, name: ' ' }]

  // data.companys = [{ id: 0, name: ' ' }, ...res.companys]
}


/**
 * 전체 청구 목록 불러오기
 */
async function getItems(reset: boolean) {
  if (isFetchingItems.value) {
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
        if (lastInfiniteTriggerScrollTop.value === scrollTop) {
          return
        }
        lastInfiniteTriggerScrollTop.value = scrollTop
      }
    }
  } else {
    lastInfiniteTriggerScrollTop.value = null
  }

  isFetchingItems.value = true
  util.loading(true);
  try {
  if (reset == true) {
    // console.log("리셋!!")
    data.page.pageNo = 1
    data.items = []
  }
  // console.log("@@ getItems")
  // const res = await model.find({
  //   page: data.page,
  // })
  if(!util.isEmpty(data.page.sdate3) || !util.isEmpty(data.page.edate3)) {
    //수금일 조건이 있으면 수금 상태를 "수금"으로 고정
    data.search.billStat = "10";
  }
  data.search.page = data.page
  //console.log(data.search)
  const res: any = await model.find(data.search)
  //console.log(res)
  if(util.checkResponse(res)) {
    // console.log("성공")
    const page = res.page
    // console.log(page)
    
    data.page = page;
    data.summary = res.summary;

    //계산서 발행용 점검업체 정보
    data.company = res.company;
    if(!util.isEmpty((data.company as any).compAddrDtl)) {
      (data.company as any).compAddr = (data.company as any).compAddr + " " + (data.company as any).compAddrDtl;
    }

    // console.log(data.page);
    if(reset === true || data.page.pageNo === 1) {
      console.log("리셋이라니까?");
      data.items = res.billList;
    } else {
      data.items.push(...res.billList)
    }
    if(page.pageNo === 1 || page.totalCnt > 0) {
      data.total = page.totalCnt;
    }
    data.page.pageNo++;
  }
  } finally {
    util.loading(false);
    isFetchingItems.value = false
  }
}

onMounted(async () => {
  data.session = store.getters['getUser']
  // data

  util.loading(true)

  await initData()
  await getItems(true)

  data.visible = false
  util.loading(false)
})

function clickCancel() {
  data.visible = false
}

const listRef = ref<InstanceType<typeof ElTable>>()
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)
const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref<any[]>([])
const toggleListSelection = (rows: any) => {
  if (rows) {
    rows.forEach(row => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
  }
}
const changeList = (val: any) => {
  listSelection.value = val
}

const clickExcel = (downType: string) => {
  const seqs = listSelection.value.map(item => item.billSeq)
  console.log(seqs)
  let msg = "선택된 자료를 다운로드 합니다."
  if(util.isEmpty(seqs)) {
    msg = "검색된 전체 자료를 다운로드 합니다."
  }
  util.confirm(msg, async function() {
    util.loading(true)
    let params: any
    if(util.isEmpty(seqs)) {
      params = data.search
    } else {
      params = {
        seqs: seqs.join(','),
      }
    }
    params.downType = downType

    console.log(params)
    console.log(util.objectToQueryString(params))

    const url = `/api/v1/download/bill/excel?${util.objectToQueryString(params)}`
    let header
    switch(downType) {
      case "ecount":
        header = "이카운트"
        break
      case "htax":
        header = "홈택스"
        break
      case "myster":
        header = "매출현황"
        break
      case "douzone":
        header = "더존"
        break
    }
    const date = moment().format('YYYYMMDDhhmmss')
    const filename = `${header}-${date}.xlsx`

    util.download(store, url, filename)

    util.loading(false)
  })
}

// function clickExcel(type:string) {

// }

/**
 * 미수 + 어음 미발행 건 삭제
 */
function clickDeleteMulti() {
  if(listSelection.value.length === 0) {
    util.alert("삭제할 데이터를 선택하세요.");
    return;
  }

  let seqs = "";
  let checkCnt = 0;
  for(let i = 0; i < data.items.length; i++) {
    const item = data.items[i];
    for(let j = 0; j < listSelection.value.length; j++) {
      if(item.billSeq === listSelection.value[j].billSeq) {
        // console.log("같음")
        if(item.billStat != "01") {
          // console.log("체크해제 -> i:" + i + ", j:" + j);
          listRef.value!.toggleRowSelection(item, undefined);
        }
        
      }
    }
  }
  for(const item of listSelection.value) {
    if(checkCnt > 0) {
      seqs += ","
    }
    if((item as any).billStat === "01") {
      seqs += (item as any).billSeq;
      checkCnt++;
    } else {
      // data.
    }
  }
  if(checkCnt === 0) {
    util.alert("미수와 지로미발행 데이터만 삭제 가능합니다.")
    return;
  }
  util.confirm(`발행된 계산서와 지로가 모두 삭제됩니다. \n미수 데이터를 삭제하시겠습니까?`, async function () {
    util.loading(true)
    
    const res: any = await Billing.remove(seqs);
    if(util.checkResponse(res)) {
      //util.info('삭제되었습니다')
      util.alert("삭제되었습니다.");
      await getItems(true)
    }
    util.loading(false)
  })
}

const loadTaxInvoiceData = async (seqs: string, targetObject: any, getBillStat: (billSeq: number) => string) => {
  const params = { seqs: seqs }
  const res: any = await model.listTaxTarget(params);
  if(!util.checkResponse(res)) return false;

  data.company = res.company;
  const list = res.taxTargetList;
  targetObject.items = [];
  const writeDate = moment().format('YYYYMMDD');

  if (list && list.length > 0 && (list[0] as any).issueType) {
    targetObject.issueType = (list[0] as any).issueType;
  }

  const currentCompany = store.getters['getCompany'];
  const popbillFlag = currentCompany ? currentCompany.popbillFlag : '';

  if (popbillFlag === '01') {
    targetObject.issueTypes = [
      { id: '정발행', name: '정발행' },
      { id: '위수탁', name: '위수탁' },
    ]
    if (!list || list.length === 0 || !(list[0] as any).issueType) {
      targetObject.issueType = '정발행';
    }
  } else {
    targetObject.issueTypes = [
      { id: '위수탁', name: '위수탁' },
    ]
    targetObject.issueType = '위수탁';
  }

  for(const item of list) {
    const custCompany = item.custCompany;
    const building = (item as any).building;
    const useBuildingRecipient = !util.isEmpty(building?.bdBizName) && !util.isEmpty(building?.bdBizNo);
    const defaultTaxType = item.vatFlag === '02' ? '면세' : '과세';
    const contractList = item.contractList;
    const billStat = getBillStat(item.billSeq) || item.billStat;
    const defaultPurpose = billStat === '10' ? '영수' : '청구';
    const billDate = item.billDate || writeDate;

    const period = util.getInt(item.period) || 1
    const supplyCostTotal = util.getInt(item.supplyPrice)
    const taxTotal = util.getInt(item.vat)
    const totalAmount = supplyCostTotal + taxTotal

    const taxDispType = (item as any).taxDispType
    let dtlList: any[] = []
    if (taxDispType === '01') {
      dtlList = [{
        purchaseDt: billDate,
        itemName: (item as any).taxItemName,
        qty: 1,
        unitCost: '',
        supplyCost: supplyCostTotal,
        tax: taxTotal,
        remark: (item as any).taxItemRemark,
      }]
    } else {
      for (const contract of (Array.isArray(contractList) ? contractList : [])) {
        const supplyCost = util.getInt(contract.supplyPrice) * period
        const tax = util.getInt(contract.vat) * period
        dtlList.push({
          purchaseDt: billDate,
          itemName: contract.bdName,
          qty: 1,
          unitCost: '',
          supplyCost,
          tax,
          remark: contract.taxRemark,
        })
      }
    }

    targetObject.items.push({
      billSeq: item.billSeq,
      taxDispType,
      taxItemName: (item as any).taxItemName || '',
      taxType: util.isEmpty(item.taxType) ? defaultTaxType : item.taxType,
      chargeDirection: '정과금',
      writeDate: billDate,
      purposeType: util.isEmpty(item.purposeType) ? defaultPurpose : item.purposeType,
      custType: util.isEmpty(item.custType) ? '사업자' : item.custType,
      custBizNo: useBuildingRecipient ? building.bdBizNo : custCompany.bizNo,
      custTaxRegId: (item as any).custTaxRegId || '',
      custCompName: useBuildingRecipient ? building.bdBizName : custCompany.compName,
      custMgtKey: '',
      custCeoName: useBuildingRecipient ? building.bdCeoName : custCompany.ceoName,
      custAddr: useBuildingRecipient ? building.bdBizAddr : custCompany.compAddr,
      custBizItem: useBuildingRecipient ? building.bdBizItem : custCompany.bizItem,
      custBizType: useBuildingRecipient ? building.bdBizType : custCompany.bizType,
      custContactName: custCompany.taxMemName,
      custContactEmail: custCompany.taxMemEmail,
      custContactTel: custCompany.taxMemTel,
      custContactHp: '',
      purchaseDt: billDate,
      spec: '',
      qty: 1,
      unitCost: totalAmount,
      remark: '',
      summary: item.summary,
      remark1: (item as any).remark1 || '',
      supplyCostTotal,
      taxTotal,
      bdName: item.bdName,
      totalAmount,
      taxIssueDtlList: dtlList,
    });
  }
  return true;
}

const popTax = async () => {
  console.log("## 계산서 팝업");
  if (listSelection.value.length === 0) {
    util.alert("세금계산서를 발행할 매출 데이터를 선택하세요.");
    return;
  }
  const targetList = listSelection.value.filter(item => {
    const isValid = item.taxIssueFlag === '미발행';
    if (!isValid) {
      listRef.value?.toggleRowSelection(item, false); // 발행 건은 해제
    }
    return isValid;
  });

  if (targetList.length === 0) {
    util.alert("미발행 데이터만 선택하세요.");
    return;
  }
  const seqs = targetList.map(item => item.billSeq).join(',');
  
  const getBillStat = (billSeq: number) => {
    const selectedItem = listSelection.value.find(val => val.billSeq === billSeq);
    return selectedItem ? selectedItem.billStat : '';
  };

  const success = await loadTaxInvoiceData(seqs, taxIssue, getBillStat);
  if (success) {
    // expandedRowKeys.value = (taxIssue.items as any[]).map((row: any) => row.billSeq);
    taxIssue.writeDateToToday = false;
    taxIssue._writeDateOriginals = {};
    taxIssueSelection.value = []
    expandedRowKeys.value = []
    taxIssue.visible = true;
    setTimeout(() => {
      taxIssueTableRef.value?.clearSelection()
    }, 0)
  }
}

const popTaxSingle = async () => {
  console.log("## 개별 세금계산서 팝업");
  const item = deposit.item;
  if (item.taxIssueFlag !== '미발행') {
    util.alert("미발행 데이터만 발행 가능합니다.");
    return;
  }
  
  const seqs = String(item.billSeq);
  const getBillStat = (billSeq: number) => item.billStat;

  const success = await loadTaxInvoiceData(seqs, taxIssueSingle, getBillStat);
  if (success) {
    taxIssueSingleDtlSelection.value = []
    taxIssueSingle.visible = true;
  }
}

function clickStatusMulti(status: any) {
  let title = ''
  if (status == 2) {
    title = '수금 처리하시겠습니까'
  } else {
    title = '미수금 처리하시겠습니까'
  }

  util.confirm(title, async function () {
    util.loading(true)

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let res: any = await Billing.get((value as any).id)
      res.item.status = status
      await Extra.updateBilling(res.item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

async function changeCompany(item: any) {
  console.log(item)
  let res: any = await Building.find({
    company: item,
    orderby: 'b_name',
  })

  data.buildings = [{ id: 0, name: ' ' }, ...res.items]

  data.search.building = 0
}

async function clickShowTaxInvoice(taxSeq: number) {
  try {
    const res: any = await Billinglist.viewTaxIssue(taxSeq);
    if (res.result.code === 1) {
      const url = res.result.data;
      if (url) {
        window.open(url, '_blank', 'width=980,height=940');
      } else {
        util.alert('세금계산서 URL을 찾을 수 없습니다.');
      }
    } else {
      util.alert(res.result.msg || '세금계산서 정보를 불러오는데 실패했습니다.');
    }
  } catch (error) {
    console.error(error);
    util.alert('오류가 발생했습니다.');
  }
}

const billPay = {
  // payType: '',
  // payTypeName: '',
  // payMny: 0,
  // remark: '',
  // payDtm: null,
}

const deposit = reactive({
  visible: false,
  visibleInsert: false,
  item: util.clone(billPay), 
  items: [],
  taxIssue: {} as any,
})

const taxIssue = reactive({
  visible: false,
  isSingle: false,
  billSeq: 0,
  taxSeq: 0,
  issueType: '위수탁',
  taxType: '과세',
  chargeDirection: '정과금',
  writeDate: moment().format('YYYYMMDD'),
  purposeType: '영수',
  bizNo: '',
  taxRegID: '',
  compName: '',
  mgtKey: '',
  ceoName: '',
  compAddr: '',
  bizType: '',
  bizItem: '',
  contactName: '',
  contactEmail: '',
  contactTel: '',
  contactHp: '',
  smsSendFlag: '02',
  custType: '사업자',
  custBizNo: '',  //custBizNo
  custTaxRegId: '',
  custCompName: '', //custCompName
  custMgtKey: '',
  custCeoName: '',  //custCeoName
  custAddr: '',     //custCompAddr
  custBizItem: '', //custBizItem
  custBizType: '',  //custBizType
  custContactName: '', //taxMemname
  custContactEmail: '', //taxMemEmail
  custContactTel: '', //taxMemTel
  custContactHp: '',
  supplyCostTotal: '0',
  taxTotal: '0',
  totalAmount: '0',
  serialNum: '',
  cash: '',
  chkBill: '',
  note: '',
  credit: '',
  remark1: '',
  remark2: '',
  remark3: '',
  kwon: '',
  ho: '',
  taxInvoiceDetailList: [],
  detail: {
    itemName: '',
    spec: '',
    qty: 1,
    unitCost: '',
    supplyCost: '',
    tax: '',
    remark: '',
  },
  items: [] as any[],
  issueTypes: [
    { id: '정발행', name: '정발행' },
    //{ id: '역발행', name: '역발행' },
    { id: '위수탁', name: '위수탁' },
  ],
  taxTypes: [
    { id: '과세', name: '과세' },
    { id: '영세', name: '영세' },
    { id: '면세', name: '면세' },
  ],
  chargeDirections: [
    { id: '정과금', name: '정과금' },
    { id: '역과금', name: '역과금' },
  ],
  purposeTypes: [
    { id: '영수', name: '영수' },
    { id: '청구', name: '청구' },
    { id: '없음', name: '없음' },
  ],
  invoiceeTypes: [
    { id: '사업자', name: '사업자' },
    { id: '개인', name: '개인' },
    { id: '외국인', name: '외국인' },
  ],
  writeDateToToday: false,
  _writeDateOriginals: {} as Record<number, { writeDate: string; purchaseDt: string }>,
})

const taxIssueSingle = reactive({
  visible: false,
  items: [] as any[],
  issueType: '위수탁',
  issueTypes: [
    { id: '정발행', name: '정발행' },
    { id: '위수탁', name: '위수탁' },
  ],
  taxTypes: [
    { id: '과세', name: '과세' },
    { id: '영세', name: '영세' },
    { id: '면세', name: '면세' },
  ],
  purposeTypes: [
    { id: '영수', name: '영수' },
    { id: '청구', name: '청구' },
    { id: '없음', name: '없음' },
  ],
  invoiceeTypes: [
    { id: '사업자', name: '사업자' },
    { id: '개인', name: '개인' },
    { id: '외국인', name: '외국인' },
  ],
})

const taxIssueSingleDtlSelection = ref<number[]>([])
const taxIssueSingleDtlList = computed(() => {
  const row = (taxIssueSingle.items as any[])?.[0]
  const list = row?.taxIssueDtlList
  return Array.isArray(list) ? list : []
})
const taxIssueSingleDtlAllChecked = computed(() => {
  const total = taxIssueSingleDtlList.value.length
  return total > 0 && taxIssueSingleDtlSelection.value.length === total
})
const taxIssueSingleDtlIndeterminate = computed(() => {
  const total = taxIssueSingleDtlList.value.length
  const selected = taxIssueSingleDtlSelection.value.length
  return selected > 0 && selected < total
})

const toggleTaxIssueSingleDtlAll = (checked: boolean) => {
  if (!checked) {
    taxIssueSingleDtlSelection.value = []
    return
  }
  taxIssueSingleDtlSelection.value = taxIssueSingleDtlList.value.map((_, index) => index)
}

const toggleTaxIssueSingleDtl = (index: number, checked: boolean) => {
  const set = new Set(taxIssueSingleDtlSelection.value)
  if (checked) {
    set.add(index)
  } else {
    set.delete(index)
  }
  taxIssueSingleDtlSelection.value = Array.from(set).sort((a, b) => a - b)
}

const clickTaxIssueSingleDtlAdd = () => {
  const row = (taxIssueSingle.items as any[])?.[0]
  if (!row) {
    return
  }
  if (!Array.isArray(row.taxIssueDtlList)) {
    row.taxIssueDtlList = []
  }
  const baseDate = row.purchaseDt ?? row.writeDate ?? moment().format('YYYYMMDD')
  row.taxIssueDtlList.push({
    purchaseDt: baseDate,
    itemName: '',
    spec: '',
    qty: 1,
    unitCost: '',
    supplyCost: '',
    tax: '',
    remark: '',
  })
}

const clickTaxIssueSingleDtlDelete = () => {
  const row = (taxIssueSingle.items as any[])?.[0]
  if (!row || !Array.isArray(row.taxIssueDtlList)) {
    return
  }
  if (taxIssueSingleDtlSelection.value.length === 0) {
    util.alert('삭제할 품목을 선택하세요.')
    return
  }
  const delSet = new Set(taxIssueSingleDtlSelection.value)
  row.taxIssueDtlList = row.taxIssueDtlList.filter((_: any, index: number) => !delSet.has(index))
  taxIssueSingleDtlSelection.value = []
}

const syncTaxIssueRowDates = (row: any) => {
  row.purchaseDt = row.writeDate
}

const setTaxIssueWriteDateToday = () => {
  const selected = taxIssueSelection.value
  if (!Array.isArray(selected) || selected.length === 0) {
    util.alert('작성일을 변경할 매출을 선택하세요.')
    return
  }

  const originals = (taxIssue._writeDateOriginals || {}) as Record<number, { writeDate: string; purchaseDt: string }>
  const today = moment().format('YYYYMMDD')
  for (const row of selected) {
    const billSeq = row?.billSeq
    if (billSeq === null || billSeq === undefined) continue
    if (!originals[billSeq]) {
      originals[billSeq] = {
        writeDate: row.writeDate,
        purchaseDt: row.purchaseDt,
      }
    }
    row.writeDate = today
    row.purchaseDt = today
    if (Array.isArray(row.taxIssueDtlList)) {
      for (const dtl of row.taxIssueDtlList) {
        dtl.purchaseDt = today
      }
    }
  }
  taxIssue._writeDateOriginals = originals
  taxIssue.writeDateToToday = Object.keys(originals).length > 0
}

const restoreTaxIssueWriteDates = () => {
  const selected = taxIssueSelection.value
  if (!Array.isArray(selected) || selected.length === 0) {
    util.alert('청구일자로 복원할 매출을 선택하세요.')
    return
  }

  const originals = (taxIssue._writeDateOriginals || {}) as Record<number, { writeDate: string; purchaseDt: string }>
  for (const row of selected) {
    const billSeq = row?.billSeq
    if (billSeq === null || billSeq === undefined) continue
    const original = originals[billSeq]
    if (!original) continue
    row.writeDate = original.writeDate
    row.purchaseDt = original.purchaseDt
    if (Array.isArray(row.taxIssueDtlList)) {
      for (const dtl of row.taxIssueDtlList) {
        dtl.purchaseDt = original.purchaseDt
      }
    }
    delete originals[billSeq]
  }
  taxIssue._writeDateOriginals = originals
  taxIssue.writeDateToToday = Object.keys(originals).length > 0
}

const taxIssueTableRef = ref<InstanceType<typeof ElTable>>()
const taxIssueSelection = ref<any[]>([])
const changeTaxIssueSelection = (val: any) => {
  taxIssueSelection.value = val
}

const bulidingRef = ref<InstanceType<typeof ElTable>>()
const depositSelection = ref<any[]>([])
const expandedRowKeys = ref<any[]>([])

const changeTaxIssueExpand = (_row: any, expandedRows: any[]) => {
  expandedRowKeys.value = (Array.isArray(expandedRows) ? expandedRows : []).map((r: any) => r?.billSeq)
}

const isTaxIssueRowExpanded = (row: any) => {
  return expandedRowKeys.value.includes(row?.billSeq)
}

const canShowTaxIssueItemName = (row: any) => {
  if (row?.taxDispType === '02') {
    return false
  }
  return !util.isEmpty(row?.taxItemName || row?.summary)
}

const toggleTaxIssueRowExpand = (row: any) => {
  taxIssueTableRef.value?.toggleRowExpansion(row, !isTaxIssueRowExpanded(row))
}

const toggleDepositSelection = (rows: any) => {
  if (rows) {
    rows.forEach(row => {
      bulidingRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    bulidingRef.value!.clearSelection()
  }
}
const changeListDeposit = (val: any) => {
  depositSelection.value = val
}

async function readBillinghistory(id: any) {
  let res: any = await Billinghistory.find({
    billSeq: id
  })
  const result = res.result
  if(util.checkResult(res.result)) {
    console.log(res)
    deposit.items = res.billPayList
  }
}

/**
 * 수금처리 팝업 띄우기
 * @param item 
 * @param index 
 */
async function clickUpdate(item: any, index: any) {
  // console.log(item)
  // console.log(index)
  const label = index.label
  if(label === "수금처리" || label === "확인" || label === "수금액" || label === "수금일" || label === "수금방법" || label === "계산서") {
    return
  }
  console.log(label)
  data.index = index  
  deposit.item = util.clone(item)
  deposit.taxIssue = item.taxIssue || {}

  await readBillinghistory(item.billSeq)
  
  deposit.visible = true
}

/**
 * 수금 팝업 -> 적요 및 비고 저장 저장
 * 
 */
async function clickSave() {
  console.log(deposit.item);
  const item = deposit.item;

  // const res = await Billing.update({billSeq: item.billSeq, summary: item.summary, remark: item.remark})
  const res: any = await Billing.updateSummary(item)
  if(util.checkResponse(res)) {
    data.items[(deposit.item as any).index - 1] = util.clone(deposit.item)
    //data.items = items
    
    util.alert('저장되었습니다')
  }
}


/**
 * 수금 추가 화면 팝업
 */
async function clickInsertDeposit() {
  console.log("@@clickInsertDeposit")
  //console.log(deposit.item.billSeq)
  deposit.temp = util.clone(deposit)
  deposit.temp.payType = '02'
  
  deposit.visibleInsert = true
}

async function clickCancelDeposit() {
  deposit.visibleInsert = false
}

/**
 * 수금 추가 실행
 */
async function clickSubmitDeposit() {
  console.log("@@clickSubmitDeposit")
  let item = util.clone(deposit.temp)
  // console.log(item)
  const payType = (item as any).payType
  const payMny = util.getInt((item as any).payMny)
  const payDate = (item as any).payDate

  if(util.isEmpty(payMny) || payMny === 0) {
    util.alert("금액을 입력하세요.")
    return
  }
  if(util.isEmpty(payDate)) {
    util.alert("수금일을 선택하세요.")
    return
  }


  // item.company = deposit.item.company
  // item.building = deposit.item.building
  // item.billing = deposit.item.id

  // await Extra.deposit(item)
  const param = {
    billSeq: (item as any).item.billSeq,
    payType,
    payMny,
    payDate,
    remark: (item as any).remark,
  }
  console.log(param)
  const res: any = await Extra.addBillPay(param);
  const result = res.result
  if(util.checkResponse(res)) {
    await getItems(true)

    util.alert("처리 되었습니다.");
    // data.items = items
    
    deposit.visibleInsert = false
  }
}

/**
 * 세금계산서 발행
 */
const normalizeBizNo = (value: any) => String(value ?? '').replace(/[^0-9]/g, '')

const TAX_VARCHAR_MAX = {
  bizNo: 20,
  taxRegId: 4,
  mgtKey: 200,
  compName: 200,
  ceoName: 200,
  compAddr: 200,
  bizType: 200,
  bizItem: 200,
  contactName: 200,
  contactEmail: 200,
  contactTel: 20,
  contactHp: 20,

  issueType: 20,
  taxType: 20,
  chargeDirection: 20,
  writeDate: 8,
  purposeType: 20,
  smsSendFlag: 20,
  custType: 20,
  custBizNo: 20,
  custTaxRegId: 4,
  custCompName: 200,
  custMgtKey: 24,
  custCeoName: 200,
  custAddr: 200,
  custBizType: 200,
  custBizItem: 200,
  custContactName: 200,
  custContactEmail: 200,
  custContactTel: 20,
  custContactHp: 20,
  remark: 200,
  supplyCostTotal: 20,
  taxTotal: 20,
  totalAmount: 20,
  serialNum: 20,
  cash: 20,
  chkBill: 20,
  note: 20,
  credit: 20,
  kwon: 20,
  ho: 20,
  purchaseDt: 8,
  itemName: 200,
  spec: 200,
  unitCost: 20,
  supplyCost: 20,
  tax: 20,
} as const

type TaxLengthAction = 'block' | 'truncate'
type TaxLengthError = { fieldLabel: string; max: number; actual: number }

const applyLengthRule = (obj: any, key: string, max: number, action: TaxLengthAction, fieldLabel: string, errors: TaxLengthError[]) => {
  if (!obj) return
  const raw = obj[key]
  if (raw === null || raw === undefined) return
  const str = String(raw).trim()
  if (str.length > max) {
    if (action === 'truncate') {
      obj[key] = str.slice(0, max)
      return
    }
    errors.push({ fieldLabel, max, actual: str.length })
    return
  }
  if (typeof raw === 'string') obj[key] = str
}

const normalizeDigits = (value: any) => String(value ?? '').replace(/[^0-9]/g, '')

const normalizeTaxRegId = (value: any) => normalizeDigits(value).slice(0, TAX_VARCHAR_MAX.custTaxRegId)

const enforceTaxIssuePayloadLimits = (param: any) => {
  const errors: TaxLengthError[] = []
  if (!param) return { ok: true as const }

  if (param.bizNo !== undefined) param.bizNo = normalizeBizNo(param.bizNo)
  if (param.taxRegID !== undefined) param.taxRegID = normalizeDigits(param.taxRegID).slice(0, TAX_VARCHAR_MAX.taxRegId)

  applyLengthRule(param, 'bizNo', TAX_VARCHAR_MAX.bizNo, 'block', '공급자 사업자번호', errors)
  applyLengthRule(param, 'compName', TAX_VARCHAR_MAX.compName, 'block', '공급자 상호', errors)
  applyLengthRule(param, 'ceoName', TAX_VARCHAR_MAX.ceoName, 'block', '공급자 대표자', errors)
  applyLengthRule(param, 'compAddr', TAX_VARCHAR_MAX.compAddr, 'block', '공급자 주소', errors)

  applyLengthRule(param, 'bizType', TAX_VARCHAR_MAX.bizType, 'truncate', '공급자 업태', errors)
  applyLengthRule(param, 'bizItem', TAX_VARCHAR_MAX.bizItem, 'truncate', '공급자 종목', errors)
  applyLengthRule(param, 'taxMemName', TAX_VARCHAR_MAX.contactName, 'truncate', '공급자 담당자명', errors)
  applyLengthRule(param, 'taxMemEmail', TAX_VARCHAR_MAX.contactEmail, 'truncate', '공급자 메일주소', errors)
  applyLengthRule(param, 'taxMemTel', TAX_VARCHAR_MAX.contactTel, 'truncate', '공급자 연락처', errors)
  applyLengthRule(param, 'taxMemHp', TAX_VARCHAR_MAX.contactHp, 'truncate', '공급자 휴대폰번호', errors)

  const list = Array.isArray(param.taxIssueList) ? (param.taxIssueList as any[]) : []
  for (let i = 0; i < list.length; i++) {
    const item = list[i]
    const prefix = `#${i + 1}`

    if (item?.custBizNo !== undefined) item.custBizNo = normalizeBizNo(item.custBizNo)
    if (item?.custTaxRegId !== undefined) item.custTaxRegId = normalizeDigits(item.custTaxRegId).slice(0, TAX_VARCHAR_MAX.custTaxRegId)
    if (item?.writeDate !== undefined) item.writeDate = normalizeDigits(item.writeDate)
    if (item?.purchaseDt !== undefined) item.purchaseDt = normalizeDigits(item.purchaseDt)

    applyLengthRule(item, 'issueType', TAX_VARCHAR_MAX.issueType, 'block', `${prefix} 발행형태`, errors)
    applyLengthRule(item, 'taxType', TAX_VARCHAR_MAX.taxType, 'block', `${prefix} 과세형태`, errors)
    applyLengthRule(item, 'chargeDirection', TAX_VARCHAR_MAX.chargeDirection, 'truncate', `${prefix} 과금방향`, errors)
    applyLengthRule(item, 'writeDate', TAX_VARCHAR_MAX.writeDate, 'block', `${prefix} 작성일자`, errors)
    applyLengthRule(item, 'purposeType', TAX_VARCHAR_MAX.purposeType, 'block', `${prefix} 영수/청구`, errors)
    applyLengthRule(item, 'smsSendFlag', TAX_VARCHAR_MAX.smsSendFlag, 'truncate', `${prefix} 문자발송여부`, errors)

    applyLengthRule(item, 'custType', TAX_VARCHAR_MAX.custType, 'block', `${prefix} 공급받는자 구분`, errors)
    applyLengthRule(item, 'custBizNo', TAX_VARCHAR_MAX.custBizNo, 'block', `${prefix} 공급받는자 사업자번호`, errors)
    applyLengthRule(item, 'custCompName', TAX_VARCHAR_MAX.custCompName, 'block', `${prefix} 공급받는자 상호`, errors)
    applyLengthRule(item, 'custCeoName', TAX_VARCHAR_MAX.custCeoName, 'block', `${prefix} 공급받는자 대표자`, errors)
    applyLengthRule(item, 'custAddr', TAX_VARCHAR_MAX.custAddr, 'block', `${prefix} 공급받는자 주소`, errors)

    applyLengthRule(item, 'custBizType', TAX_VARCHAR_MAX.custBizType, 'truncate', `${prefix} 공급받는자 업태`, errors)
    applyLengthRule(item, 'custBizItem', TAX_VARCHAR_MAX.custBizItem, 'truncate', `${prefix} 공급받는자 종목`, errors)
    applyLengthRule(item, 'custContactName', TAX_VARCHAR_MAX.custContactName, 'truncate', `${prefix} 공급받는자 담당자명`, errors)
    applyLengthRule(item, 'custContactEmail', TAX_VARCHAR_MAX.custContactEmail, 'truncate', `${prefix} 공급받는자 메일주소`, errors)
    applyLengthRule(item, 'custContactTel', TAX_VARCHAR_MAX.custContactTel, 'truncate', `${prefix} 공급받는자 연락처`, errors)
    applyLengthRule(item, 'custContactHp', TAX_VARCHAR_MAX.custContactHp, 'truncate', `${prefix} 공급받는자 휴대폰번호`, errors)

    applyLengthRule(item, 'supplyCostTotal', TAX_VARCHAR_MAX.supplyCostTotal, 'block', `${prefix} 공급가액 합계`, errors)
    applyLengthRule(item, 'taxTotal', TAX_VARCHAR_MAX.taxTotal, 'block', `${prefix} 세액 합계`, errors)
    applyLengthRule(item, 'totalAmount', TAX_VARCHAR_MAX.totalAmount, 'block', `${prefix} 합계금액`, errors)

    applyLengthRule(item, 'mgtKey', TAX_VARCHAR_MAX.mgtKey, 'block', `${prefix} 공급자 문서번호`, errors)
    applyLengthRule(item, 'custMgtKey', TAX_VARCHAR_MAX.custMgtKey, 'block', `${prefix} 공급받는자 문서번호`, errors)
    applyLengthRule(item, 'serialNum', TAX_VARCHAR_MAX.serialNum, 'block', `${prefix} 일련번호`, errors)

    applyLengthRule(item, 'cash', TAX_VARCHAR_MAX.cash, 'truncate', `${prefix} 현금`, errors)
    applyLengthRule(item, 'chkBill', TAX_VARCHAR_MAX.chkBill, 'truncate', `${prefix} 수표`, errors)
    applyLengthRule(item, 'note', TAX_VARCHAR_MAX.note, 'truncate', `${prefix} 어음`, errors)
    applyLengthRule(item, 'credit', TAX_VARCHAR_MAX.credit, 'truncate', `${prefix} 외상미수금`, errors)
    applyLengthRule(item, 'kwon', TAX_VARCHAR_MAX.kwon, 'truncate', `${prefix} 책번호 권`, errors)
    applyLengthRule(item, 'ho', TAX_VARCHAR_MAX.ho, 'truncate', `${prefix} 책번호 호`, errors)

    applyLengthRule(item, 'remark1', TAX_VARCHAR_MAX.remark, 'truncate', `${prefix} 비고1`, errors)
    applyLengthRule(item, 'remark2', TAX_VARCHAR_MAX.remark, 'truncate', `${prefix} 비고2`, errors)
    applyLengthRule(item, 'remark3', TAX_VARCHAR_MAX.remark, 'truncate', `${prefix} 비고3`, errors)

    const dtlList = Array.isArray(item?.taxIssueDtlList) ? (item.taxIssueDtlList as any[]) : []
    for (let j = 0; j < dtlList.length; j++) {
      const dtl = dtlList[j]
      const dtlPrefix = `${prefix} 품목#${j + 1}`
      if (dtl?.purchaseDt !== undefined) dtl.purchaseDt = normalizeDigits(dtl.purchaseDt)

      applyLengthRule(dtl, 'purchaseDt', TAX_VARCHAR_MAX.purchaseDt, 'block', `${dtlPrefix} 일자`, errors)
      applyLengthRule(dtl, 'itemName', TAX_VARCHAR_MAX.itemName, 'block', `${dtlPrefix} 품목명`, errors)
      applyLengthRule(dtl, 'spec', TAX_VARCHAR_MAX.spec, 'truncate', `${dtlPrefix} 규격`, errors)
      applyLengthRule(dtl, 'unitCost', TAX_VARCHAR_MAX.unitCost, 'block', `${dtlPrefix} 단가`, errors)
      applyLengthRule(dtl, 'supplyCost', TAX_VARCHAR_MAX.supplyCost, 'block', `${dtlPrefix} 공급가액`, errors)
      applyLengthRule(dtl, 'tax', TAX_VARCHAR_MAX.tax, 'block', `${dtlPrefix} 세액`, errors)
      applyLengthRule(dtl, 'remark', TAX_VARCHAR_MAX.remark, 'truncate', `${dtlPrefix} 비고`, errors)
    }
  }

  if (errors.length === 0) return { ok: true as const }

  const message = [
    '입력값이 길이 제한을 초과했습니다.',
    ...errors.map(e => `- ${e.fieldLabel}: ${e.actual}/${e.max}`),
  ].join('\n')
  return { ok: false as const, message }
}

const isValidBizNo = (value: any) => {
  const bizNo = normalizeBizNo(value)
  if (!/^[0-9]{10}$/.test(bizNo)) return false

  const digits = bizNo.split('').map(n => Number(n))
  const weights = [1, 3, 7, 1, 3, 7, 1, 3, 5]
  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += digits[i] * weights[i]
  }
  sum += Math.floor((digits[8] * 5) / 10)
  const checkDigit = (10 - (sum % 10)) % 10
  return digits[9] === checkDigit
}

const validateTaxInvoiceSupplier = (company: any) => {
  if (util.isEmpty(company?.bizNo)) {
    util.alert('공급자 사업자번호를 입력하세요.')
    return false
  }
  if (!isValidBizNo(company?.bizNo)) {
    util.alert('공급자 사업자번호 형식이 맞지 않습니다.')
    return false
  }
  if (util.isEmpty(company?.compName)) {
    util.alert('공급자 상호를 입력하세요.')
    return false
  }
  if (util.isEmpty(company?.ceoName)) {
    util.alert('공급자 대표자를 입력하세요.')
    return false
  }
  if (util.isEmpty(company?.compAddr)) {
    util.alert('공급자 주소를 입력하세요.')
    return false
  }
  // if (util.isEmpty(company?.bizType)) {
  //   util.alert('공급자 업태를 입력하세요.')
  //   return false
  // }
  // if (util.isEmpty(company?.bizItem)) {
  //   util.alert('공급자 종목을 입력하세요.')
  //   return false
  // }
  return true
}

const validateTaxInvoiceRecipient = (item: any) => {
  if (util.isEmpty(item?.writeDate)) {
    util.alert('작성일자를 입력하세요.')
    return false
  }
  if (util.isEmpty(item?.custBizNo)) {
    util.alert('공급받는자 사업자번호를 입력하세요.')
    return false
  }
  if (!isValidBizNo(item?.custBizNo)) {
    util.alert('공급받는자 사업자번호 형식이 맞지 않습니다.')
    return false
  }
  if (util.isEmpty(item?.custCompName)) {
    util.alert('공급받는자 상호를 입력하세요.')
    return false
  }
  if (util.isEmpty(item?.custCeoName)) {
    util.alert('공급받는자 대표자를 입력하세요.')
    return false
  }
  if (util.isEmpty(item?.custAddr)) {
    util.alert('공급받는자 주소를 입력하세요.')
    return false
  }
  if (!util.isEmpty(item?.custTaxRegId)) {
    item.custTaxRegId = normalizeTaxRegId(item.custTaxRegId)
    if (!/^[0-9]{4}$/.test(String(item.custTaxRegId))) {
      util.alert('공급받는자 종사업장 식별번호는 4자리 숫자만 입력하세요.')
      return false
    }
  }
  // if (util.isEmpty(item?.custBizType)) {
  //   util.alert('공급받는자 업태를 입력하세요.')
  //   return false
  // }
  // if (util.isEmpty(item?.custBizItem)) {
  //   util.alert('공급받는자 종목을 입력하세요.')
  //   return false
  // }
  return true
}

const validateTaxInvoiceAmounts = (item: any) => {
  if (util.isEmpty(item?.supplyCostTotal)) {
    util.alert('공급가액을 입력하세요.')
    return false
  }
  if (util.isEmpty(item?.taxTotal)) {
    util.alert('세액을 입력하세요.')
    return false
  }
  if (util.isEmpty(item?.totalAmount)) {
    util.alert('합계금액을 입력하세요.')
    return false
  }

  const supplyCostTotal = util.getInt(item.supplyCostTotal)
  const taxTotal = util.getInt(item.taxTotal)
  const totalAmount = util.getInt(item.totalAmount)
  const isTaxed = item.taxType === '과세'

  if (isTaxed) {
    if (supplyCostTotal + taxTotal !== totalAmount) {
      util.alert('공급가액, 세액, 합계금액이 일치하지 않습니다.')
      return false
    }
  } else {
    if (taxTotal !== 0) {
      util.alert('면세일 때 세액은 0이어야 합니다.')
      return false
    }
    if (supplyCostTotal !== totalAmount) {
      util.alert('면세일 때 공급가액과 합계금액이 일치해야 합니다.')
      return false
    }
  }

  return true
}

async function clickIssueTaxInvoice() {
  console.log("## 세금계산서 발행 클릭");
  console.log("발행할 세금계산서 데이터:", taxIssue.items);
  console.log(taxIssue.items);
  if (taxIssue.items.length === 0) {
    util.alert("세금계산서를 발행할 매출 데이터를 선택하세요.");
    return;
  }
  if(util.isEmpty(taxIssue.issueType)) {
    util.alert("발행형태를 선택하세요.");
    return;
  }

  if (!validateTaxInvoiceSupplier(data.company)) {
    return
  }
  for (const item of taxIssue.items as any[]) {
    if (!validateTaxInvoiceRecipient(item) || !validateTaxInvoiceAmounts(item)) {
      return
    }
  }

  const param = util.clone(data.company);
  param.taxIssueList = (taxIssue.items as any[]).map((x: any) => ({ 
    ...x, 
    issueType: taxIssue.issueType,
    taxIssueDtlList: (Array.isArray(x.taxIssueDtlList) ? x.taxIssueDtlList : []).map((dtl: any) => ({
      ...dtl,
      purchaseDt: dtl?.purchaseDt ?? x.purchaseDt ?? x.writeDate,
    })),
  }));

  const limitCheck = enforceTaxIssuePayloadLimits(param)
  if (!limitCheck.ok) {
    util.alert(limitCheck.message)
    return
  }

  console.log(param);

  if(confirm("세금계산서를 발행하시겠습니까?")) {
    const res = await model.insertTaxBill(param);
    if (util.checkResponse(res)) {
      util.alert("세금계산서가 발행되었습니다.");
      await getItems(true); // Refresh the list after issuing
      taxIssue.visible = false;
    }
  }
  
}

async function clickIssueTaxInvoiceSingle() {
  console.log("## 개별 세금계산서 발행 클릭");
  if (taxIssueSingle.items.length === 0) {
    util.alert("세금계산서를 발행할 데이터가 없습니다.");
    return;
  }
  if(util.isEmpty(taxIssueSingle.issueType)) {
    util.alert("발행형태를 선택하세요.");
    return;
  }

  if (!validateTaxInvoiceSupplier(data.company)) {
    return
  }
  for (const item of taxIssueSingle.items as any[]) {
    if (!validateTaxInvoiceRecipient(item) || !validateTaxInvoiceAmounts(item)) {
      return
    }
  }

  const param = util.clone(data.company);
  param.taxIssueList = (taxIssueSingle.items as any[]).map((x: any) => ({ 
    ...x, 
    issueType: taxIssueSingle.issueType,
    taxIssueDtlList: (Array.isArray(x.taxIssueDtlList) ? x.taxIssueDtlList : []).map((dtl: any) => ({
      ...dtl,
      purchaseDt: dtl?.purchaseDt ?? x.purchaseDt ?? x.writeDate,
    })),
  }));

  const limitCheck = enforceTaxIssuePayloadLimits(param)
  if (!limitCheck.ok) {
    util.alert(limitCheck.message)
    return
  }

  console.log(param);

  if(confirm("세금계산서를 발행하시겠습니까?")) {
    const res = await model.insertTaxBill(param);
    if (util.checkResponse(res)) {
      util.alert("세금계산서가 발행되었습니다.");
      await getItems(true); 
      
      // 수금처리 팝업의 데이터 갱신 (세금계산서 발행 버튼 -> 보기 버튼으로 변경)
      const freshItem = (data.items as any[]).find((item: any) => item.billSeq === (deposit.item as any).billSeq);
      if (freshItem) {
        deposit.item = util.clone(freshItem);
        deposit.taxIssue = freshItem.taxIssue || {};
      }
      
      taxIssueSingle.visible = false;
    } else {
      util.alert("세금계산서 발행에 실패했습니다.");
    }
  }
}

/**
 * 수금내역 삭제
 */
async function clickDeleteDepositMulti() {
  console.log(depositSelection.value)
  let payList: any[] = []
  for (let i = 0; i < depositSelection.value.length; i++) {
    const value = depositSelection.value[i]

    let item = {
      billSeq: (value as any).billSeq,
      paySeq: (value as any).paySeq,
    }

    payList.push(item)
  }

  if(payList.length === 0) {
    util.alert("삭제할 내역을 선택하세요.");
    return
  }

  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)

    // let ids = []
    // for (let i = 0; i < depositSelection.value.length; i++) {
    //   let value = depositSelection.value[i]

    //   let item = {
    //     billSeq: value.billSeq,
    //     paySeq: value.paySeq,
    //   }

    //   ids.push(item)      
    // }

    const res: any = await Extra.deleteBillPay(payList)
    const result = res.result
    if(util.checkResult(result)) {
      console.log("@@ 수금 삭제 후 response")
      console.log(res)
      const bill = res.bill
      const billPayList = bill.billPayList
      deposit.items = billPayList
      
      let items = util.clone(data.items)

      //변경될 row를 찾아서 수금액 등 업데이트
      const index = items.findIndex((e: any) => e.billSeq === bill.billSeq)
      items[index] = util.clone(bill)

      deposit.item = util.clone(items[index])

      data.items = items

      util.alert("처리 되었습니다.");
      
      deposit.visibleInsert = false
    }

    // await readBillinghistory(deposit.item.id)

    // let index = deposit.item.index
    // let res = await Billing.get(deposit.item.id)
    // let billing = util.clone(deposit.item)
    // billing.price = res.item.price
    // billing.vat = res.item.vat
    // billing.curPayMny = res.item.curPayMny
    // deposit.item = billing

    // let items = util.clone(data.items)
    // items[index - 1] = util.clone(deposit.item)
    // data.items = items

    util.loading(false)
  })  
}

</script>

<style scoped>
.tax-issue-dtl-wrap {
  display: flex;
  justify-content: flex-end;
}

.tax-issue-dtl-inner {
  /* width: calc(100% - 600px); */
  width: calc(1000px);
  min-width: 600px;
}

.tax-issue-dtl-table {
  width: 100%;
}

.tax-issue-item-expand {
  transition: transform 0.15s ease;
}

.tax-issue-item-expand.is-expanded {
  transform: rotate(180deg);
}
</style>
