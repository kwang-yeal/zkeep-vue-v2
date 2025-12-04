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
        <div style="text-align: center">고객번호</div>
      </template>
      <el-input v-model="data.search.contract.compCntrNo" placeholder="고객번호" style="margin-left: 5px; width: 200px" @keyup.enter="handleEnterKey" />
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
      <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 5px">매출삭제</el-button>
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 5px">삭제</el-button> -->
      <el-button size="small" type="primary" @click="clickExcel('myster')" style="margin-right: 5px">엑셀다운</el-button>
      <el-button size="small" type="primary" @click="clickExcel('ecount')" style="margin-right: 5px">이카운트</el-button>
      <el-button size="small" type="primary" v-if="data.company.popbillFlag == '01'" @click="popTax" style="margin-right: 5px">세금계산서</el-button>
      <el-button size="small" type="primary" @click="showOverpay" style="margin-right: 20px">과수금내역</el-button>
      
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
  <el-table :data="data.items" border :height="height(300)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems" :infinite-disabled="data.isInfiniteScrollDisabled">
    <el-table-column type="selection" width="40" align="center" :selectable="selectable" />
    <el-table-column prop="billSeq" align="right" label="매출번호" min-width="60" />
    <el-table-column prop="contract.compCntrNo" align="right" label="고객번호" min-width="60" />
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
        <el-tooltip v-if="scope.row.billStat != '10'" placement="top" :content="scope.row.contract.compCntrNo">
          <el-button size="small" type="primary" @click="clickPay(scope.row, $event)">수금처리</el-button>
        </el-tooltip>
        <span v-if="scope.row.billStat == '10'">{{ scope.row.contract.compCntrNo }}</span>
        
      </template>
    </el-table-column>
    <el-table-column prop="taxIssueFlag" label="계산서" align="center" width="80" />
    <el-table-column prop="billTargetName" label="청구단위" align="center" width="80" />
    <el-table-column prop="billTypeName" label="청구방법" align="center" width="80" />
    <el-table-column prop="billDate" label="청구일" align="center" width="80" :formatter="util.tableDate" />
    <el-table-column prop="dueDate" label="납부기한" align="center" width="80" :formatter="util.tableDate" />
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
        <el-button size="small" type="primary" @click="clickSave">저장</el-button>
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
        <el-button size="small" type="danger" @click="clickDeleteDepositMulti" style="margin-right: -5px">수금 삭제</el-button>
        <el-button size="small" type="success" @click="clickInsertDeposit">수금 추가</el-button>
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

  <!-- 세금계산서 발행 팝업 -->
  <el-dialog v-model="taxIssue.visible" width="90%">
    <Title title="공급자 정보" />
    <y-table style="width: 600px;">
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
    <el-table :data="taxIssue.items" border width="100%" ref="taxTableRef">
      <el-table-column type="expand">
        <template #default="props">
          <div style="padding: 10px 50px;">
            <y-table style="max-width: 600px;">
              <y-tr>
                <y-th style="width: 100px">품목명</y-th>
                <y-th style="width: 100px">공급가</y-th>
                <y-th style="width: 100px">부가세</y-th>
              </y-tr>
              <y-tr v-for="(dtl, index) in props.row.taxIssueDtlList" :key="index">
                <y-td><el-input v-model="dtl.itemName" /></y-td>
                <y-td><el-input v-model="dtl.supplyCost" /></y-td>
                <y-td><el-input v-model="dtl.tax" /></y-td>
              </y-tr>
            </y-table>
          </div>
        </template>
      </el-table-column>
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="billSeq" label="매출번호" align="right" width="70" />
      <el-table-column label="공급받는자 구분" align="center" width="120">
        <template #default="scope">
          <el-select v-model="scope.row.custType" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.invoiceeTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="공급받는자 사업자번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custBizNo" />
        </template>
      </el-table-column>
      <el-table-column label="공급받는자 상호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custCompName" />
        </template>
      </el-table-column>
      <el-table-column label="공급받는자 주소" align="center" width="200">
        <template #default="scope">
          <el-input v-model="scope.row.custAddr" />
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
      <el-table-column label="종사업장 식별번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custTaxRgeId" />
        </template>
      </el-table-column>
      <el-table-column label="문서번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custMgtKey" />
        </template>
      </el-table-column>
      <el-table-column label="대표자 성명" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.custCeoName" />
        </template>
      </el-table-column>
      <el-table-column label="종목" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.invoiceeBizClass" />
        </template>
      </el-table-column>
      <el-table-column label="업태" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.invoiceeBizType" />
        </template>
      </el-table-column>
      <el-table-column label="발행형태" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.issueType" size="small">
            <el-option v-for="item in taxIssue.issueTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="과세형태" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.taxType" size="small">
            <el-option v-for="item in taxIssue.taxTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="과금방향" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.chargeDirection" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.chargeDirections" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="작성일자" align="center" width="100">
        <template #default="scope">
          <el-date-picker style="height: 24px; width: 100%" v-model="scope.row.writeDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </template>
      </el-table-column>
      <el-table-column label="영수/청구" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.purposeType" size="small" style="width: 100%">
            <el-option v-for="item in taxIssue.purposeTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      
      <!-- <el-table-column label="사업자번호" v-model="bizNo" align="center" /> -->
      <el-table-column label="담당자 성명" align="center" width="120">
        <template #default="scope">
          <el-input v-model="scope.row.invoiceeContactName1" />
        </template>
      </el-table-column>
      <el-table-column label="메일주소" align="center" width="180">
        <template #default="scope">
          <el-input v-model="scope.row.invoiceeEmail1" />
        </template>
      </el-table-column>
      <el-table-column label="연락처" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custContactTel" />
        </template>
      </el-table-column>
      <el-table-column label="휴대폰번호" align="center" width="150">
        <template #default="scope">
          <el-input v-model="scope.row.custContactHp" />
        </template>
      </el-table-column>
      <!-- <el-table-column label="역발행 안내 문자 전송" align="center" width="100">
        <template #default="scope">
          <el-switch v-model="scope.row.invoiceeSMSSendYN" />
        </template>
      </el-table-column> -->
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
      </el-table-column>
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
      <el-table-column label="비고1" align="center" width="150">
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
      </el-table-column>
    </el-table>
    


    <template #footer>
      <el-button size="small" @click="taxIssue.visible = false">닫기</el-button>
      <el-button size="small" type="primary" @click="clickIssueTaxInvoice">발행</el-button>
    </template>
  </el-dialog>
  
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { User, Customer, Building, Billinglist, Company, Billing, Billinghistory } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import axios from 'axios'
import moment from 'moment'

