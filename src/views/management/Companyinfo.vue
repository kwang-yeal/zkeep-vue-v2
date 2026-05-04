<template>
  <!-- <el-tab-pane label="기본 정보" name="basic"> -->
  <h2 class="tab-title">세금계산서 정보</h2>

  <y-table style="width: 100%">
    <colgroup>
      <col width="15%"/>
      <col width="35%"/>
      <col width="15%"/>
      <col width="35%"/>
    </colgroup>
    <y-tr>
      <!-- <y-th>업체구분</y-th>
      <y-td>
        <span v-if="data.item.compType == '01'">점검회사</span>
        <span v-if="data.item.compType == '02'">고객사</span>
      </y-td> -->
      <y-th>사업자등록상 업체명</y-th>
      <y-td>
        <el-input v-model="data.item.compName" />
        <span style="color: red;">사업자등록증 상의 사업자명을 기입하세요.</span>
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>사업자번호</y-th>
      <y-td>
        <el-input v-model="data.item.bizNo"  @input="autoBizNoHyphen($event)" placeholder="0000000000" />
      </y-td>
      <y-th>대표자</y-th>
      <y-td>
        <el-input v-model="data.item.ceoName" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>업태</y-th>
      <y-td>
        <el-input v-model="data.item.bizType" />
      </y-td>
      <y-th>종목</y-th>
      <y-td>
        <el-input v-model="data.item.bizItem" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>주소</y-th>
      <y-td>
        <el-input v-model="data.item.compAddr" />
      </y-td>
      <y-th>상세주소</y-th>
      <y-td>
        <el-input v-model="data.item.compAddrDtl" />
      </y-td>
    </y-tr>
    <y-tr>
        <y-th>계산서담당자명</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemName" />
        </y-td>
        <y-th>계산서담당이메일</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemEmail" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계산서담당자전화번호</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemTel" />
        </y-td>
        <y-th>계산서담당휴대폰</y-th>
        <y-td>
          <el-input v-model="data.item.taxMemHp" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>팝빌 연동 <br/> (세금계산서 발행)</y-th>
        <y-td colspan="3">
          <span v-if="util.isEmpty(data.item.popbillFlag) || data.item.popbillFlag == '02'">
            <el-button size="small" type="primary" @click="checkPopbill">팝빌 연동 확인</el-button>
            &nbsp;<span style="color: red;">사업자번호 기반으로 팝빌 연동 여부를 확인합니다.</span>
          </span>
          <span v-if="data.item.popbillFlag == '01'" style="color: blue;">연동중</span>
          <div v-if="util.isEmpty(data.item.popbillFlag) || data.item.popbillFlag == '02'">
            <!-- <y-table style="width: 100%">
              <y-tr>
                <y-th style="width: 100px;background-color: white;">아이디</y-th>
                <y-td>
                  <el-input v-model="data.popbillAcnt.userId" />
                </y-td>
              
                <y-th style="width: 100px;background-color: white;">비밀번호</y-th>
                <y-td><el-input v-model="data.popbillAcnt.userPwd" />
                </y-td>
              </y-tr>
            </y-table> -->
            <!-- <span style="color: red;">팝빌 계정 생성용으로만 사용됩니다. 이미 계정이 있으면 입력하실 필요 없습니다.</span> -->
            <br/><el-button size="small" type="primary" @click="clickPopbill">팝빌 연동하기</el-button>
            <ol>
            <li>연동 절차: 로그인 후 [인증센터] → [공동인증서 등록] → 인증서 선택 및 비밀번호 입력 → 등록 완료 순서로 진행하면 됩니다. </li>
            <li>연동회원 링크아이디(LinkID) 칸에 <span style="color: blue;font-weight: bold;">MYSTER</span> 를 입력해주세요.</li>
            <li>반드시 전자세금용 공동인증서를 사용해야 하며, 범용·개인용 인증서는 등록되지 않습니다.</li>  
            <li style="color: red;">공동인증서 등록 후 팝빌 연동 확인 버튼을 다시 클릭해주세요.</li>  
            </ol>
            
          </div>
        </y-td>
      </y-tr>
  </y-table>

  <h2 class="tab-title">계좌/지로 정보</h2>
  <div :style="{ height: data.height, overflow: 'auto' }">
    <y-table style="width: 100%">
    <colgroup>
      <col width="15%"/>
      <col width="35%"/>
      <col width="15%"/>
      <col width="35%"/>
    </colgroup>
      <y-tr>
        <y-th>계좌정보</y-th>
        <y-td>
          <el-input v-model="data.item.bankAccntNo" />
          입금은행명 계좌번호 예금주 등
        </y-td>
        <y-th>지로번호</y-th>
        <y-td>
          <el-input v-model="data.item.giroNo" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>지로 소식란 <br/>기본문구</y-th>
        <y-td>
          <el-input :rows="5" type="textarea" v-model="data.item.giroMsg" />
        </y-td>
      
        <y-th>금융결제원승인번호</y-th>
        <y-td>
          <el-input v-model="data.item.giroSettleNo" maxlength="10" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
      <y-th>e지로 아이디</y-th>
      <y-td>
        <el-input v-model="data.item.egirologinid" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>e지로 비밀번호</y-th>
      <y-td>
        <el-input v-model="data.item.egiropasswd" />
      </y-td>
    </y-tr> -->
    </y-table>

    <h2 class="tab-title">CMS 정보</h2>
    <y-table style="width: 100%">
    <colgroup>
      <col width="15%"/>
      <col width="35%"/>
      <col width="15%"/>
      <col width="35%"/>
    </colgroup>
      <y-tr>
        <y-td>CMS기관</y-td>
        <y-td>
          <el-radio-group v-model="data.item.cmsType">
            <el-radio-button size="small" value="">미사용</el-radio-button>
            <el-radio-button size="small" value="01">금결원</el-radio-button>
            <el-radio-button size="small" value="02">효성</el-radio-button>
          </el-radio-group>
        </y-td>
        <y-th>이용기관코드(Cust ID)</y-th>
        <y-td>
          <el-input v-model="data.item.cmsId" placeholder="이용기관코드 입력" style="width: 300px;" />
          <el-button v-if="canWrite" size="small" type="primary" @click="viewCmsInfo">이용기관조회</el-button>
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.cmsType === '02'">
        <y-th>SW KEY</y-th>
        <y-td>
          <el-input v-model="data.item.cmsSwKey" placeholder="SW KEY" />
        </y-td>
        <y-th>CUST KEY</y-th>
        <y-td>
          <el-input v-model="data.item.cmsCustKey" placeholder="CUST KEY" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>입금은행 및 지점코드 <br/>(숫자7자리)</y-th>
        <y-td>
          <el-input :readonly="true" v-model="data.item.cmsBank" placeholder="은행코드3 + 지점번호4" />
        </y-td>
        <y-th>입금 계좌번호</y-th>
        <y-td>
          <el-input :readonly="true" v-model="data.item.cmsAccnt" placeholder="CMS 입금계좌" @input="data.item.cmsAccnt = data.item.cmsAccnt.replace(/[^0-9]/g, '')"/>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>출금통장 기재내용</y-th>
        <y-td colspan="3">
          <el-select v-model="data.item.cmsRemark" style="width:400px;">
            <el-option
              v-for="(item, index) in data.cmsRemarkList"
              :key="index"
              :label="item"
              :value="item"
            />
          </el-select>
          CMS 출금내역에 표시되는 내용입니다.
        </y-td>
      </y-tr>
    </y-table>

    <h2 class="tab-title">회계프로그램 정보</h2>
    <y-table style="width: 100%">
      <colgroup>
        <col width="15%"/>
        <col width="35%"/>
        <col width="15%"/>
        <col width="35%"/>
      </colgroup>
      <y-tr>
        <y-th>회계프로그램 종류</y-th>
        <y-td colspan="3">
          <el-select v-model="data.item.erpType" placeholder="프로그램종류" style="width:200px;">
            <el-option
              v-for="item in data.erps"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>매출계정코드</y-th>
        <y-td>
          <el-input v-model="data.item.billAccntCd" />
        </y-td>
        <y-th>상주대행 매출계정코드</y-th>
        <y-td>
          <el-input v-model="data.item.billAccntCd2" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>적요코드</y-th>
        <y-td>
          <el-input v-model="data.item.remarkCd" />
        </y-td>
        <y-th>부서코드</y-th>
        <y-td>
          <el-input v-model="data.item.deptCd" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>프로젝트코드</y-th>
        <y-td>
          <el-input v-model="data.item.prjCd" />
        </y-td>
        <y-th>적요명</y-th>
        <y-td>
          <div style="display: flex; align-items: center; gap: 10px">
            <el-checkbox
              v-model="data.item.billRemarkYm"
              true-label="01"
              false-label="02"
              label="매출년월 포함"
            />
            <el-input v-model="data.item.billRemark" maxlength="1000" />
          </div>
        </y-td>
      </y-tr>
    </y-table>

    <div
      style="margin-top: 10px; display: flex; justify-content: space-between"
    >
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmit">저장</el-button>
    </div>
  </div>
  <!-- </el-tab-pane>
    <el-tab-pane label="일괄 데이터 등록" name="external"> -->

  <h2 v-if="canWrite" class="tab-title">일괄 데이터 등록</h2>
  <div v-if="canWrite" :style="{ height: data.height, overflow: 'auto' }">
    <div
      style="margin-top: 10px; display: flex; justify-content: space-between"
    >
      <div style="display: flex; gap: 5px">
        <el-button v-if="canWrite" size="small" type="primary" @click="clickMultiView"
          >지킴e 일괄 데이터 등록</el-button
        >

        <el-button v-if="canWrite" size="small" type="success" @click="clickData('/api/v1/company/building/excel/upload')">수용가관리카드 업로드</el-button>
        <el-button v-if="canWrite" size="small" type="success" @click="clickData('/api/v1/company/contract/external')">외부 계약데이터 연동</el-button>
        <el-button v-if="canWrite" size="small" type="success" @click="clickData('/api/v1/bill/external/upload')">외부 매출데이터 연동</el-button>
        <el-upload
          :action="external.upload"
          :headers="headers"
          :show-file-list="false"
          :on-success="handleFileSuccessUser"
          :auto-upload="true"
          :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
        >
          <!--<el-button size="small" type="success">외부 데이터 회원 연동</el-button>-->
        </el-upload>
      </div>
    </div>
  </div>
  <!-- </el-tab-pane> -->

  <el-dialog v-model="data.visible" width="800px">
    <y-table>
      <y-tr v-if="data.session.level == User.level.rootadmin">
        <y-th>업체</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.company"
            placeholder="업체"
            style="width: 150px"
            @change="changeCompany"
          >
            <el-option
              v-for="item in data.companys"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>팀</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.department"
            placeholder="팀"
            style="width: 150px"
          >
            <el-option
              v-for="item in data.departments"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          <el-input v-model="data.item.loginid" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호</y-th>
        <y-td>
          <el-input v-model="data.item.passwd" show-password />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.passwd2" show-password />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          <el-input v-model="data.item.name" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.email" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          <el-input v-model="data.item.tel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          <el-input v-model="data.item.address" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.addressetc" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>입사일</y-th>
        <y-td>
          <el-date-picker
            style="margin: 0px 0px; height: 24px; width: 150px"
            v-model="data.item.joindate"
          />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>경력</y-th>
        <y-td>
          <el-input v-model="data.item.careeryear" style="width: 50px" /> 년
          <el-input v-model="data.item.careermonth" style="width: 50px" /> 월
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>권한</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.level"
            placeholder="권한"
            style="width: 150px"
          >
            <el-option
              v-for="item in data.levels"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model.number="data.item.status">
            <el-radio-button size="small" value="1">사용</el-radio-button>
            <el-radio-button size="small" value="2">사용중지</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>점수</y-th>
        <y-td>
          <el-input v-model="data.item.score" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmit"
        >등록</el-button
      >
    </template>
  </el-dialog>

  <el-dialog v-model="external.visible" width="800px">
    <y-table>
      <!-- <y-tr>
        <y-th>구분</y-th>
        <y-td>
          <el-radio-group v-model.number="external.type">
            <el-radio-button size="small" value="1">계약업체</el-radio-button>
            <el-radio-button size="small" value="2">해지업체</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>파일</y-th>
        <y-td>
          <el-upload
            class="file-uploader"
            :action="external.upload"
            :headers="headers"
            :show-file-list="true"
            :on-success="handleFileSuccess"
            :auto-upload="false"
            :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
            v-model:file-list="external.files"
          >
            <el-icon v-if="external.filename" class="file-uploader-icon"
              ><Document
            /></el-icon>
            <el-icon v-else class="file-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickDataCancel">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickDataSubmit">등록</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleMulti" width="520px">
    <y-table>
      <!-- <y-tr>
        <y-th style="width: 140px">고객현황 + 소속회원</y-th>
        <y-td>
          <div
            style="
              margin-top: 10px;
              flex: 1;
              justify-content: center;
              gap: 5;
              text-align: center;
            "
          >
            <el-upload
              class="upload"
              :action="external.upload"
              :headers="headers"
              :show-file-list="false"
              :on-success="handleFileSuccessTotal0"
              :auto-upload="true"
              :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
              v-model:file-list="external.files"
              :limit="1"
            >
              <template #trigger>
                <el-button type="success" style="margin-right: 10px"
                  >엑셀 등록</el-button
                >
              </template>
              <el-button type="primary" @click="clickDownloadExcel(0)"
                >데이터 다운로드</el-button
              >

              <el-button type="warning" @click="clickDownloadExcel(3)"
                >빈양식 다운로드</el-button
              >
            </el-upload>
          </div>
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th style="width: 140px">고객+계약현황</y-th>
        <y-td>
          <div style="margin-top:10px;flex: 1; justify-content:center; gap: 5; ">

              <el-button v-if="canWrite" type="success"@click="clickData('/api/v1/company/contract/excel/upload')">엑셀 등록</el-button>
              <el-button type="primary" @click="clickDownloadExcel({ type: 'alldata' })" >데이터 다운로드</el-button>
              <el-button type="warning" @click="clickDownloadExcel({ type: 'alldata', downType: 'empty' })">빈양식 다운로드</el-button>
          </div>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 140px">소속회원</y-th>
        <y-td>
          <div style="margin-top:10px;flex: 1; justify-content:center; gap: 5; ">

              <el-button v-if="canWrite" type="success"@click="clickData('/api/v1/member/excel/upload')">엑셀 등록</el-button>
              <el-button type="primary" @click="clickDownloadExcel({ type: 'member' })" >데이터 다운로드</el-button>
              <el-button type="warning" @click="clickDownloadExcel({ type: 'member', downType: 'empty' })">빈양식 다운로드</el-button>
          </div>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleMulti = false"
        >닫기</el-button
      >
      <!--<el-button size="small" type="primary" @click="clickMultiSubmit">등록</el-button>-->
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from "vue";
import router from "~/router";
import { util, size } from "~/global";
import { canShowWriteControls } from "~/access/menuRules";
import { Company, Tax } from "~/models";
import Extra from "~/models/extra";
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import { ElTable } from "element-plus";
import type { UploadProps } from "element-plus";
import moment from "moment";

