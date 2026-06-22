<template>
  <Title title="매출 실행" />

  <div class="filter-toolbar">
    <el-input size="small" v-model="data.search.custCompany.compName" placeholder="고객명" clearable style="width:110px" @keyup.enter="handleEnterKey" />
    <el-input size="small" v-model="data.search.building.bdName" placeholder="건물명" clearable style="width:110px" @keyup.enter="handleEnterKey" />
    <el-input size="small" v-model="data.search.compCntrNo" placeholder="업체관리코드" clearable style="width:120px" @keyup.enter="handleEnterKey" />
    <el-select size="small" v-model="data.search.checkMemSeq" placeholder="점검자" filterable clearable style="width:100px">
      <el-option v-for="item in data.checkMemberSelectList" :key="item.memSeq" :label="item.memName" :value="item.memSeq" />
    </el-select>
    <el-select size="small" v-model="data.search.billTarget" placeholder="청구단위" clearable style="width:90px">
      <el-option v-for="item in data.groupTypes" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
    <el-select size="small" v-model="data.search.vatFlag" placeholder="과세유형" clearable style="width:90px">
      <el-option v-for="item in data.vatFlags" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
    <el-radio-group v-model="data.search.billFlag" size="small">
      <el-radio value="">전체</el-radio>
      <el-radio value="01">실행</el-radio>
      <el-radio value="02">미실행</el-radio>
    </el-radio-group>
    <div class="flt-actions">
      <button class="btn-reset" @click="resetSearch">초기화</button>
      <el-button size="small" type="primary" @click="clickSearch('버튼')">검색</el-button>
      <el-button v-if="canWrite" size="small" type="warning" @click="showBillGroupForm">일괄청구설정</el-button>
      <el-button v-if="canWrite" size="small" type="warning" @click="clickBill">매출 실행</el-button>
    </div>
  </div>

  <div class="page-card">
    <div class="page-card-bar">
      <span class="page-result-count">매출실행 <strong>{{ data.total }}</strong>건</span>
    </div>
    <div class="wrapper">
      <div class="table-wrapper">
        <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems"
          class="page-table"
          :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
          :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'36px', padding:'0 8px', boxSizing:'border-box' }">
    <el-table-column type="selection" v-model="data.item.cntrSeq" width="40" align="center" />
    <!-- <el-table-column prop="compCntrNo" width="80" align="right" label="고객번호" /> -->
    <el-table-column label="업체관리코드" width="70" align="right">
      <template #default="scope">
        <el-tooltip v-if="scope.row.billTarget == '02'" placement="top" :content="scope.row.cntrNoList">
          {{ scope.row.compCntrNo }} 
        </el-tooltip>
        <span v-if="scope.row.billTarget != '02'">{{ scope.row.compCntrNo }}</span>
        
      </template>
    </el-table-column>
    <el-table-column prop="building.bdName" label="건물명/청구명" align="left" />
    <el-table-column prop="custCompany.compName" label="고객명" align="left" />
    <el-table-column prop="billTargetName" label="청구단위" align="center" width="80" />
    <el-table-column prop="billFlag" label="매출실행" align="center" width="80" />
    <el-table-column prop="taxFlagName" label="계산서발행" align="center" width="80" />
    <el-table-column prop="vatFlagName" label="과세유형" align="center" width="80" />
    <el-table-column label="공급가" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.supplyPrice) }} 원 </template>
    </el-table-column>
    <el-table-column label="부가세" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.vat) }} 원 </template>
    </el-table-column>
    <el-table-column label="합계금액" align="right" width="80">
      <!-- <template #default="scope"> {{ util.money(util.getInt(scope.row.supplyPrice) + util.getInt(scope.vat)) }} 원 </template> -->
      <template #default="scope"> {{ util.money(scope.row.totalPrice) }} 원 </template>
    </el-table-column>
    <el-table-column prop="billTypeName" label="청구방법" align="center" width="80" />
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
        </el-table>
      </div>
    </div>
  </div>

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
        <y-th v-if="bill.durationtype == 1">기준월(시작월)</y-th>
        <y-td v-if="bill.durationtype == 1">
          <el-select v-model.number="bill.year" placeholder="년도" size="small" style="width: 80px">
            <el-option v-for="item in bill.years" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <el-select v-model.number="bill.startMonth" placeholder="월" size="small" style="width: 80px">
            <el-option v-for="item in bill.durationmonths" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
          <!-- <el-radio-group v-model.number="bill.base" size="small">
            <el-radio-button value="-1">지난달</el-radio-button>
            <el-radio-button value="0">이번달</el-radio-button>
            <el-radio-button value="1">다음달</el-radio-button>
          </el-radio-group> -->
        </y-td>
        <y-th v-if="bill.durationtype == 1">
          청구월
        </y-th>
        <y-td v-if="bill.durationtype == 1">
          <el-select v-model.number="bill.billMonth" placeholder="월" size="small" style="width: 80px">
            <el-option v-for="item in bill.durationmonths" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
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
    <!-- <span style="color: blue;">CMS는 익일 기준으로 출금요청이 됩니다.</span> -->
    <el-table :data="bill.items" border width="100%" @selection-change="checkContract">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="compCntrNo" label="업체관리코드" align="right" width="70" />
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

      <!-- <el-table-column label="담당자" align="center" width="60">
        <template #default="scope">
            {{ scope.row.taxMemName }}
        </template>
      </el-table-column> -->
      <el-table-column label="적요/비고" align="center" width="200">
        
        <template #default="scope">
          <span style="text-align: left;">
          적요 <el-input v-model="scope.row.summary" placeholder="적요" style="width:140px;"/><br/>
          비고 <el-input v-model="scope.row.remark" placeholder="비고" style="width:140px;"/>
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
    <el-button size="small" type="warning" @click="removeBillTarget">삭제</el-button>

    <template #footer>
      <el-button size="small" @click="bill.visible = false">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickBillSubmit">매출 실행</el-button>
    </template>
  </el-dialog>
  <!-- 매출 실행 다이얼로그 끝 -->

  <!-- 일괄 청구 설정 시작 -->
  <el-dialog v-model="data.visibleBillGroup" width="650px">
    <Title title="일괄 청구 대상" />
    <el-table :data="bill.items" border width="100%" @selection-change="checkContract">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="cntrSeq" label="지킴이코드" align="right" width="70" />
      <el-table-column label="건물/고객" align="center">
        <template #default="scope">
          <div style="float: left;margin-left: 5px; display: block;">[건물명] {{ scope.row.building.bdName }}</div>
          <div style="float: left;margin-left: 5px; display: block;">[고객명] {{ scope.row.custCompany.compName }}</div>
          <div style="float: left;margin-left: 5px; display: block;">[사업자번호] {{ scope.row.custCompany.bizNo }}</div>
        </template>
      </el-table-column>
      <el-table-column label="공급가액" align="center" width="90">
        <template #default="scope">
          {{ util.money(scope.row.supplyPrice) }} 원
        </template>
      </el-table-column>
      <el-table-column label="부가세" align="center" width="90">
        <template #default="scope">
          {{ util.money(scope.row.vat) }} 원
        </template>
      </el-table-column>
      <el-table-column label="합계금액" align="center" width="100">
        <template #default="scope"> {{ util.money(util.getInt(scope.row.supplyPrice) + util.getInt(scope.row.vat)) }} 원 </template>
      </el-table-column>
    </el-table>
    <el-button size="small" type="warning" @click="removeContract">삭제</el-button>
    <Title title="일괄 청구 설정" />
    <y-table>
      <y-tr>
        <y-th>청구명</y-th>
        <y-td colspan="3">
          <el-input type="hidden" v-model="data.item.bgSeq" />
          <el-input v-model="data.item.bgName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계약금액</y-th>
        <y-td colspan="3">공급가 <el-input v-model.number="data.item.supplyPrice" style="width: 100px" @change="changeSupplyPrice" /> 원
          &nbsp;&nbsp;&nbsp;부가세 <el-input v-model.number="data.item.vat" disabled style="width: 100px" /> 원
          &nbsp;&nbsp;&nbsp;총액 <el-input v-model.number="data.item.totalPrice" disabled style="width: 100px" /> 원
          <div class="bc-row" style="margin-top:8px;">
            <span class="bc-label">금액 기준</span>
            <button class="mgmt-btn" :class="{ active: amountBasisVal === '01' }" @click="data.item.amountBasis = '01'">월 기준</button>
            <button class="mgmt-btn" :class="{ active: amountBasisVal === '02' }" @click="data.item.amountBasis = '02'">청구시점 1회분</button>
            <button class="mgmt-btn" :class="{ active: amountBasisVal === '03' }" @click="data.item.amountBasis = '03'">연간</button>
          </div>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>청구 설정</y-th>
        <y-td colspan="3">
          <div class="bill-cfg">
            <div class="bc-row">
              <span class="bc-label">청구주기</span>
              <select class="fselect" v-model="billCyclePreset" style="width:84px;" @change="applyPreset">
                <option value="01">매월</option><option value="02">격월</option><option value="03">분기</option>
                <option value="04">반기</option><option value="05">연간</option><option value="09">수동</option>
              </select>
              <span style="margin-left:4px;">시작월</span>
              <select class="fselect" v-model.number="billStartMonth" style="width:60px;" @change="applyPreset">
                <option v-for="m in 12" :key="m" :value="m">{{ m }}월</option>
              </select>
              <span v-if="billSticker === '커스텀'" class="bc-custom">커스텀</span>
              <span v-else-if="billSticker === '추천'" class="bc-cur">추천</span>
            </div>
            <div class="bc-row">
              <span class="bc-label">청구하는 달</span>
              <button v-for="m in 12" :key="m" type="button" class="bc-month" :class="{ on: isBillMonth(m) }" @click="toggleBillMonth(m)">{{ m }}</button>
            </div>
            <div v-if="billPreview" class="bc-preview">▶ {{ billPreview }}</div>
          </div>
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
      <y-tr>
        <y-th>과세유형</y-th>
        <y-td colspan="3">
          <el-radio-group v-model="data.item.vatFlag" @click="vatFlagClicked" @change="vatFlagChanged">
            <el-radio-button size="small" value="01">과세</el-radio-button>
            <el-radio-button size="small" value="02">비과세</el-radio-button>
            <el-radio-button size="small" value="03">소매매출</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>세금계산서 발행</y-th>
        <y-td colspan="3">
          <el-radio-group v-model="data.item.taxFlag">
            <el-radio-button size="small" value="01">사용</el-radio-button>
            <el-radio-button size="small" value="02">미사용</el-radio-button>
          </el-radio-group>
          &nbsp;&nbsp;&nbsp;<span>"미사용" 선택시 세금계산서가 발행 되지 않습니다.</span>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>품목 표시 방법</y-th>
        <y-td colspan="3">
          <el-radio-group v-model="data.item.taxDispType">
            <el-radio-button size="small" value="01">일괄</el-radio-button>
            <el-radio-button size="small" value="02">품목표시</el-radio-button>
          </el-radio-group>
          &nbsp;&nbsp;&nbsp;<span>"품목표시" 선택시 세금계산서에 각 품목과 품목비고가 표시됩니다.</span>
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.taxDispType !== '02'">
        <y-th>계산서 품목명</y-th>
        <y-td>
          <div style="display: flex; flex-direction: column; gap: 6px">
            <el-radio-group v-model="data.item.taxItemType">
              <el-radio-button size="small" value="01">적요명</el-radio-button>
              <el-radio-button size="small" value="02">직접입력</el-radio-button>
            </el-radio-group>
            <el-input
              v-model="data.item.taxItemName"
              :disabled="(data.item.taxItemType || '01') === '01'"
            />
          </div>
        </y-td>
        <y-th>품목 비고</y-th>
        <y-td>
          <el-input v-model="data.item.taxItemRemark" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>청구일</y-th>
        <y-td><el-input v-model="data.item.billDate" style="width: 50px" /> 일</y-td>
        <y-th>납부기한</y-th>
        <y-td>
          <el-radio-group v-model="data.item.dueMonth">
            <el-radio-button size="small" value="01">당월</el-radio-button>
            <el-radio-button size="small" value="02">차월</el-radio-button>
          </el-radio-group>
          &nbsp;&nbsp;&nbsp;&nbsp;
          <el-input v-model="data.item.dueDate" style="width: 50px" /> 일
        </y-td>
      </y-tr>
    </y-table>

    <Title title="우편물 수령지" />
    <y-table>
      <y-tr>
        <y-th width="60">우편번호</y-th>
        <y-td>
          <el-input v-model="data.item.building.rcvZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th width="60">주소</y-th>
        <y-td>
          <el-input v-model="data.item.building.rcvAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.building.rcvAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>받는사람이름</y-th>
        <y-td>
          <el-input v-model="data.item.building.rcvName" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="data.visibleBillGroup = false">취소</el-button>
      <el-button size="small" type="primary" @click="addBillGroup"><span v-if="data.item.bgSeq > 0">저장</span><span v-else>등록</span></el-button>
    </template>
  </el-dialog>
  <!-- 일괄 청구 설정 끝 -->
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { useBillCycle } from '~/global/useBillCycle'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Userlist, Customer, Building, Company, Customercompanylist, Billing, Department } from '~/models'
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