const { width, height } = size()

const store = useStore()
const route = useRoute()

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
    {id: 'comp_cntr_no', name: '고객번호'},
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
  index: -1,
  isInfiniteScrollDisabled: false, // New property to control infinite scroll
})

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
  checkTableScrollability(); // Call after search to update scrollability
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
  util.loading(true);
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
  util.loading(false);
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
}

onMounted(async () => {
  data.session = store.getters['getUser']
  // data

  util.loading(true)

  await initData()
  await getItems(true)

  data.visible = false
  util.loading(false)
  checkTableScrollability(); // Call after initial data load
})

function clickCancel() {
  data.visible = false
}

/**
 * Check if the el-table has vertical scrollable content and disable infinite scroll if not.
 */
function checkTableScrollability() {
  const tableWrapper = listRef.value?.$el.querySelector('.el-scrollbar__wrap');
  if (tableWrapper) {
    // If scrollHeight is less than or equal to clientHeight, there's no vertical scrollbar.
    // In this case, disable infinite scroll to prevent getItems from being called on horizontal scroll.
    data.isInfiniteScrollDisabled = tableWrapper.scrollHeight <= tableWrapper.clientHeight;
  }
}

const listRef = ref<InstanceType<typeof ElTable>>()
const listSelection = ref([])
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
    let params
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