const { width, height } = size();

const store = useStore();
const route = useRoute();

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || ''), store.getters['getUser']?.headFlag || '', store.getters['getUser']?.salesFlag || ''))

const headers = {
  Authorization: "Bearer " + store.state.token,
};

const model = Company;

const item = {
  compSeq: 0,
  compName: "",
  bizNo: "",
  ceoName: "",
  compAddr: "",
  compAddrDtl: "",
  compType: "01",
  popbillFlag: "",
  taxMemName: "",
  taxMemEmail: "",
  taxMemTel: "",
  taxMemHp: "",
  cmsType: '',
  billRemarkYm: "02",
  regDtm: "",
};

const popbillAcnt = {
  userId: '',
  userPwd: '',
}

//소속회원 일괄등록
const external = reactive({
  type: 1,
  filename: "",
  originalfilename: "",
  upload: `${import.meta.env.VITE_REPORT_URL}/api/v1/member/excel/upload`,
  files: undefined,
  url: '',
});

const data = reactive({
  session: {
    level: 0,
    compSeq: 0,
  },
  id: 0,
  mode: "normal",
  items: [],
  total: 0,
  page: 1,
  pagesize: 0,
  item: util.clone(item),
  popbillAcnt: util.clone(popbillAcnt),
  visible: false,
  visibleMulti: false,
  search: {
    text: "",
    type: 0,
  },
  types: [
    { id: 0, name: " " },
    { id: 1, name: "점검회사" },
    { id: 2, name: "건물" },
  ],
  erps: [
    {id: '', name: ' '},
    {id: '01', name: '이카운트'},
    {id: '02', name: '더존'},
    {id: '03', name: '홈택스'},
  ],
  cmsRemarkList: [],
  menu: "basic",
});

