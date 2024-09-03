<template>
  <Title title="건물 및 계약 관리" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>
      <el-input v-model="data.search.custCompany.compName" placeholder="고객명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />
      <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">고객번호</div>
      </template>
      <el-input v-model="data.search.compCntrNo" placeholder="고객번호" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">청구방법</div>
      </template>
      <el-select v-model="data.search.billType" placeholder="청구방법" size="small" style="margin-left: 5px; width: 100px">
        <el-option v-for="item in data.billingtypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자/영업자</div>
      </template>
      <el-input v-model="data.search.checkMemName" placeholder="점검자명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
      <el-input v-model="data.search.salesMemName" placeholder="영업자명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
      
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
    <!-- <el-descriptions-item>
      
    </el-descriptions-item> -->
    
    </el-descriptions>

    <!-- <el-date-picker v-model="data.search.startdate" type="date" size="small" style="width: 120px" format="YYYY.MM.DD" value-format="YYYY-MM-DD" />
    ~
    <el-date-picker v-model="data.search.enddate" type="date" size="small" style="width: 120px" format="YYYY.MM.DD" value-format="YYYY-MM-DD" /> -->
    <!-- <template #label>
        <div style="text-align: center">건물명</div>
      </template>
      <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keypress.enter.native="clickSearch" /> -->
    
    
    <!-- <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" /> -->
    

    <!-- <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button> -->

    <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="warning" @click="clickExcel" style="margin-right: -5px">엑셀</el-button>
      <el-button size="small" type="warning" @click="clickBill" style="margin-right: 20px">매출 실행</el-button>
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: -5px">삭제</el-button> -->
      <!-- <el-button size="small" type="success" @click="clickInsert">등록</el-button> -->
      <el-button size="small" type="success" @click="clickSingle">등록</el-button>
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
      <p style="float: center; font-weight: 700; font-size: 16px">매출액</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ util.money(data.status.money) }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ util.money(data.summary.totalPrice) }}</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">관리점수 현황</p>
      <!-- <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.score }}</p> -->
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.totalWeight }}</p>
    </div>
  </div>

  <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <el-table-column type="selection" v-model="data.item.cntrSeq" width="40" align="center" />
    <!-- <el-table-column width="60" align="right" label="순번">
      <template #default="scope">
        {{ scope.row.index+1 }}
      </template>
    </el-table-column> -->
    <el-table-column prop="compCntrNo" width="60" align="right" label="고객번호" />
    <el-table-column prop="building.bdName" label="건물명" align="left">
      <!-- <template #default="scope">
          {{ scope.row.building.bdName }}
      </template> -->
    </el-table-column>
    <el-table-column prop="custCompany.compName" label="고객명" align="left" />
    <el-table-column label="계약기간" align="center" width="160">
      <!-- <template #default="scope"> {{ util.viewDate(scope.row.contractstartdate) }} ~ {{ util.viewDate(scope.row.contractenddate) }} </template> -->
      <template #default="scope"> {{ util.viewDate(scope.row.cntrSdate) }} ~ {{ util.viewDate(scope.row.cntrEdate) }} </template>
    </el-table-column>
    <el-table-column label="계약용량" align="right" width="70">
      <template #default="scope">
        <!-- <span v-if="scope.row.status == 1">{{ scope.row.extra.building.totalweight }}</span> -->
        <span v-if="scope.row.cntrStat == '01'">{{ scope.row.building.totPower }}</span>
      </template>
    </el-table-column>
    <el-table-column label="관리점수" align="right" width="70">
      <template #default="scope">
        <!-- <span v-if="scope.row.status == 1">{{ scope.row.extra.building.score.toFixed(1) }}</span> -->
        <span v-if="scope.row.cntrStat == '01'">{{ Number(scope.row.building.weight).toFixed(1) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="계약금액" align="right" width="80">
      <!-- <template #default="scope"> {{ util.money(util.getInt(scope.row.supplyPrice) + util.getInt(scope.vat)) }} 원 </template> -->
      <template #default="scope"> {{ util.money(scope.row.totalPrice) }} 원 </template>
    </el-table-column>
    <el-table-column prop="cntrStatName" label="상태" align="center" width="50" />
    <el-table-column label="청구방법" align="center" width="60">
      <template #default="scope">
        <!-- {{ data.billingtypes[scope.row.billingtype].name }} -->
        {{ scope.row.billTypeName }}
      </template>
    </el-table-column>
    <el-table-column label="청구일" align="center" width="70">
      <template #default="scope">
        <span v-if="scope.row.billDate > 0">{{ scope.row.billDate }} 일</span>
      </template>
    </el-table-column>
    <el-table-column label="납부기한" align="center" width="70">
      <template #default="scope">
        <span v-if="scope.row.dueDate > 0">
          {{ scope.row.dueMonthName }} {{ scope.row.dueDate }}일
        </span>
      </template>
    </el-table-column>

    <el-table-column label="영업자명" align="center" width="60">
      <template #default="scope">
        <!-- {{ getUser(scope.row.salesuser).name }} -->
        {{ scope.row.salesMemName }}
      </template>
    </el-table-column>

    <el-table-column label="점검자명" align="center" width="60">
      <template #default="scope">
        <!-- {{ getUser(scope.row.user).name }} -->
        {{ scope.row.checkMemName }}
      </template>
    </el-table-column>

    <el-table-column label="점검자연락처" align="center" width="100">
      <template #default="scope">
        <!-- {{ getUser(scope.row.user).tel }} -->
        {{ scope.row.checkMember.memTel }}
      </template>
    </el-table-column>

    <!-- <el-table-column label="설비 관리" align="center" width="90">
      <template #default="scope">
        <el-button size="small" type="primary" @click="clickFacility(scope.row)">설비 관리</el-button>
      </template>
    </el-table-column> -->
  </el-table>

  <el-dialog v-model="data.visible" width="400px">
    <div style="margin-top: 20px" />
    <el-button size="large" type="success" @click="clickSingle">단건 등록</el-button>
    <el-button size="large" type="success" @click="clickMulti">일괄 등록</el-button>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
    </template>
  </el-dialog>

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
              <div style="flex: 1; text-align: right; gap: 5">
                <el-upload
                  class="upload"
                  :action="external.upload"
                  :headers="headers"
                  :show-file-list="true"
                  :on-success="handleFileSuccess"
                  :auto-upload="true"
                  :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
                  v-model:file-list="external.files"
                  :limit="1"
                >
                  <template #trigger>
                    <el-button type="success" style="margin-right: 10px"> 엑셀 등록 </el-button>
                  </template>
                  <el-button type="primary" @click="clickDownloadExcelExample"> 예제파일 다운로드 </el-button>
                </el-upload>
              </div>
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


  <!-- 계약정보 단건 등록 화면 -->
  <el-dialog v-model="data.single" width="800px">

    <y-table>
      <y-tr v-if="data.item.cntrSeq > 0">
        <y-th style="width: 120px">지킴이 계약번호</y-th>
        <y-td>
          {{ data.item.cntrSeq }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>고객명</y-th>
        <y-td>
          <span v-if="data.item.cntrSeq > 0">
            {{ data.item.custCompany.compName }}&nbsp;&nbsp;사업자번호: {{data.item.custCompany.bizNo}}
          </span>
          <div v-else>
            <el-autocomplete 
              v-model="data.item.custCompany.compName"
              :fetch-suggestions="compSearch"
              clearable
              class="inline-input w-50"
              value-key="compName"
              placeholder="업체명"
              @select="handleCustCompSelect"
              style="width: 300px"
            />
        
            <el-input type="hidden" v-model="data.item.custCompany.compSeq"></el-input>
            <!-- <el-input v-model="data.item.custCompany.bizNo"></el-input> -->
            &nbsp;&nbsp;<span v-if="data.item.custCompany.compSeq > 0">사업자번호: {{data.item.custCompany.bizNo}}</span>
            <br/><el-button size="small" type="primary" @click="showCompanyForm">고객/건물 추가</el-button>
          </div>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>건물명</y-th>
        <y-td>
          <span v-if="data.item.cntrSeq > 0">
            {{ data.item.building.bdName }}&nbsp;&nbsp;&nbsp;<span v-if="!util.isEmpty(data.item.building.bdBizNo)">사업자번호 : {{ data.item.building.bdBizNo }}</span>
          </span>
          <span v-else>
            <el-select v-model="data.item.building.bdSeq" size="small" placeholder="건물명" style="width: 250px" @change="changeBuilding">
              <el-option v-for="item in data.buildingList.filter((b) => {return b.cntrStat === '00'})" :key="item.bdSeq" :label="item.bdName" :value="item.bdSeq" />
            </el-select>
            &nbsp;&nbsp;&nbsp;<span v-if="!util.isEmpty(data.item.building.bdBizNo)">사업자번호 : {{ data.item.building.bdBizNo }}</span>
          </span>
          
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>계약형태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.cntrType">
            <el-radio-button size="small" value="01">안전관리</el-radio-button>
            <el-radio-button size="small" value="02">상주대행</el-radio-button>
            <el-radio-button size="small" value="10">유지보수</el-radio-button>
            <el-radio-button size="small" value="11">안전관리 + 유지보수</el-radio-button>
            <el-radio-button size="small" value="12">상주대행 + 유지보수</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>

      <y-tr v-if="data.item.cntrType != '10'">
        <y-th>한전 고객번호</y-th>
        <y-td>
          <el-input v-model="data.item.kepcoNo" />
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.cntrType != '10'">
        <y-th>안전공사 고객번호</y-th>
        <y-td>
          <el-input v-model="data.item.kescoNo" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>점검일</y-th>
        <y-td> 매월 <el-input v-model="data.item.companyno" style="width: 50px" /> 일 </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>건물관리자</y-th>
        <y-td>
          <el-input v-model="data.item.building.bdManager" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>건물관리자 연락처</y-th>
        <y-td>
          <el-input v-model="data.item.building.bdManagerTel" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>건물관리자 이메일</y-th>
        <y-td>
          <el-input v-model="data.item.manageremail" />
        </y-td>
      </y-tr> -->

      <y-tr>
        <y-th>계악일</y-th>
        <y-td>
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrSdate" format="YYYY.MM.DD" value-format="YYYYMMDD" /> ~
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrEdate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계약금액</y-th>
        <y-td>공급가 <el-input v-model.number="data.item.supplyPrice" style="width: 100px" @change="changeSupplyPrice" /> 원
          부가세 <el-input v-model.number="data.item.vat" disabled style="width: 100px" /> 원
          총액 <el-input v-model.number="data.item.totalPrice" disabled style="width: 100px" /> 원</y-td>
      </y-tr>
      <y-tr>
        <y-th>청구형태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.billType">
            <el-radio-button size="small" value="01">지로</el-radio-button>
            <el-radio-button size="small" value="02">계산서</el-radio-button>
            <el-radio-button size="small" value="03">카드</el-radio-button>
            <el-radio-button size="small" value="04">CMS</el-radio-button>
            <el-radio-button size="small" value="05">현금</el-radio-button>
          </el-radio-group>

          <!-- &nbsp;&nbsp;<el-checkbox v-model="data.item.vatFlagCheck" label="비과세" size="small" @click="vatFlagChanged" /> -->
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
      </y-tr>
      <y-tr>
        <y-th> 청구일 </y-th>
        <y-td> <el-input v-model="data.item.billDate" style="width: 50px" /> 일 </y-td>
      </y-tr>

      <y-tr>
        <y-th>
          <!--
          <span v-if="data.item.billingtype == 2">청구일</span>
          <span v-else>수금일</span>
          -->
          납부기한
        </y-th>
        <y-td>
          <el-radio-group v-model="data.item.dueMonth">
            <el-radio-button size="small" value="01">당월</el-radio-button>
            <el-radio-button size="small" value="02">차월</el-radio-button>
          </el-radio-group>
          &nbsp;&nbsp;&nbsp;&nbsp;
          <el-input v-model="data.item.dueDate" style="width: 50px" /> 일
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>계약담당자</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계약담당자 연락처</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemTel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계약담당자 이메일</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemEmail" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>정기점검일</y-th>
        <y-td>
          <el-date-picker v-model="data.item.lastdate" type="date" size="small" style="width: 120px" format="YYYY.MM.DD" value-format="YYYY-MM-DD" />
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.cntrStat">
            <el-radio-button size="small" value="01">진행</el-radio-button>
            <el-radio-button size="small" value="02">종료</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>점검 담당자</y-th>
        <y-td>
          <el-input type="hidden" v-model.number="data.item.checkMember.memSeq" />
          <el-input v-model="data.item.checkMember.memName" style="width:250px" readonly />
          <el-button size="small" @click="showMemSearch('check')">점검자변경</el-button>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>영업 담당자</y-th>
        <y-td>
          <el-input type="hidden" v-model.number="data.item.salesMemSeq" />
          <el-input v-model="data.item.salesMemName" style="width:250px" readonly />
          <el-button size="small" @click="showMemSearch('sales')">영업자변경</el-button>
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>특이사항</y-th>
        <y-td>
          <el-input v-model="data.item.remark" :rows="5" type="textarea" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmit"><span v-if="data.item.cntrSeq > 0">수정</span><span v-else>등록</span></el-button>
    </template>
  </el-dialog>
  <!-- 계약 단건 등록 화면 끝 -->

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

    <el-table :data="data.buildingList" border height="200" @row-click="clickUpdateBuilding" ref="buildingRef" @selection-change="changeListBuilding" v-if="data.item.custCompany.compSeq > 0">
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
          <el-input v-model="building.bdCeoName" v-bind:disabled="building.check"/>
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

  <!-- 매출 실행 다이얼로그 -->
  <el-dialog v-model="bill.visible" width="1200px">
    <y-table style="margin: 10px 0px">
      <y-tr>
        <y-th style="width: 90px">
          <el-select v-model.number="bill.durationtype" @change="calcPrice" size="small" style="margin-left: 5px; width: 80px">
            <el-option v-for="item in bill.durationtypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-th>
        <y-td v-if="bill.durationtype == 1">
          <el-select v-model.number="bill.month" @change="calcPrice" placeholder="개월" size="small" style="width: 100px">
            <el-option v-for="item in bill.months" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
        <y-th v-if="bill.durationtype == 1">기준월</y-th>
        <y-td v-if="bill.durationtype == 1">
          <el-radio-group v-model.number="bill.base" size="small">
            <el-radio-button value="-1">지난달</el-radio-button>
            <el-radio-button value="0">이번달</el-radio-button>
            <el-radio-button value="1">다음달</el-radio-button>
          </el-radio-group>
        </y-td>
        <y-td v-if="bill.durationtype == 2">
          <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 0px">
            <el-select v-model.number="bill.year" placeholder="년도" size="small" style="width: 80px">
              <el-option v-for="item in bill.years" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>

            <el-checkbox-group v-model="bill.durationmonth" size="small">
              <el-checkbox-button v-for="item in bill.durationmonths" :key="item.id" :value="item.id">
                {{ item.name }}
              </el-checkbox-button>
            </el-checkbox-group>
          </div>
        </y-td>
      </y-tr>
    </y-table>
    <el-table :data="bill.items" border :height="400" width="950px">
      <el-table-column prop="compCntrNo" label="고객번호" align="right" width="70" />
      <el-table-column label="건물/고객" align="center">
        <template #default="scope">
          <div style="float: left;margin-left: 5px;">[건물명] {{ scope.row.building.bdName }}</div>
          <div style="float: left;margin-left: 5px;">[고객명] {{ scope.row.custCompany.compName }}</div>
          <div style="float: left;margin-left: 5px;">[사업자번호] {{ scope.row.custCompany.bizNo }}</div>
        </template>
      </el-table-column>
      <!-- <el-table-column label="건물명" align="left">
        <template #default="scope">
          {{ scope.row.building.bdName }}
        </template>
      </el-table-column>
      <el-table-column label="고객명" align="left">
        <template #default="scope">
          {{ scope.row.custCompany.compName }}
        </template>
      </el-table-column>
      <el-table-column prop="custCompany.bizNo" label="사업자번호" align="center" width="100" />
      -->
      <el-table-column label="공급가액" align="center" width="90">
        <template #default="scope">
          <div style="display: flex"><el-input v-model.number="scope.row.supplyPrice" />&nbsp;원</div>
        </template>
      </el-table-column>
      <el-table-column label="부가세" align="center" width="90">
        <template #default="scope">
          <div style="display: flex"><el-input v-model.number="scope.row.vat" />&nbsp;원</div>
        </template>
      </el-table-column>
      <el-table-column label="합계금액" align="center" width="100">
        <template #default="scope"> {{ util.money(util.getInt(scope.row.supplyPrice) + util.getInt(scope.row.vat)) }} 원 </template>
      </el-table-column>
      <el-table-column label="청구방법" align="center" width="100">
        <template #default="scope">
          <el-select v-model="scope.row.billType" size="small" style="margin-left: 5px; width: 80px">
            <el-option v-for="item in bill.billTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="납부기한" align="center" width="140">
        <template #default="scope">
          <el-select v-model="scope.row.dueMonth" size="small" style="width: 60px">
            <el-option v-for="item in data.dueMonths" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <el-input v-model.number="scope.row.dueDate" style="width: 40px" />일
        </template>
      </el-table-column>
      <el-table-column label="청구일" align="center" width="80">
        <template #default="scope">
          <!-- <span v-if="scope.row.billDate > 0">{{ scope.row.billDate }} 일</span> -->
          <div style="display: flex"><el-input v-model.number="scope.row.billDate" />일</div>
        </template>
      </el-table-column>

      <el-table-column label="담당자" align="center" width="60">
        <template #default="scope">
          <!-- {{ getUser(scope.row.user).name }} -->
            {{ scope.row.taxMemName }}
        </template>
      </el-table-column>
      <el-table-column label="적요/비고" align="center" width="200">
        
        <template #default="scope">
          <span style="text-align: left;">
          적요 <el-input v-model="scope.row.summary" placeholder="적요" style="width:140px;"/><br/>
          비고 <el-input v-model="scope.row.info" placeholder="비고" style="width:140px;"/>
        </span>
        </template>
      
      </el-table-column>
      <!-- <el-table-column label="적요" align="center" width="200">
        <template #default="scope">
          <el-input v-model="scope.row.summary" />        
        </template>
      </el-table-column>
      <el-table-column label="비고" align="center" width="200">
        <template #default="scope">
          <el-input v-model="scope.row.info" />        
        </template>
      </el-table-column> -->
    </el-table>

    <template #footer>
      <el-button size="small" @click="bill.visible = false">취소</el-button>
      <el-button size="small" type="primary" @click="clickBillSubmit">매출 실행</el-button>
    </template>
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
    <y-table style="margin: 10px 0px">
      <y-tr>
        <y-th style="width: 80px">이름</y-th>
        <y-td>
          {{ data.item.checkMember.memName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>소속</y-th>
        <y-td>
          
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.checkMember.memTel }}
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" type="primary" @click="clickInspector">담당자 변경</el-button>
      <el-button size="small" type="success" v-if="data.inspectorchange" @click="clickInspectorSave">저장</el-button>
      <el-button size="small" @click="clickCancelInspector">닫기</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleInspectors" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-input v-model="data.member.memName" placeholder="직원명을 입력하세요." style="width: 250px" @keyup.enter.native="searchMember(true)" />
      <el-button size="small" class="filter-item" style="margin-right: 20px;" type="primary" @click="searchMember(true)">검색</el-button>
      <el-input type="hidden" v-model="data.memRoleType"/>
    </div>
    <!-- <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef" @current-change="changeInspectorList" style="height: 600px" v-infinite="getInspectors"> -->
    <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef" @row-click="clickSubmitInspector" style="height: 600px" v-infinite="searchMember">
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
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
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

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = Customer

const item = {
  cntrSeq: 0,
  number: 0,
  kepcoNo: '',
  kescoNo: '',
  // type: Customer.type.outsourcing,
  // checkdate: 1,  //점검일 사용 안함. 
  // checkMemSeq: 0,
  // checkMemName: '',
  // checkMemTel: '',
  // checkMemEmail: '',
  cntrSdate: null,
  cntrEdate: null,
  supplyPrice: null,
  vat: null,
  totalPrice: 0,
  cntrType: '01',
  billDate: 1,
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
  building: {
    bdSeq: null,
    bdName: '',
  },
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
  bdAccntStaff: '',
  bdAccntStaffTel: '',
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
  // page: 1,
  // pagesize: 50,
  item: util.clone(item),
  visible: false, //
  single: false,  //계약 단건 등록 창
  dialog_company: false, //
  multi: false, 
  visibleFacility: false,
  visibleBusiness: false,
  visibleInspector: false,
  visibleInspectors: false,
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
  dueMonths: [
    {id: '', name: '선택'},
    {id: '01', name: '당월'},
    {id: '02', name: '차월'},
  ],
  building: {
    bdBizNo: '',
  },
  inspectorchange: false,
})



async function clickSearch() {
  console.log("clickSearch")
  await getItems(true)
}

function clickInspectorSearch() {
  searchMember(true)
}

async function initData() {
  let res = await Customer.init()
  console.log(res)
  let result = res.result;
  if(result.code === 1) {
    data.company = res.company;
    data.summary = res.summary;
    data.memberList = res.memberList;
    data.customerList = res.customerList;
    // console.log("고객목록::")
    // console.log(data.customerList)
    //data.customerList = [{compSeq: 0, compName: ''}, ...res.customerList]
  }
  // if (res.companys == null) {
  //   res.companys = []
  // }

  // if (res.users == null) {
  //   res.users = []
  // }

  // let companys = res.companys.map(item => item.extra.company)

  // data.companys = [{ id: 0, name: ' ' }, ...companys]

  // data.users = [{ id: 0, name: ' ' }, ...res.users]
  data.memberList = [{memSeq: 0, memName: ''}, ...res.memberList]

  // res.score = res.score.toFixed(1)
  // data.status = res

  // if (res.departments == null) {
  //   res.departments = []
  // }

  // data.departments = [{ id: 0, name: ' ' }, ...res.departments]
}

//계약목록 가져오기
async function getItems(reset) {
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  }

  // let res = await model.find({
  //   name: data.search.text,
  //   page: data.page,
  //   pagesize: data.pagesize,
  //   company: data.session.company,
  //   building: data.search.building,
  //   billingtype: data.search.billingtype,
  //   status: data.search.status,
  //   startdate: data.search.startdate,
  //   enddate: data.search.enddate,
  //   orderby: 'b_name',
  // })

  // let res = await model.getContractList({
  //   page: data.page,
  // })
  data.search.page = data.page
  const res = await model.getContractList(data.search)

  const result = res.result;
  if(result.code != 1) {
    util.alert(result.msg)
    return;
  }

  const contractList = res.contractList;
  

  let items = []

  for (let i = 0; i < contractList.length; i++) {
    let item = contractList[i]

    item.index = (data.page.pageNo - 1) * data.page.pageSize + i
    items.push(item)

    // data.items.push(item)
  }

  // data.total = res.total
  // data.items = data.items.concat(items)
  if(reset === true) {
    data.items = items
  } else {
    data.items.push(...items)
  }
  
  

  data.page.pageNo++
}

const clickExcel = () => {
  let url = `/api/v1/download/contract/excel?${util.objectToQueryString(data.search)}`
  let filename = `건물계약목록-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}


async function selectCustomer() {
  const res = await Customercompanylist.selectCustomer({
    compSeq: data.item.custCompany.compSeq
  })
  console.log(res)
  const result = res.result
  if(result.code != 1) {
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
  if(util.isEmpty(bizNo) || util.isEmpty(bizNo.trim().replaceAll("-", ""))) {
    util.alert("사업자번호를 입력하세요.")
    return
  }
  const res = await Customercompanylist.listCustomer({bizNo});
  console.log(res)
  const result = res.result
  if(util.checkResult(result)) {
    if(res.customerList.length > 0) {
      util.alert("중복된 사업자번호입니다.")
      data.item.custCompany.bizNo = ""
      return
    }
  }
  
}

const compSearch = (str: string, cb: any) => {
  const result = str ? data.customerList.filter(createFilter(str)) : data.customerList
  cb(result)
}
const createFilter = (queryString: string) => {
  return (comp) => {
    return (
      comp.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0
    )
  }
}

const handleCustCompSelect = (company) => {
  // console.log("@@handleCustCompSelect::" + company)
  data.item.custCompany = company
  selectCustomer()
}

/**
 * 고객사/건물 추가 화면 데이터 맵핑
 */
function showCompanyForm() {
  console.log(data.item)
  const custCompSeq = data.item.custCompany.compSeq
  if(custCompSeq == 0) {
    console.log("신규 고객사")
    data.item.custCompany = util.clone(company)
  } else {
    console.log("고객사 있음")
    selectCustomer()
  }
  // data.item = util.clone(company)
  // CompanyFormDialog.value?.readData(company);
  data.dialog_company = true
  // data.single = false
  // data.visible = false
}

/**
 * 영업자별 건물 계약 목록
 * @param salesMemSeq 
 */
async function getBusiness(salesMemSeq: number) {
  console.log("영업자 클릭 => " + salesMemSeq)
  if(salesMemSeq > 0) {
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
 * @param reset 
 */
const showMemSearch = async (type:string, reset: boolean) => {
  searchMember(reset)
  data.memRoleType = type;
  data.visibleInspectors = true
}

const searchMember = async (reset: boolean) => {
  if(reset === true) {
    data.member.page = {
      pageNo: 1,
      pageSize: 50,
    }
  }

  const res = await Extra.usersearch({
    memName: data.member.memName,
    page: data.member.page
  })
  console.log(res)
  const result = res.result
  if(util.checkResult(result)) {
    const page = res.page
    const memList = res.memberList

    if(reset === true) {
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
}


//직원 검색 팝업
// async function getInspectors(reset) {
//   if (reset == true) {
//     data.inspectorpage = 1
//     data.inspectors = []
//   }

//   let res = await Extra.usersearch({
//     name: data.searchInspector.text,
//     page: data.inspectorpage,
//     pagesize: data.inspectorpagesize,
//     company: data.session.company,
//     approval: 3,
//     status: 1,
//     orderby: 'u_id desc',
//   })

//   if (res.items == null) {
//     res.items = []
//   }

//   let items = []

//   for (let i = 0; i < res.items.length; i++) {
//     let item = res.items[i]
//     item.index = i + 1
//     items.push(item)
//   }

//   data.inspectorTotal = res.total
//   data.inspectors = data.inspectors.concat(items)

//   data.inspectorpage++
// }

async function clickSingle() {
  console.log("@@clickSingle")
  console.log(item)
  data.item = util.clone(item)

  // data.buildings = [{ bdSeq: 0, bdName: ' ' }]
  data.single = true
  data.visible = false
  data.dialog_company = false
}

function clickMulti() {
  data.multi = true
  data.visible = false
  data.dialog_company = false
}

function clickInsert() {
  data.visible = true
  data.dialog_company = false
}

/**
 * 테이블 row 클릭시 계약상세 또는 담당자 레이어 팝업
 * @param item 계약데이터
 * @param index row정보
 */
async function clickUpdate(item, index) {

  console.log(item)
  // console.log(index.no)
  if (index == null) {
    return
  }
  const no = index.no
  const label = index.label
  console.log(no + ", " + label)
  
  if (no == 0 || label === "설비 관리") {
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

  // if (no == 15) {
  //   return
  // }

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

  if (item.usevat == 1) {
    item.usevat = true
  } else {
    item.usevat = false
  }

  data.item = util.clone(item)

  let res = await User.get(item.checkMemSeq)
  const result = res.result
  if(util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
    return
  } else if(result.code != 1) {
    util.alert(result.msg)
    return
  }
  const member = res.member
  if (member != null) {
    data.inspect = member
  } else {
    data.inspect = util.clone(user)
  }
  console.log(res)

  data.single = true
}

function clickInspector() {
  searchMember(true)
  data.visibleInspectors = true
}

//화면 로딩시 계약 요약정보와 건물계약 리스트 불러옴
onMounted(async () => {
  data.session = store.getters['getUser']

  util.loading(true)

  await initData()
  await getItems(true)

  data.visible = false
  util.loading(false)
})

function clickCancel() {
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
const listSelection = ref([])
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
  if(data.memRoleType === "sales") {
    data.item.salesMemSeq = data.dummyInspector.memSeq;
    data.item.salesMemName = data.dummyInspector.memName;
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
    if(result.code === 1) {
      util.alert('저장 되었습니다')
      
    } else {
      util.alert(result.msg)
    }
  } else {
    item.company = data.session.compSeq
    const res = await Company.insert(param)
    // console.log(res)
    const result = res.result
    if(result.code === 1) {
      data.item.custCompany.compSeq = res.compSeq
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

async function clickSubmit() {
  let item = util.clone(data.item)
  console.log("@@clickSubmit: 계약 등록")
  console.log(item)

  const cntrSeq = item.cntrSeq
  const bdSeq = item.building.bdSeq
  const cntrType = item.cntrType
  const cntrStat = item.cntrStat
  const kepcoNo = item.kepcoNo
  const kescoNo = item.kescoNo
  // const bdManager = item.bdManager
  // const bdManagerTel = item.bdManagerTel
  const checkMemSeq = item.checkMember.memSeq
  const checkMemName = item.checkMember.memName
  const taxMemName = item.taxMemName
  const taxMemTel = item.taxMemTel
  const taxMemEmail = item.taxMemEmail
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

  const params = {
    cntrSeq,
    bdSeq,
    cntrType,
    cntrStat,
    kepcoNo,
    kescoNo,
    checkMemSeq,
    checkMemName,
    salesMemSeq,
    salesMemName,
    taxMemName,
    taxMemTel,
    taxMemEmail,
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
  }

  // if (data.session.level == User.level.rootadmin) {
  //   if (item.company == 0) {
  //     util.alert('업체를 선택하세요')
  //     return
  //   }
  // } else {
  //   item.company = data.session.company
  // }
  if(util.isEmpty(cntrSeq) || cntrSeq == 0) {
    if (bdSeq === 0) {
      util.alert('건물을 선택하세요')
      return
    }
    if (supplyPrice === 0) {
      util.alert("공급가를 입력하세요.")
      return
    }
    if(util.isEmpty(cntrSdate)) {
      util.alert("계약시작일을 선택하세요.")
      return
    }
    if(util.isEmpty(taxMemName)) {
      util.alert("계약담당자를 입력하세요.")
      return
    }
    if(util.isEmpty(checkMemSeq)) {
      util.alert("점검자를 선택하세요.")
      return
    }

  }
  
  util.loading(true)

  // // item.user = util.getInt(item.user)
  // item.memSeq = data.member.memSeq
  // item.company = util.getInt(item.company)
  // item.building = util.getInt(item.building)
  // item.type = util.getInt(item.type)
  // item.billingtype = util.getInt(item.billingtype)
  // item.checkdate = util.getInt(item.checkdate)
  // item.number = util.getInt(item.number)

  // item.contractstartdate = util.convertDBDate(item.contractstartdate)
  // item.contractenddate = util.convertDBDate(item.contractenddate)

  // item.lastdate = util.convertDBDate(item.lastdate)

  // item.contractprice = util.getInt(item.contractprice)
  // item.contractday = util.getInt(item.contractday)
  // item.contracttype = util.getInt(item.contracttype)

  // if (item.billingtype == 5) {
  //   if (item.usevat == true) {
  //     item.usevat = 1
  //   } else {
  //     item.usevat = 0
  //   }
  // } else {
  //   item.usevat = 1
  // }
  // item.status = util.getInt(item.status)

  // if ((item.kepconumber != '' || item.kesconumber != '') && item.contracttype != 2) {
  //   let res = await model.find({})

  //   let flag = true
  //   let flag2 = true

  //   for (let i = 0; i < res.items.length; i++) {
  //     let d = res.items[i]

  //     if (d.kepconumber == item.kepconumber) {
  //       if (item.id > 0) {
  //         if (d.id != item.id) {
  //           flag = false
  //           break
  //         }
  //       } else {
  //         flag = false
  //         break
  //       }
  //     }

  //     if (d.kesconumber == item.kesconumber) {
  //       if (item.id > 0) {
  //         if (d.id != item.id) {
  //           flag2 = false
  //           break
  //         }
  //       } else {
  //         flag2 = false
  //         break
  //       }
  //     }
  //   }

  //   if (flag == false) {
  //     util.alert('이미 등록된 한전 고객번호입니다')
  //     util.loading(false)
  //     return
  //   }

  //   if (flag2 == false) {
  //     util.alert('이미 등록된 안전공사 고객번호입니다')
  //     util.loading(false)
  //     return
  //   }
  // }
  util.loading(false)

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
  if(util.checkResult(result)) {
    util.alert("저장 되었습니다.")
    await getItems(true)
    data.single = false
    data.visible = false
    data.dialog_company = false
  }

  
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
  router.push(`/management/facility/${item.extra.building.id}`)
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
  if(util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
    return
  } else if(result.code != 1) {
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
  years: [
    { id: 2020, name: '2020' },
    { id: 2021, name: '2021' },
    { id: 2022, name: '2022' },
    { id: 2023, name: '2023' },
    { id: 2024, name: '2024' },
    { id: 2025, name: '2025' },
  ],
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

//매출실행용 데이터 셋업
async function clickBill() {
  if (listSelection.value.length == 0) {
    // util.alert('매출 실행 대상을 선택하세요')
    // return
    if(confirm("검색된 전체 건에 대해 매출실행을 합니다.")) {
      util.loading(true);
      await makeBillAll();
      util.loading(false);
      return;
    }
  }

  bill.durationtype = 1
  bill.base = 0
  bill.month = 1
  bill.year = new Date().getFullYear()
  bill.durationmonth = []
  // console.log(bill.items)
  console.log(listSelection.value)
  console.log(data.company);

  bill.items = util.clone(listSelection.value)
  bill.oldItems = util.clone(bill.items)  //공급가 등 초기값 저장용

  for (let i = 0; i < bill.items.length; i++) {
    console.log(bill.items[i])
    const dueDate = bill.items[i].dueDate
    const billDate = bill.items[i].billDate
    const dueMonth = bill.items[i].dueMonth
    console.log(`billDate:: ${billDate}, dueMonth:: ${dueMonth}, dueDate:: ${dueDate}`)
    //계약정보의 청구일, 납부기한이 없으면 매출실행이 안되도록 처리
    // if(util.isEmpty(billDate) || util.isEmpty(dueMonth) || util.isEmpty(dueDate)) {
    //   util.alert(`청구일, 납부기한 값이 없는 계약 건은 매출 실행을 할 수 없습니다.`)
    //   return
    // }
    bill.items[i].title = ''
    bill.items[i].remark = ''
    bill.items[i].summary = data.company.billRemark;
  }

  console.log(bill.items)

  bill.visible = true
}

//검색된 모든 데이터를 매출실행
const makeBillAll = async () => {
  data.search.page = {
    pageNo: 1,
    pageSize: -1,
  }
  const res = await model.getContractList(data.search);
  if(util.checkResponse(res)) {
    const contractList = res.contractList;

    bill.durationtype = 1
    bill.base = 0
    bill.month = 1
    bill.year = new Date().getFullYear()
    bill.durationmonth = []
    // console.log(bill.items)
    // console.log(listSelection.value)
    // console.log(data.company);

    bill.items = util.clone(contractList)
    bill.oldItems = util.clone(bill.items)  //공급가 등 초기값 저장용

    for (let i = 0; i < bill.items.length; i++) {
      console.log(bill.items[i])
      const dueDate = bill.items[i].dueDate
      const billDate = bill.items[i].billDate
      const dueMonth = bill.items[i].dueMonth
      console.log(`billDate:: ${billDate}, dueMonth:: ${dueMonth}, dueDate:: ${dueDate}`)
      //계약정보의 청구일, 납부기한이 없으면 매출실행이 안되도록 처리
      // if(util.isEmpty(billDate) || util.isEmpty(dueMonth) || util.isEmpty(dueDate)) {
      //   util.alert(`청구일, 납부기한 값이 없는 계약 건은 매출 실행을 할 수 없습니다.`)
      //   return
      // }
      bill.items[i].title = ''
      bill.items[i].remark = ''
      bill.items[i].summary = data.company.billRemark;
    }

    console.log(bill.items)

    bill.visible = true
  }
}

const calcPrice = () => {
  console.log("기간 변경:: " + bill.month + "개월");
  console.log(bill.durationtype)
  console.log(bill.items)
  for(let i = 0; i < bill.items.length; i++) {
    const orgValue = bill.oldItems[i]
    let value = bill.items[i]
    switch(bill.durationtype) {
      case 1: //기간별
        value.supplyPrice = orgValue.supplyPrice * bill.month
        value.vat = orgValue.vat * bill.month
        break;
      case 2:
        value.supplyPrice = orgValue.supplyPrice
        value.vat = orgValue.vat
        break;
    }
    
  }
}

/**
 * 매출 실행 처리
 */
async function clickBillSubmit() {
  if (bill.items.length == 0) {
    return
  }
  console.log(bill.items)
  for(const item of bill.items) {
    const vatFlag = item.vatFlag;
    
    const cntrSeq = item.cntrSeq
    let supplyPrice = item.supplyPrice;   //소매매출(vatFlag=03)일 경우 공급가에 vat를 포함하고 vat을 0으로 한다
    let vat = item.vat
    const billType = item.billType
    let cBillDate = item.billDate
    const cDueMonth = item.dueMonth
    let cDueDate = item.dueDate
    
    //계약정보의 청구일, 납부기한이 없으면 매출실행이 안되도록 처리
    if(util.isEmpty(cBillDate) || util.isEmpty(cDueMonth) || util.isEmpty(cDueDate)) {
      util.alert(`청구일, 납부기한 값이 없으면 매출 실행을 할 수 없습니다. 내용을 확인하세요.`)
      util.loading(false)
      return
    }
  }
  util.confirm('매출 실행 하시겠습니까', async function () {
    util.loading(true)

    let ids = []
    let prices = []
    let vats = []
    let remarks = []
    // for (let i = 0; i < bill.items.length; i++) {
    //   let value = bill.items[i]

    //   ids.push(value.extra.building.id)
    //   prices.push(util.getInt(value.contractprice))
    //   vats.push(util.getInt(value.contractvat))
    //   remarks.push(encodeURIComponent(value.remark))
    // }
    let months = []
    let billSmonth, billEmonth, summary
    let billCnt = 1
    if(bill.durationtype === 1) {
      //기간별: billCnt 1
      const base = bill.base  //-1, 0, 1
      // const month = bill.month
      let now = new Date();
      now.setMonth(now.getMonth() + base)
      console.log("base 적용: " + now.getMonth())
      let year = now.getFullYear()
      let month = "" + (now.getMonth()+1)
      
      if(month.length == 1) {
        month = "0" + month
        billEmonth = year + month
      }
      summary = year + "년 " + month + "월"
      billSmonth = now.getFullYear() + month
      if(bill.month === 1) {
        summary += "분"
      } else {
        summary += "~"
        now.setMonth(now.getMonth() + (bill.month-1))
        if(year < now.getFullYear()) {
          summary += now.getFullYear() + "년 "
        }
        month = "" + (now.getMonth()+1)

        if(month.length == 1) {
          month = "0" + month
        }
        billEmonth = now.getFullYear() + month
        summary += month + "월분"
      }
      console.log({billSmonth, billEmonth, summary});
      months.push({billSmonth, billEmonth, summary})
    } else {
      //지정월: billCnt = bill.durationmonth
      const year = bill.year
      console.log("지정월 year::" + year);
      const durMonth = bill.durationmonth
      for(let i = 0; i < durMonth.length; i++) {
        const month = durMonth[i]
        console.log("지정월 month:: " + month);
        //const month = durMonth[i] < 10 ? "0" + durMonth[i] : "" + durMonth[i]
        billSmonth = year + (month < 10 ? "0" + month : "" + month)
        billEmonth = billSmonth

        console.log("billSmonth:: " + billSmonth)

        summary = year + "년 " + month + "월분"
        months.push({billSmonth, billEmonth, summary})
      }
      // summary = summary + item.summary;
      // months.push({billSmonth, billEmonth, summary})
    }

    // console.log("@@ 매출실행 처리")
    // console.log(bill)
    let isErr = false;
    let billList = []
    for(const item of bill.items) {
      const vatFlag = item.vatFlag;
      
      const cntrSeq = item.cntrSeq
      let supplyPrice = item.supplyPrice;   //소매매출(vatFlag=03)일 경우 공급가에 vat를 포함하고 vat을 0으로 한다
      let vat = item.vat
      const billType = item.billType
      let cBillDate = item.billDate
      const cDueMonth = item.dueMonth
      let cDueDate = item.dueDate
      const billSummary = item.summary;

      //계약정보의 청구일, 납부기한이 없으면 매출실행이 안되도록 처리
      if(util.isEmpty(cBillDate) || util.isEmpty(cDueMonth) || util.isEmpty(cDueDate)) {
        util.alert(`청구일, 납부기한 값이 없으면 매출 실행을 할 수 없습니다. 계약 정보를 확인하세요.`)
        util.loading(false)
        return
      }

      let billDate = null, dueDate = null    //청구일, 납부기한

      

      if(util.isEmpty(billType)) {
        util.alert("청구방법을 선택하세요.")
        isErr = true
      }
      if(util.isEmpty(supplyPrice)) {
        util.alert("공급가를 입력하세요.")
        isErr = true
      }
      if(vat === "") {
        util.alert("부가세를 입력하세요.")
        isErr = true
      }
      if(isErr) {
        util.loading(false)
        return
      }
      console
      for(const mdata of months) {
        if(!util.isEmpty(cBillDate)) {
          //청구일 -> 현재월의 날 아님. 청구시작월 + 청구일
          cBillDate = cBillDate < 10 ? "0" + cBillDate : "" + cBillDate
          billDate = mdata.billSmonth + cBillDate
        }
        if(!util.isEmpty(cDueMonth) && !util.isEmpty(cDueDate)) {
          //당월, 차월 -> 납부기한월 증가 기준
          const addMonth = cDueMonth == "01" ? 0 : 1
          cDueDate = cDueDate < 10 ? "0" + cDueDate : "" + cDueDate
          console.log("mdata.billEmonth::" + mdata.billEmonth);
          //billEmonth기준으로 납부기한을 잡는다
          dueDate = util.stringToDate(mdata.billEmonth)
          dueDate.setMonth(dueDate.getMonth() + addMonth)
          dueDate = dueDate.format("yyyyMM") + cDueDate
          
        }
        billList.push({
          "billSmonth" : mdata.billSmonth,
          "billEmonth" : mdata.billEmonth,
          "summary" : mdata.summary + " " + billSummary,
          cntrSeq,
          billType,
          supplyPrice,
          vat,
          billDate,
          dueDate,
          remark: item.info
        })
      }
    }
    // console.log("@@ 바인딩 후::")
    // console.log(billList)
    // util.loading(false);
    // return

    const res = await Extra.createBill(billList)
    util.loading(false)
    if(util.checkResponse(res)) {
      util.alert('매출 실행되었습니다')
      bill.visible = false
    }
  })
}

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
  util.loading(true)

  let item = util.clone(data.item)

  // item.checkMemSeq = data.item.checkMember

  const params = {
    cntrSeq: item.cntrSeq,
    checkMemSeq: item.checkMember.memSeq,
    checkMemName: item.checkMember.memName,
    salesMemSeq: item.salesMemSeq,
    salesMemName: item.salesMemName,
  }

  console.log(params)

  await model.update(params)

  await getItems(true)

  // data.visibleInspector = false
  // data.inspect = util.clone(user)
  util.loading(false)
}
const vatFlagClicked = () => {
  console.log("@@vatFlagClicked::" + data.item.vatFlag);
  data.item.oldVatFlag = data.item.vatFlag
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

  //이전 선택 값이 소매매출이었으면서 과세/비과세 선택시 총액을 공급가로 옮겨놓고 시작
  if(data.item.oldVatFlag === "03" && data.item.vatFlag != "03") {
    data.item.supplyPrice = data.item.totalPrice
  }

  switch(data.item.vatFlag) {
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
  
  console.log("@@changeSupplyPrice::" + isChecked)
  if(isChecked) {
    data.item.vat = 0
    data.item.vatPrice = supplyPrice
  } else {
    data.item.vat = supplyPrice / 10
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
  if(!building.checkpost) {
    building.rcvZipcode = building.bdZipcode
    building.rcvAddr = building.bdAddr
    building.rcvAddrDtl = building.bdAddrDtl
    // building.rcvName = util.isEmpty(building.rcvName) ? building.bdAccntStaff : building.rcvName
    // building.rcvTel = util.isEmpty(building.rcvTel) ? building.bdAccntStaffTel : building.rcvTel
  } else {
    building.rcvZipcode = ''
    building.rcvAddr = ''
    building.rcvAddrDtl = ''
    // building.rcvName = ''
    // building.rcvTel = ''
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