const popTax = async () => {
  console.log("## 계산서 팝업");
  if (listSelection.value.length === 0) {
    util.alert("세금계산서를 발행할 매출 데이터를 선택하세요.");
    return;
  }
  // const targetList = listSelection.value.filter(item => item.taxIssueFlag === '미발행');
  // if(targetList.length === 0) {
  //   util.alert("미발행 데이터만 선택하세요.");
  //   return;
  // }
  // 발행 불가능한(이미 발행) 항목 제거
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
  const seqs = targetList.map(item => item.billSeq)
  console.log(seqs);
  const params = {
    seqs: seqs.join(','),
  }
  const res: any = await model.listTaxTarget(params);
  if(!util.checkResponse(res)) {
    return;
  }
  data.company = res.company;
  const list = res.taxTargetList;
  console.log(list);
  taxIssue.items = [];
  const writeDate = moment().format('YYYYMMDD');
  console.log(writeDate);
  for(const item of list) {
   const custCompany = item.custCompany;
   const contractList = item.contractList;
   const cntr = contractList[0];

   let dtlList = [];
   for(const contract of contractList) {
    dtlList.push({
      itemName: contract.bdName,
      supplyCost: contract.supplyPrice,
      tax: contract.vat,
    });
   }
   taxIssue.items.push({
    billSeq: item.billSeq,
    issueType: '정발행',
    taxType: '과세',
    chargeDirection: '정과금',
    writeDate,
    purposeType: '청구',
    custType: '사업자',
    custBizNo: custCompany.bizNo,  //custBizNo
    custTaxRgeId: '',
    custCompName: custCompany.compName, //custCompName
    custMgtKey: '',
    custCeoName: custCompany.ceoName,  //custCeoName
    custAddr: custCompany.compAddr,     //custCompAddr
    custBizItem: custCompany.bizItem, //custBizItem
    custBizType: custCompany.bizType,  //custBizType
    custContactName: cntr.taxMemName, //taxMemname
    custContactEmail: cntr.taxMemEmail, //taxMemEmail
    custContactTel: cntr.taxMemTel, //taxMemTel
    custContactHp: '',
    invoiceeSMSSendYN: false,
    supplyCostTotal: item.supplyPrice,
    taxTotal: item.vat,
    totalAmount: Number(item.supplyPrice) + Number(item.vat),
    taxIssueDtlList: dtlList,
   } as never);
  }
  

  
  // taxIssue.items = util.clone(list).map(item => {
  //   return {
  //     ...item,
  //     ...taxIssue.item,
  //     custBizNo: item.contract.compCntrNo,
  //     custCompName: item.custCompName,
  //     custCompAddr: item.bdName,
  //     supplyCostTotal: item.supplyPrice,
  //     taxTotal: item.vat,
  //     totalAmount: item.supplyPrice + item.vat,
  //     writeDate: moment().format('YYYYMMDD'),
  //   }
  // });

  taxIssue.visible = true;
}

async function clickSubmit() {
  let item = util.clone(data.item)

  if (data.session.level == User.level.rootadmin) {
    if ((item as any).company == 0) {
      util.alert('업체를 선택하세요')
      return
    }
  } else {
    (item as any).company = data.session.compSeq
  }

  if (item.building == 0) {
    util.alert('빌딩을 선택하세요')
    return
  }

  util.loading(true)

  item.user = util.getInt(item.user)
  item.company = util.getInt(item.company)
  item.building = util.getInt(item.building)
  item.type = util.getInt(item.type)
  item.checkdate = util.getInt(item.checkdate)

  item.contractstartdate = util.convertDBDate(item.contractstartdate)
  item.contractenddate = util.convertDBDate(item.contractenddate)

  item.contractprice = util.getInt(item.contractprice)
  item.contractday = util.getInt(item.contractday)

  item.status = util.getInt(item.status)

  if (item.id > 0) {
    await model.update(item)
  } else {
    await model.insert(item)
  }

  //util.info('등록되었습니다')

  await getItems(true)

  data.visible = false
  util.loading(false)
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
  items: []
})