async function clickSearch() {
  await getItems();
}

async function initData() {}

async function getItems() {
  // console.log(data.session)
  let res = await model.get(data.session.compSeq);
  const result = res.result;
  if (util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;
  } else if (result.code != 1) {
    util.alert(result.msg);
    return;
  }
  data.item = res.company;
  if(util.isEmpty(data.item.cmsType)) {
    data.item.cmsType = "";
  }
  if(util.isEmpty(data.item.billRemarkYm)) {
    data.item.billRemarkYm = "02";
  }
  console.log(data.item);
  if(!util.isEmpty(res.popbillAcnt)) {
    data.popbillAcnt = res.popbillAcnt;
  }
}

async function viewCmsInfo() {
  const param = {cmsId: data.item.cmsId, cmsType: data.item.cmsType};
  if(util.isEmpty(param.cmsType)) {
    util.alert("CMS 기관을 선택해주세요.");
    return;
  }
  if(util.isEmpty(param.cmsId)) {
    util.alert("이용기관코드 또는 CUST ID를 입력하세요.");
    return;
  }
  util.loading(true);
  const res = await model.getCmsInfo(param);
  if(util.isEmpty(res)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    util.loading(false);
    return;
  }
  const result = res.result;
  if(result.code != 1) {
    util.alert(result.msg);
    util.loading(false);
    return;
  }
  const cmsInfo = JSON.parse(res.cmsInfo);
  console.log(cmsInfo);
  const responseCode = cmsInfo.response_code;
  if(responseCode != 'B0000') {
    util.alert(cmsInfo.response_message);
    util.loading(false);
    return;
  }
  const eb21Info = cmsInfo.data.eb21_service_settings;
  data.item.cmsBank = eb21Info.master_account_bank_code;
  data.item.cmsAccnt = eb21Info.master_account_no;
  const ec21Info = cmsInfo.data.ec21_service_settings;
  data.cmsRemarkList = cmsInfo.data.bankbook_contents;
  console.log(data.cmsRemarkList);
  util.loading(false);
}