const model: any = Customer

const item: any = {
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
  billTarget: null,
  bgName: null,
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
  delSeqList: null,
  taxFlag: '01',
  taxDispType: '01',
  taxItemType: '01',
  taxItemName: '',
  taxItemRemark: '',
  custCompany: {
    compSeq: 0,
    compName: '',
    bizNo: '',
    ceoName: '',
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

const building: any = reactive({
  visible: false,
  check: false,
  checkpost: false,
  bdSeq: 0,
  bdName: '',
  bdBizNo: '',
  bdCeoName: '',
  bdManager: '',
  bdManagerTel: '',
  bdAddr: '',
  bdAddrDtl: '',
  bdZipcode: '',
  rcvZipcode: '',
  rcvAddr: '',
  rcvAddrDtl: '',
  rcvName: '',
  rcvTel: '',
  items: [] as any[],
})

const external: any = reactive({
  type: 1,
  filename: '',
  originalfilename: '',
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [] as any[],
})

const data: any = reactive({
  allChecked: true,
  session: {
    level: 0,
    company: 0,
  },
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  company: {} as any,
  id: 0,
  mode: 'normal',
  items: [] as any[],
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
  visibleBillGroup: false,
  searchBillTypes: ['01', '02', '03', '04', '05'],
  search: {
    name: '',
    compCntrNo: '',
    company: {} as any,
    building: {
      bdName: '',
    },
    custCompany: {
      compName: '',
      compSeq: 0,
    },
    billType: '',
    billTypes: '',
    billTarget: '',
    billFlag: '',
    vatFlag: '',
    cntrType: '',
    cntrStat: '01',
    checkMemSeq: '',
    salesMemName: '',
    type: 0,
    startdate: '',
    status: 1,
    enddate: '',
    page: {} as any,
  },
  summary: {
    useCnt: 0,
    cancelCnt: 0,
    totalPrice: 0,
    totalWeight: 0,
  },
  customerList: [] as any[],
  // companys: [],
  // users: [],
  contractList: [] as any[],
  memberList: [] as any[],
  checkMemberSelectList: [] as any[],
  buildingList: [] as any[],
  business: {
    items: [],
    total: 0,
  },
  departments: [] as any[],
  inspector: 0,
  dummyInspector: util.clone(user),
  member: util.clone(user),
  inspectors: [] as any[],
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
  
  billingtypes: [
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  vatFlags: [
    {id: '', name: '과세유형'},
    {id: '01', name: '과세'},
    {id: '02', name: '비과세'},
    {id: '03', name: '소매매출'},
  ],
  groupTypes: [
    { id: '', name: '전체' },
    { id: '01', name: '건별' },
    { id: '02', name: '일괄' },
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

const ensureTaxItemType = (target: any) => {
  if (!target) {
    return
  }
  if (util.isEmpty(target.taxItemType)) {
    target.taxItemType = util.isEmpty(target.taxItemName) ? '01' : '02'
  }
}

watch(
  () => data.item,
  (target) => {
    ensureTaxItemType(target)
  },
  { immediate: true }
)

watch(
  () => data.item?.taxItemType,
  (type) => {
    if ((type || '01') === '01' && data.item) {
      data.item.taxItemName = ''
    }
  },
  { immediate: true }
)

watch(
  () => data.item?.taxItemName,
  (name) => {
    if ((data.item?.taxItemType || '01') === '01' && !util.isEmpty(name) && data.item) {
      data.item.taxItemName = ''
    }
  }
)

const changeBillTypeCheck = () => {
  console.log(data.searchBillTypes);
  if(data.searchBillTypes.length === 5) {
    data.allChecked = true;
  } else {
    data.allChecked = false;
  }
}

const checkBillType = () => {
  console.log(`data.allChecked -> ${data.allChecked}`);
  console.log(data.searchBillTypes);
  if(data.allChecked === false) {
    data.searchBillTypes = ['01', '02', '03', '04', '05'];
  } else {
    data.searchBillTypes = [];
  }
}

const handleEnterKey = async (event: any) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch("엔터");
  }
}
function resetSearch() {
  data.search.custCompany.compName = null
  data.search.building.bdName = null
  data.search.compCntrNo = null
  data.search.checkMemSeq = null
  data.search.billTarget = null
  data.search.vatFlag = ''
  data.search.billFlag = ''
}

async function clickSearch(type: string) {
  console.log("clickSearch => " + type);
  await getItems(true)
}


async function initData() {
  const res: any = await model.getMyCompany();
  if(util.checkResponse(res)) {
    data.company = res.company;
  }

  const memberRes: any = await Userlist.list({
    memName: '',
    memStat: '02',
    page: {
      pageNo: 1,
      pageSize: -1,
    },
  })
  if (util.checkResponse(memberRes)) {
    data.checkMemberSelectList = memberRes.memberList ?? []
  }
}

//계약목록 가져오기
async function getItems(reset: boolean) {
  console.log("getItems => " + reset);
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
  try {
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  } else {
    // console.log("total::" + data.total + ", pageSize::" +  data.page.pageSize);
    if(data.total < data.page.pageSize) {
      // console.log("total < pageSize")
      return;
    }
  }

  let billTypes = "";
  for(let i = 0; i < data.searchBillTypes.length; i++) {
    const bt = data.searchBillTypes[i];
    billTypes += "'" + bt + "'";
    if(i < data.searchBillTypes.length - 1) {
      billTypes += ",";
    }
  }
  // const orgBillTypes = data.search.billTypes;
  data.search.billTypes = billTypes;
  data.search.page = data.page;
  // console.log(util.objectToQueryString(data.search));
  const res = await model.getBillTargetList(data.search)
  if(util.checkResponse(res)) {
    let contractList = res.billTargetList;
    const page = res.page;
    
    data.page = page;
    // console.log(data.page);
    // console.log("reset::" + reset + ", data.page.pageNo::" + data.page.pageNo);
    for(const cntr of contractList) {
      if(cntr.billTarget === '02') {
        //일괄청구건이면 compCntrNo를 compCntrNoList에서 추출
        const cntrNoList = cntr.cntrNoList;
        
        cntr.compCntrNo = cntrNoList.substring(0, cntrNoList.indexOf(","));
      }
    }
    if(reset === true || data.page.pageNo === 1) {
      data.items = contractList
    } else {
      data.items.push(...contractList)
    }
    if(page.pageNo === 1 || page.totalCnt > 0) {
      data.total = page.totalCnt;
    }
    data.page.pageNo++;
    
  }
  } finally {
    isFetchingItems.value = false
  }
  // const result = res.result;
  // if(result.code != 1) {
  //   util.alert(result.msg)
  //   return;
  // }

  
  

  // let items = []

  // for (let i = 0; i < contractList.length; i++) {
  //   let item = contractList[i]

  //   item.index = (data.page.pageNo - 1) * data.page.pageSize + i
  //   items.push(item)

  //   // data.items.push(item)
  // }

  // data.total = res.total
  // data.items = data.items.concat(items)
  
  
  

  
}

const clickExcel = () => {
  let url = `/api/v1/download/contract/excel?${util.objectToQueryString(data.search)}`
  let filename = `건물계약목록-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}


async function selectCustomer() {
  const res: any = await Customercompanylist.selectCustomer({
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
  const res: any = await Customercompanylist.listCustomer({bizNo});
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
  return (comp: any) => {
    return (
      comp.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0
    )
  }
}

const handleCustCompSelect = (company: any) => {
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
      pageSize: 100,
    }
  }

  const res: any = await (Extra as any).usersearch({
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
  
  if (no == 0) {
    return
  }

  // if(item.billTarget === "02") {
  //   showBillGroupForm();
  // }

  return; //TODO 단건 클릭은 일단 막아놓기 -> 향후 일괄건에 대한 조회 및 수정만 가능토록 작업 예정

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

  // if (item.usevat == 1) {
  //   item.usevat = true
  // } else {
  //   item.usevat = false
  // }

  data.item = util.clone(item)

  // let res = await User.get(item.checkMemSeq)
  // const result = res.result
  // if(util.isEmpty(result)) {
  //   util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
  //   return
  // } else if(result.code != 1) {
  //   util.alert(result.msg)
  //   return
  // }
  // const member = res.member
  // if (member != null) {
  //   data.inspect = member
  // } else {
  //   data.inspect = util.clone(user)
  // }
  // console.log(res)

  // data.single = true
  data.visibleBillGroup = true;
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
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)
const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref<any[]>([])
const contractRef = ref<any[]>([])
const billTargetRef = ref<any[]>([])
const setCurrent = (row?: User) => {
  listRef.value!.setCurrentRow(row)
}

const toggleListSelection = (rows: any[] | undefined) => {
  if (rows) {
    rows.forEach((row: any) => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
  }
}

//메인목록에서 체크박스 셀렉트시 이벤트 발생
const changeList = (val: any[]) => {
  // console.log(val)
  listSelection.value = val
  // console.log(listRef.value)
}

//일괄청구 팝업에서 삭제 대상 계약건 선택시 발생
const checkContract = (val: any[]) => {
  console.log(val)
  contractRef.value = val
  // if(val.length >= bill.items.length-1) {
  //   util.alert("");
  //   return;
  // }
}

const checkBillTarget = (val: any[]) => {
  console.log(val)
  billTargetRef.value = val
  // if(val.length >= bill.items.length-1) {
  //   util.alert("");
  //   return;
  // }
}

async function removeContract() {
  if(contractRef.value.length === 0) {
    util.alert("데이터를 선택하세요.");
    return;
  }
  const newArr = bill.items.filter((d: any) => !contractRef.value.includes(d));
  data.item.delSeqList = bill.items.filter((d: any) => contractRef.value.includes(d));
  console.log(newArr);
  console.log(data.item.delSeqList);

  bill.items = newArr;

  contractRef.value = newArr;
  console.log("newArr::" + newArr.length + ", listSelection::" + listSelection.value.length + ", contractRef::" + contractRef.value.length + ", bill.items::" + bill.items.length);
  // if(contractRef.value.length >= listSelection.value.length - 1) {
  if(contractRef.value.length <= 1) {
    data.item.delSeqList.push(...newArr);
    bill.items = [];
  }
  util.alert("저장 버튼을 누르셔야 변경사항이 반영됩니다.");
}

async function removeBillTarget() {
  if(contractRef.value.length === 0) {
    util.alert("데이터를 선택하세요.");
    return;
  }
  bill.items = bill.items.filter((d: any) => !contractRef.value.includes(d));
  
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
  let items = data.customerList.filter((item: any) => item.compSeq == compSeq)

  if (items.length == 0) {
    return {
      compSeq: 0,
      compName: '',
      bizNo: '',
    }
  }

  return items[0]
}

function getDepartment(id: any) {
  let items = data.departments.filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getBuilding(id: any) {
  let items = data.buildingList.filter((item: any) => item.bdSeq == id)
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

function getUser(id: any) {
  // let items = data.users.filter(item => item.id == id)
  let items = data.memberList.filter((item: any) => item.memSeq == id)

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

function getLevel(id: any) {
  if (id > 5) {
    return ''
  }

  return User.levels[id]
}

function clickFacility(item: any) {
  router.push(`/management/facility/${item.extra.building.id}`)
  //data.visibleFacility = true
}

/**
 * 건물 목록
 * @param item compSeq
 */
async function changeCompany(item: any) {
  console.log("@@changeCompany -> building.find")
  let res: any = await Building.find({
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

function changeBuilding(id: any) {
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
  await (Extra as any).customer(filename)
  clickCancel()
  util.alert('저장되었습니다')
  util.loading(false)
}

const bill: any = reactive({
  visible: false,
  month: 1,
  startMonth: 0,
  billMonth: 0,
  durationmonth: [] as any[],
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
    { id: 2026, name: '2026' },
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

//일괄청구설정용 화면 셋업
// 청구주기/청구월/금액기준 입력 로직 (공용 컴포저블) — 일괄청구 설정값이 개별계약보다 우선
const { billCyclePreset, billStartMonth, isBillMonth, applyPreset, toggleBillMonth,
  amountBasisVal, billSticker, billPreview, syncFromItem } = useBillCycle(() => data.item)

async function showBillGroupForm() {
  if (listSelection.value.length == 0) {
    util.alert("데이터를 선택하세요.");
    return;
  }
  const isSingleBillGroup = (listSelection.value.length === 1 && listSelection.value[0].billTarget === "02");
  const groupData = isSingleBillGroup ? listSelection.value[0] : null;
  console.log("isSingleBillGroup??" + isSingleBillGroup);
  console.log(listSelection.value);
  bill.items = util.clone(listSelection.value);
  data.item = util.clone(item);
  console.log(data.item.building);
  let bgSeq = null;
  let bgCnt = 0;
  let bgName = '';
  let apiBillGroup = null;
  //일괄청구 데이터들을 모두 건물(단건 계약)로 치환
  for(let i = 0; i < bill.items.length; i++) {
    const item = bill.items[i];
    const billTarget = item.billTarget;
    console.log("billTarget::" + billTarget);
    console.log(item);
    if(billTarget === "02") {
      if(bgCnt === 0) {
        console.log(item);
        bgSeq = item.cntrSeq;
      }
      //일괄이면 단일계약건들로 치환 후 배열에 삽입
      const res = await model.getBillGroup(item.cntrSeq);
      if(util.checkResponse(res)) {
        if(bgCnt === 0 && res.billGroup != null) {
          apiBillGroup = res.billGroup;
          bgSeq = apiBillGroup.bgSeq ?? bgSeq;
          data.item.bgSeq = apiBillGroup.bgSeq;
          data.item.bgName = apiBillGroup.bgName;
          data.item.supplyPrice = apiBillGroup.supplyPrice;
          data.item.vat = apiBillGroup.vat;
          data.item.totalPrice = util.getInt(apiBillGroup.supplyPrice) + util.getInt(apiBillGroup.vat);
          data.item.billType = apiBillGroup.billType;
          data.item.vatFlag = apiBillGroup.vatFlag;
          data.item.taxFlag = apiBillGroup.taxFlag;
          data.item.billDate = apiBillGroup.billDate;
          data.item.dueMonth = apiBillGroup.dueMonth;
          data.item.dueDate = apiBillGroup.dueDate;
          data.item.taxDispType = apiBillGroup.taxDispType;
          data.item.taxItemType = apiBillGroup.taxItemType ?? (util.isEmpty(apiBillGroup.taxItemName) ? '01' : '02')
          data.item.taxItemName = ((data.item.taxItemType || '01') === '02') ? (apiBillGroup.taxItemName ?? '') : ''
          data.item.taxItemRemark = apiBillGroup.taxItemRemark;

          if (data.item.building == null) {
            data.item.building = {};
          }
          data.item.building.rcvZipcode = apiBillGroup.rcvZipcode;
          data.item.building.rcvAddr = apiBillGroup.rcvAddr;
          data.item.building.rcvAddrDtl = apiBillGroup.rcvAddrDtl;
          data.item.building.rcvName = apiBillGroup.rcvName;
        }

        const cntrList = res.contractList;
        let addItems = [];
        
        bill.items.splice(i, 1, ...cntrList);
      }
      bgCnt++;
    }
  }
  // if(!util.isEmpty(bgSeq)) {
  //   data.item.bgName = bgName.substring(0, bgName.lastIndexOf("외 ")-4) + "외 " + (bill.items.length-1) + "건";
  // }
  console.log("## 계약목록들::")
  console.log(bill.items);

  if(bill.items.length === 1) {
    util.alert("둘 이상의 데이터를 선택하세요.");
    return;
  }

  let preCustCompSeq = 0;
  let supplyPrice = 0;
  let vat = 0;
  
  for(let i = 0; i < bill.items.length; i++) {
    const item = bill.items[i];
    // console.log(item);

    if(i == 0) {
      preCustCompSeq = item.custCompany.compSeq;

      if(util.isEmpty(bgSeq)) {
        data.item.billType = item.billType;
        data.item.vatFlag = item.vatFlag;
        data.item.billDate = item.billDate;
        data.item.dueMonth = item.dueMonth;
        data.item.dueDate = item.dueDate;
        data.item.bgName = item.building.bdName + " 외 " + (bill.items.length-1) + "건";
        data.item.building.rcvZipcode = item.building.rcvZipcode;
        data.item.building.rcvAddr = item.building.rcvAddr;
        data.item.building.rcvAddrDtl = item.building.rcvAddrDtl;
        data.item.building.rcvName = item.building.rcvName;
        data.item.taxFlag = '01'
        data.item.taxDispType = '01'
        data.item.taxItemType = '01'
        data.item.taxItemName = ''
      }


    }
    if(preCustCompSeq != item.custCompany.compSeq) {
      util.alert("동일 고객만 일괄청구 지정이 가능합니다.");
      return;
    }
    supplyPrice += item.supplyPrice;
    vat += item.vat;
  }

  // console.log("data.item::");
  // console.log(data.item);

  // data.item.bgName = bgName;
  if(apiBillGroup != null) {
  } else if(groupData != null) {
    console.log("groupData::");
    console.log(groupData);
    const nextItem = util.clone(groupData);
    nextItem.bgName = groupData?.building?.bdName ?? nextItem.bgName;
    nextItem.taxDispType = nextItem.taxDispType ?? groupData?.building?.taxDispType;
    nextItem.taxItemType = nextItem.taxItemType ?? groupData?.building?.taxItemType ?? (util.isEmpty(nextItem.taxItemName) ? '01' : '02')
    nextItem.taxItemName = ((nextItem.taxItemType || '01') === '02') ? (nextItem.taxItemName ?? groupData?.building?.taxItemName) : ''
    nextItem.taxItemRemark = nextItem.taxItemRemark ?? groupData?.building?.taxItemRemark;
    data.item = nextItem;
    // data.item.supplyPrice = groupData.supplyPrice;
    // data.item.vat = groupData.vat;
    // data.item.vatFlag = groupData.vatFlag;
    // data.item.billType = groupData.billType;
    // data.item.billDate = groupData.billDate;
    // data.item.dueMonth = groupData.dueMonth;
    // data.item.dueDate = groupData.dueDate;
    // data.item.building.rcvZipcode = groupData.building.rcvZipcode;
    // data.item.building.rcvAddr = groupData.building.rcvAddr;
    // data.item.building.rcvAddrDtl = groupData.building.rcvAddrDtl;
    // data.item.building.rcvName = groupData.building.rcvName;
  } else {
    console.log("기존 그룹 아님");
    const totPrice = supplyPrice + vat;
    data.item.supplyPrice = supplyPrice;
    data.item.vat = vat;
    data.item.totPrice = totPrice;
    vatFlagChanged();
  }

  data.item.bgSeq = bgSeq;

  syncFromItem();   // 저장된 청구주기/시작월로 드롭다운 동기화
  data.visibleBillGroup = true;
}

//일괄청구 등록 => 지로가 아닐경우에는 납부기한, 우편물수령지가 비어도 진행되도록 변경 (2025.07.10 대표님 지시)
async function addBillGroup() {
  console.log(data.item);
  const item = data.item;
  const bgSeq = item.bgSeq;
  const bgName = item.bgName;
  const supplyPrice = item.supplyPrice;
  const vat = item.vat;
  const billType = item.billType;
  const vatFlag = item.vatFlag;
  const billDate = item.billDate;
  const dueMonth = item.dueMonth;
  const dueDate = item.dueDate;
  const rcvZipcode = item.building.rcvZipcode;
  const rcvAddr = item.building.rcvAddr;
  const rcvAddrDtl = item.building.rcvAddrDtl;
  const rcvName = item.building.rcvName;
  const taxFlag = item.taxFlag;
  const taxDispType = item.taxDispType;
  const taxItemName = item.taxItemName;
  const taxItemRemark = item.taxItemRemark;
  if(util.isEmpty(bgName) || util.isEmpty(supplyPrice) || util.isEmpty(billType)
    || util.isEmpty(vatFlag) || util.isEmpty(billDate)) {
      util.alert("빈 값을 입력하세요.");
      return;
  }
  
  if(util.isEmpty(taxFlag)) {
    util.alert("세금계산서 발행 여부를 선택하세요.");
    return;
  }
  if(taxDispType != '02' && (item.taxItemType || '01') === '02' && util.isEmpty(taxItemName)) {
    util.alert("세금계산서 품목명을 입력하세요.");
    return;
  }
  if(billType == '01') {
    if(util.isEmpty(dueMonth) || util.isEmpty(dueDate)) {
      util.alert("납부기한을 입력하세요.");
      return;
    }
    if(util.isEmpty(rcvZipcode)) {
      util.alert("우편번호를 입력하세요.");
      return;
    }
    if(util.isEmpty(rcvAddr)) {
      util.alert("주소를 입력하세요.");
      return;
    }
    if(util.isEmpty(rcvName)) {
      util.alert("받는사람 이름을 입력하세요.");
      return;
    }
  }
  
  // const delSeqList = data.item.delSeqList;
  let delSeqList = [];
  if(data.item.delSeqList != null) {
    for(const cntr of data.item.delSeqList) {
      delSeqList.push(cntr.cntrSeq);
    }
  }
  
  let cntrSeqList = [];
  let compSeq, custCompSeq;
  for(const cntr of bill.items) {
    custCompSeq = cntr.custCompany.compSeq;
    cntrSeqList.push(cntr.cntrSeq);
  }
  const param = {
    bgSeq,
    bgName,
    supplyPrice,
    vat,
    vatFlag,
    taxFlag,
    billType,
    billDate,
    dueMonth,
    dueDate,
    cntrSeqList,
    custCompSeq,
    rcvZipcode,
    rcvAddr,
    rcvAddrDtl,
    rcvName,
    taxDispType,
    taxItemType: item.taxItemType,
    taxItemName,
    taxItemRemark,
    delSeqList,
    billCycle: item.billCycle,
    billMonths: item.billMonths,
    amountBasis: item.amountBasis,
  }
  console.log(param);
  util.confirm("저장하시겠습니까?", async function() {
    const res = await model.addBillGroup(param);
    if(util.checkResponse(res)) {
      util.alert("저장되었습니다.");
      getItems(true);
      data.visibleBillGroup = false;
    }
  });
  
}

//매출실행용 데이터 셋업
async function clickBill() {
  // console.log("@clickBill");
  
  const now = new Date();
  bill.durationtype = 1
  // bill.base = 0
  bill.month = 1
  bill.year = now.getFullYear()
  // console.log("bill.startMonth::" + bill.startMonth + ", now.getMonth::" + now.getMonth());
  bill.startMonth = now.getMonth()+1;
  bill.billMonth = now.getMonth()+1;
  // console.log("bill.billMonth::" + bill.billMonth);

  bill.durationmonth = []
  // console.log(bill.items)
  // console.log(listSelection.value)
  // console.log(data.company);

  if (listSelection.value.length == 0) {
    if(confirm("검색된 전체 건에 대해 매출실행을 합니다.")) {
      util.loading(true);
      await makeBillAll();
      util.loading(false);
      return;
    } else {
      return;
    }
  }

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
    // bill.items[i].title = ''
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
  // const res = await model.getContractList(data.search);
  let billTypes = "";
  for(let i = 0; i < data.searchBillTypes.length; i++) {
    const bt = data.searchBillTypes[i];
    billTypes += "'" + bt + "'";
    if(i < data.searchBillTypes.length - 1) {
      billTypes += ",";
    }
  }
  // const orgBillTypes = data.search.billTypes;
  data.search.billTypes = billTypes;
  console.log(util.objectToQueryString(data.search));
  const res = await model.getBillTargetList(data.search)


  if(util.checkResponse(res)) {
    const contractList = res.billTargetList;
    
    // const now = new Date();
    // bill.durationtype = 1
    // // bill.base = 0
    // bill.month = 1
    // bill.year = new Date().getFullYear()
    // bill.startMonth = now.getMonth()+1;

    // bill.durationmonth = []
    // // console.log(bill.items)
    // // console.log(listSelection.value)
    // // console.log(data.company);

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
  console.log("### 매출실행");
  console.log(bill)
  for(const item of bill.items) {
    const vatFlag = item.vatFlag;
    // const groupType = item.groupType;
    // const cntrSeq = item.cntrSeq;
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
  console.log("bill.startMonth::" + bill.startMonth);
  util.confirm('매출 실행 하시겠습니까', async function () {
    util.loading(true)
    let months = []
    let billSmonth, billEmonth, summary
    let billCnt = 1;
    if(bill.durationtype === 1) {
      //기간별: billCnt 1
      let year = bill.year;
      const base = bill.base  //-1, 0, 1
      // const month = bill.month
      let now = new Date();
      now.setFullYear(year);
      now.setDate(1);
      now.setMonth(bill.startMonth - 1)
      console.log("base 적용: " + now.getMonth())
      // let year = now.getFullYear()
      let month = "" + (now.getMonth()+1)
      
      if(month.length == 1) {
        month = "0" + month
      }
      billEmonth = year + month
      summary = year + "년 " + month + "월"
      console.log("summary::" + summary);
      // util.loading(false);
      // return;
      billSmonth = now.getFullYear() + month
      if(bill.month === 1) {
        summary += "분"
      } else {
        summary += "~"
        now.setMonth(now.getMonth() + (bill.month-1))
        if(year < now.getFullYear()) {
          summary += now.getFullYear() + "년"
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
    console.log("bill.items::");
    console.log(bill.items)
    for(const item of bill.items) {
      const building = item.building;
      const custCompany = item.custCompany;
    
      console.log(item)
      const vatFlag = item.vatFlag;
      const billTarget = item.billTarget;
      const targetSeq = item.cntrSeq;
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
      
      for(const mdata of months) {
        if(!util.isEmpty(cBillDate)) {
          let dayNum = Number(cBillDate)
          if (isNaN(dayNum)) dayNum = 0
          if(bill.durationtype === 1) {
            const year = bill.year
            const monthNum = Number(bill.billMonth)
            const lastDay = new Date(year, monthNum, 0).getDate()
            if (dayNum > lastDay) dayNum = lastDay
            const dayStr = String(dayNum).padStart(2, '0')
            const billMonth = year + (monthNum < 10 ? "0" : "") + monthNum
            billDate = billMonth + dayStr
          } else {
            const y = Number(String(mdata.billSmonth).substring(0, 4))
            const m = Number(String(mdata.billSmonth).substring(4, 6))
            const lastDay = new Date(y, m, 0).getDate()
            if (dayNum > lastDay) dayNum = lastDay
            const dayStr = String(dayNum).padStart(2, '0')
            billDate = mdata.billSmonth + dayStr
          }
        }
        if(!util.isEmpty(cDueMonth) && !util.isEmpty(cDueDate)) {
          const addMonth = cDueMonth == "01" ? 0 : 1
          let d = util.stringToDate(mdata.billEmonth)
          d.setMonth(d.getMonth() + addMonth)
          const y = d.getFullYear()
          const m = d.getMonth() + 1
          const lastDay = new Date(y, m, 0).getDate()
          let dueDayNum = Number(cDueDate)
          if (isNaN(dueDayNum)) dueDayNum = 0
          if (dueDayNum > lastDay) dueDayNum = lastDay
          const dueDayStr = String(dueDayNum).padStart(2, '0')
          const yyyyMM = String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0')
          dueDate = yyyyMM + dueDayStr
        }
        billList.push({
          "billSmonth" : mdata.billSmonth,
          "billEmonth" : mdata.billEmonth,
          "summary" : mdata.summary + " " + billSummary,
          billTarget,
          targetSeq,
          billType,
          supplyPrice,
          vat,
          billDate,
          dueDate,
          remark: item.remark,
          vatFlag,
          bdName: building.bdName,
          rcvZipcode: building.rcvZipcode,
          rcvAddr: building.rcvAddr,
          rcvAddrDtl: building.rcvAddrDtl,
          rcvName: building.rcvName,
          custCompName: custCompany.compName,
          custBizNo: custCompany.bizNo,
          custCeoName: custCompany.ceoName,
          custCompSeq: custCompany.compSeq,
        })
      }
    }
    console.log("@@ 바인딩 후::")
    console.log(billList);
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

function getCompanyInfo(item: any) {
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
      data.item.vat = Math.floor(data.item.supplyPrice / 10)
      data.item.totalPrice = data.item.supplyPrice + data.item.vat
      break;
    case "02":  //비과세
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = 0
      break;
    case "03":  //소매매출
      //총액 기준으로 공급가+부가세 계산
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = Math.floor(data.item.totalPrice / 11)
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
    data.item.vat = Math.floor(supplyPrice / 10)
    data.item.totalPrice = supplyPrice + data.item.vat
  }
}




</script>