const taxIssue = reactive({
  visible: false,
  billSeq: 0,
  taxSeq: 0,
  issueType: '정발행',
  taxType: '과세',
  chargeDirection: '정과금',
  writeDate: moment().format('YYYYMMDD'),
  purposeType: '영수',
  invoicerCorpNum: '',
  invoicerTaxRegID: '',
  invoicerCorpName: '',
  invoicerMgtKey: '',
  invoicerCEOName: '',
  invoicerAddr: '',
  invoicerBizClass: '',
  invoicerBizType: '',
  invoicerContactName: '',
  invoicerEmail: '',
  invoicerTEL: '',
  invoicerHP: '',
  invoicerSMSSendYN: false,
  custType: '사업자',
  custBizNo: '',  //custBizNo
  custTaxRgeId: '',
  custCompName: '', //custCompName
  custMgtKey: '',
  custCeoName: '',  //custCeoName
  custAddr: '',     //custCompAddr
  invoiceeBizClass: '', //custBizItem
  invoiceeBizType: '',  //custBizType
  invoiceeContactName1: '', //taxMemname
  invoiceeEmail1: '', //taxMemEmail
  custContactTel: '', //taxMemTel
  custContactHp: '',
  invoiceeSMSSendYN: false,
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
  items: [],
  issueTypes: [
    { id: '정발행', name: '정발행' },
    { id: '역발행', name: '역발행' },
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
})

const bulidingRef = ref<InstanceType<typeof ElTable>>()
const depositSelection = ref([])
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
  if(label === "수금처리" || label === "계산서" || label === "확인" || label === "수금액" || label === "수금일" || label === "수금방법") {
    return
  }
  console.log(label)
  data.index = index  
  deposit.item = util.clone(item)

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
async function clickIssueTaxInvoice() {
  console.log("## 세금계산서 발행 클릭");
  console.log("발행할 세금계산서 데이터:", taxIssue.items);
  console.log(taxIssue.items);
  if (taxIssue.items.length === 0) {
    util.alert("세금계산서를 발행할 매출 데이터를 선택하세요.");
    return;
  }
  for(const item of taxIssue.items) {
    //console.log(item);
    if(util.isEmpty(item.custBizNo)) {
      util.alert("공급받는자 사업자번호를 입력하세요.");
      return;
    }
    if(util.isEmpty(item.custCompName)) {
      util.alert("공급받는자 상호를 입력하세요.");
      return;
    }
    if(util.isEmpty(item.supplyCostTotal)) {
      util.alert("공급가액을 입력하세요.");
      return;
    }
    if(util.isEmpty(item.taxTotal)) {
      util.alert("세액을 입력하세요.");
      return;
    }
    if(util.isEmpty(item.totalAmount)) {
      util.alert("합계금액을 입력하세요.");
      return;
    }
  }
  const param = util.clone(data.company);
  param.taxIssueList = taxIssue.items;
  console.log(param);

  if(confirm("세금계산서를 발행하시겠습니까?")) {
    const res = await model.insertTaxBill(param);
    if (util.checkResponse(res)) {
      util.alert("세금계산서가 발행되었습니다.");
      await getItems(true); // Refresh the list after issuing
    } else {
      util.alert("세금계산서 발행에 실패했습니다.");
    }
    // util.alert("세금계산서 발행 기능은 API 연동이 필요합니다. 콘솔을 확인해주세요.");
    taxIssue.visible = false;
  }
  
  // API 호출 부분은 사용자께서 구현하실 부분입니다.
  // 예: const res = await TaxInvoiceAPI.issue(taxIssue.item);
  // if (util.checkResponse(res)) {
  //   util.alert("세금계산서가 발행되었습니다.");
  //   taxInvoice.visible = false;
  //   await getItems(true); // Refresh the list after issuing
  // } else {
  //   util.alert("세금계산서 발행에 실패했습니다.");
  // }
  // util.alert("세금계산서 발행 기능은 API 연동이 필요합니다. 콘솔을 확인해주세요.");
  // taxIssue.visible = false;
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