function clickUpdate(item, index) {
  if (index.no == 0) {
    return;
  }

  data.item = util.clone(item);
  data.visible = true;
}

onMounted(async () => {
  data.session = store.getters["getUser"];

  util.loading(true);

  await initData();
  await getItems();

  data.visible = false;
  util.loading(false);
});

function clickCancel() {
  data.visible = false;
}


async function checkPopbill() {
  let bizNo = data.item.bizNo.replace(/[^0-9]/g, '');
  console.log(bizNo)
  if (
    /^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(bizNo) ==
    false
  ) {
    alert("사업자번호 형식이 맞지 않습니다");
    return;
  }
  const res = await Tax.checkPopbillMember(bizNo);
  if(util.isEmpty(res)) {
    alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;//2498702939
  }
  const result = res.result;
  if(result.code == 1) {
    util.alert('팝빌 연동 상태입니다.');
    data.item.popbillFlag = "01";
    
    // 현 사용자 세션(Store)의 Company 객체 업데이트
    const currentCompany = store.getters['getCompany'];
    if (currentCompany) {
      const newCompany = util.clone(currentCompany);
      newCompany.popbillFlag = "01";
      store.commit('setCompany', newCompany);
    }
  } else {
    util.alert(result.msg);
    if(result.code === 602) {
      data.item.popbillFlag = "02";
    }
  }
}
async function clickPopbill() {
  window.open("https://www.popbill.com/App/SignIn", "_blank");
}

async function clickSubmit() {
  let item = util.clone(data.item);
  item.bizNo = item.bizNo.replace(/[^0-9]/g, '');
  console.log(item)
  if (
    /^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) ==
    false
  ) {
    alert("사업자번호 형식이 맞지 않습니다");
    return;
  }
  if(!util.isEmpty(item.cmsId) && util.isEmpty(item.cmsType)) {
    util.alert("CMS 기관을 선택해주세요.");
    return;
  }
  if(!util.isEmpty(item.cmsType) && util.isEmpty(item.cmsId)) {
    util.alert("이용기관코드(금결원) 또는 CUST ID(효성) 값을 넣어주세요.");
    return;
  }
  if(item.cmsType === '02' && (util.isEmpty(item.cmsSwKey) || util.isEmpty(item.cmsCustKey))) {
    util.alert("효성 CMS 사용시에는 SW KEY, CUST KEY 값이 필수입니다.");
    return;
  }

  util.loading(true);

  // item.type = util.getInt(item.type)

  await model.update(item);

  util.alert("저장되었습니다");

  await getItems();

  util.loading(false);
}

/**
 * 사업자번호 하이픈 자동삽입
 * @param val 
 */
const autoBizNoHyphen = (val) => {
  data.item.bizNo = util.autoBizNoHyphen(val)
}

/**
 * 외부 데이터 연동 클릭시 파일 업로드 창 보이기
 */
function clickData(url: string) {
  console.log("@@ clickData => url:" + url);
  external.url = url
  external.filename = "";
  external.originalfilename = "";
  external.visible = true;
}

const handleFileSuccess: UploadProps["onSuccess"] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response);
  console.log(response.filename);
  console.log(response.originalfilename);
  external.filename = response.filename;
  external.originalfilename = response.originalfilename;
};

const beforeFileUpload: UploadProps["beforeUpload"] = (rawFile) => {
  return true;
  /*
     if (rawFile.type !== "image/jpeg") {
     return false;
     } else if (rawFile.size / 1024 / 1024 > 2) {
     return false;
     }
     return true;
   */
};

function clickDataCancel() {
  external.visible = false;
}

/**
 * 외부 데이터 연동 파일 업로드 처리
 */
async function clickDataSubmit() {
  console.log(external)
  if(util.isEmpty(external.files)) {
    util.alert("파일을 선택해주세요.");
    return;
  }
  util.loading(true);

  //let filenames = external.files.map(item => item.response.filename)
  // await Extra.external(external.type, filenames)
  
  // 파일 무결성 검사
  try {
    const files = external.files as any;
    if (files && files.length > 0 && files[0].raw) {
      await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(true);
        reader.onerror = () => reject(new Error('FileChanged'));
        reader.readAsArrayBuffer(files[0].raw.slice(0, 1));
      });
    }
  } catch (e: any) {
    if (e.message === 'FileChanged') {
      util.alert("파일 내용이 변경됐습니다. 다시 선택해주세요.");
      return;
    }
  }

  try {
    const res: any = await Extra.externalUpload(external);
    const result = res.result;
    util.loading(false);
    if (util.isEmpty(res)) {
      util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
      return;
    } else if (result.code != 1) {
      util.alert(result.msg);
      return;
    } else {
      let msg = "저장되었습니다."
      if(res.successCnt) {
        msg = `저장되었습니다. 성공 건수: ${res.successCnt}, 실패 건수: ${res.failCnt}`
      } else if(res.insCnt) {
        msg = `저장되었습니다. 신규 건수: ${res.insCnt}, 갱신 건수: ${res.updCnt}`
      }
      util.alert(
        msg
      );
    }

    external.visible = false;
    external.files = [];
  } catch (e: any) {
    util.loading(false);
    console.error(e);
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
  }
}

//const uploadFile()

/**
 * 외부 데이터 연동 결과 처리
 * @param response successCnt: 성공 건수, failCnt: 실패 건수
 * @param uploadFile
 */
const handleFileSuccessUser: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)
  console.log(response);
  util.loading(true);
  await Extra.externaluser(response.filename);
  util.alert("저장되었습니다");

  util.loading(false);
};

const handleFileSuccessTotal0: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(0, response);
};

const handleFileSuccessTotal1: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(1, response);
};

const handleFileSuccessTotal2: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(2, response);
};

async function uploadProcess(category, response) {
  external.filename = response.filename;
  external.originalfilename = response.originalfilename;

  if (response.filename == "") {
    external.filename = "";
    external.originalfilename = "";
    external.files = [];
    return;
  }

  util.loading(true);
  await Extra.externalall(category, external.filename);
  //util.alert('저장되었습니다')

  util.loading(false);
  data.visibleMulti = false;

  setTimeout(function () {
    util.alert("저장되었습니다");
  }, 100);

  external.filename = "";
  external.originalfilename = "";
  external.files = [];
}

async function clickDownloadExcel(param: any) {
  // let url = `/api/download/all/${type}`;
  // let types = [
  //   "일괄데이터",
  //   "고객현황",
  //   "소속회원",
  //   "일괄데이터",
  //   "고객현황",
  //   "소속회원",
  // ];
  // let filename = `${types[type]}-${moment().format("YYYY-MM-DD")}.xlsx`;

  // let header;
  // switch (param.type) {
  //   case "member":
  //     url +=
  //       "member/excel?" +
  //       (util.isEmpty(param.downType) ? "" : "downType=" + param.downType);
  //     header = "소속회원";
  //     break;
  // }
  // if(!util.isEmpty(param.downType)) {
  //   url += "?downType=" + param.downType
  // }
  const type = param.type;
  const header = type === "member" ? "소속회원" : type === "alldata" ? "고객+계약목록" : "";
  const url = "/api/v1/download/" + param.type + "/excel?" + (util.isEmpty(param.downType) ? "" : "page.searchType=" + param.downType);
  

  console.log(url);

  const filename = `${header}-${moment().format("YYYY-MM-DD")}.xlsx`;

  util.download(store, url, filename);
}

async function clickMultiSubmit() {
  util.loading(true);
  await Extra.externalall(external.filename);
  util.alert("저장되었습니다");

  util.loading(false);
}

function clickMultiView() {
  external.filename = "";
  external.originalfilename = "";
  external.files = [];

  data.visibleMulti = true;
}

function clickTab(pos) {
  console.log(pos.props.name);
}
</script>
