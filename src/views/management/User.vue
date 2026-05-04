<template>
  <Title title="소속회원 관리" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">회원상태</div>
        </template>
        <el-select v-model="data.search.memStat" size="small" placeholder="회원상태" style="width: 90px">
          <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">소속</div>
        </template>
        <el-select v-model="data.search.compGubun" size="small" placeholder="소속" style="width: 90px">
          <el-option v-for="item in data.compGubuns" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">권한</div>
        </template>
        <el-select size="small" v-model="data.search.memType" placeholder="권한" style="width: 150px">
          <el-option v-for="item in data.levels" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">조직</div>
        </template>
        <el-select size="small" v-model="data.search.deptSeq" placeholder="부서/조직" style="width: 150px">
          <el-option v-for="item in data.deptList" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
        </el-select>
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">회원명</div>
        </template>
        <el-input v-model="data.search.memName" placeholder="회원명" style="width: 300px" @keyup.enter="handleEnterKey" />
        &nbsp;&nbsp;<el-button size="small" class="filter-item" type="primary" @click="clickSearch('버튼')">검색</el-button>
      </el-descriptions-item>
    </el-descriptions>
  </div>

  <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
    
    <div style="flex: 1; text-align: right; gap: 5">
      <el-button v-if="data.search.memStat == '01'" size="small" type="primary" @click="showAcceptDialog" style="margin-right: -5px">가입승인</el-button>
      <el-button v-if="data.search.memStat == '01'" size="small" type="danger" @click="rejectMember" style="margin-right: -5px">승인거절</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="data.visibleTf = true" style="margin-right: -5px">외부인력추가</el-button>
      <el-button size="small" type="primary" @click="clickExcel" style="margin-right: -5px">엑셀</el-button>
      <el-button v-if="canWrite" size="small" type="danger" @click="clickDeleteMulti" style="margin-right: -5px">삭제</el-button>
      <!-- <el-button size="small" type="success" @click="clickInsertSelect">등록</el-button> -->
      <!-- 일괄등록 기능으로 통일되도록 일단 숨김. 회원 등록화면 개선되면 다시 활성화 예정 <el-button size="small" type="success" @click="clickInsert">등록</el-button> -->
    </div>
  </div>

  <div style="margin-top: 10px; margin-bottom: 20px; display: flex; gap: 20px">
    <div style="float: left; width: 230px; padding: 10px; border: 1px solid; text-align: center;" @mouseover="data.isHovered = true" @mouseleave="data.isHovered = false" :style="{cursor: data.isHovered ? 'pointer' : 'default'}" @click="listMember('')">
      <p style="float: center; font-weight: 700; font-size: 16px">전체 회원수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.totalCnt -1 }}</p>
    </div>
    <div style="float: left; width: 230px; padding: 10px; border: 1px solid; text-align: center;" @mouseover="data.isHovered = true" @mouseleave="data.isHovered = false" :style="{cursor: data.isHovered ? 'pointer' : 'default'}" @click="listMember('02')">
      <p style="float: center; font-weight: 700; font-size: 16px;">사용 회원수</p>
      <p style="float: center; font-weight: 700; font-size: 25px;">{{ data.summary.useCnt -1 }}</p>
    </div>
    <div style="float: left; width: 230px; padding: 10px; border: 1px solid; text-align: center;" @mouseover="data.isHovered = true" @mouseleave="data.isHovered = false" :style="{cursor: data.isHovered ? 'pointer' : 'default'}" @click="listMember('01')">
      <p style="float: center; font-weight: 700; font-size: 16px">승인대기 수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.waitCnt }}</p>
    </div>
    <div style="float: left; width: 230px; padding: 10px; border: 1px solid; text-align: center;">
      <p style="float: center; font-weight: 700; font-size: 16px">기준점수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.summary.curScore }} / {{ data.summary.score }}</p>
    </div>
  </div>

  <div class="wrapper">
    <div class="table-wrapper">
      <h3>검색결과 {{data.total}}건</h3>
  <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <el-table-column type="selection" width="40" align="center" />
    <el-table-column prop="memSeq" label="회원번호" align="left" width="70" />
    <el-table-column prop="compGubun" label="소속" align="left" width="70" />
    <el-table-column prop="deptName" label="조직명" align="left" width="100">
    </el-table-column>
    <el-table-column label="로그인아이디" align="left" >
      <template #default="scope"> {{ scope.row.memId == '' ? '미설정' : scope.row.memId }} </template>
    </el-table-column>
    <el-table-column prop="memName" label="이름" align="left" width="80" />
    <el-table-column prop="memEmail" label="이메일" align="left" />
    <el-table-column prop="memTel" label="연락처" align="left" width="100" />
    <!-- <el-table-column label="주소" align="left">
      <template #default="scope"> {{ scope.row.address }} {{ scope.row.addressetc }} </template>
    </el-table-column> -->
    <el-table-column prop="memTypeName" label="권한" align="center" width="70"></el-table-column>
    <el-table-column prop="memStatName" label="상태" align="center" width="70"></el-table-column>
    <el-table-column label="관리점수" align="center" width="70">
      <template #default="scope"> <span v-if="scope.row.certCnt > 0">{{ scope.row.curScore }} / {{ scope.row.score }}</span> </template>
    </el-table-column>
    <!-- <el-table-column label="자격증" align="center" width="70">
      <template #default="scope">
        <el-button size="small" type="primary" @click="clickViewLicense(scope.row)" style="margin-right: -5px">보기</el-button>
      </template>
    </el-table-column> -->
    <el-table-column label="등록일" align="center" width="140">
      <template #default="scope">
        {{ util.timestampToDate(scope.row.joinDtm) }}
      </template>
    </el-table-column>
    <el-table-column prop="bdCnt" label="점검대상수" align="center" width="80" />
    <el-table-column label="건물배치현황" align="center" width="80">
      <template #default="scope">
        <el-button v-if="scope.row.bdCnt > 0" size="small" type="primary" @click="clickView(scope.row)" style="margin-right: -5px">보기</el-button>
      </template>
    </el-table-column>
  </el-table>
  </div>
  </div>

  <!-- 가입승인 화면 -->
  <el-dialog v-model="data.visibleDept" width="800px">
    <Title title="소속 조직 선택" />
    <y-table>
      <y-tr>
        <y-th>조직</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.deptSeq" placeholder="조직" style="width: 150px">
            <el-option v-for="item in data.deptList" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
          </el-select>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleDept = false">취소</el-button>
      <el-button size="small" type="primary" @click="acceptMember">승인</el-button> 
    </template>
  </el-dialog>

  <!-- 외부인력 추가 화면 -->
  <el-dialog v-model="data.visibleTf" width="800px">
    <Title title="외부인력 추가" />
    추가하실 회원의 로그인아이디를 정확히 입력하세요. (대소문자 구분)
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
      <el-input v-model="data.tfMemId" placeholder="로그인아이디" style="width: 300px" @keyup.enter.native="searchMember" />
      <el-button size="small" class="filter-item" type="primary" @click="searchMember">검색</el-button>
    </div>
    <y-table v-if="data.member.memSeq">
      <y-tr>
        <y-th style="width: 40%">로그인아이디</y-th>
        <y-td>{{data.member.memId}}</y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 40%">이름</y-th>
        <y-td>{{data.member.memName}}</y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 40%">소속</y-th>
        <y-td>{{data.member.compName}}</y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 40%">연락처</y-th>
        <y-td>{{data.member.memTel}}</y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleTf = false">닫기</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="addTfMember">외부인력추가</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visible" width="800px">
    <Title title="회원 기본 정보" />
    <y-table>
      <y-tr>
        <y-th>조직</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.deptSeq" placeholder="조직" style="width: 150px">
            <el-option v-for="item in data.deptList" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          <!-- <el-input v-model="data.item.memId" /> -->
           {{ data.item.memId == '' ? '미설정' : data.item.memId }}
        </y-td>
      </y-tr>
      <!-- <y-tr v-if="data.item.memSeq == 0">
        <y-th>비밀번호</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd" show-password />
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.memSeq == 0">
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd2" show-password />
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          <el-input v-model="data.item.memName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.memEmail" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          <el-input v-model="data.item.memTel" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편번호</y-th>
        <y-td>
          <el-input v-model="data.item.zipcode" style="width:150px" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          <el-input v-model="data.item.memAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.memAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>입사일</y-th>
        <y-td>
          <!-- <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.empDate" @change="changeJoindate" format="YYYY.MM.DD" value-format="YYYYMMDD" /> -->
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.empDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>경력</y-th>
        <y-td>
          {{ calculateDateDifference(data.item.joindate, data.item.careeryear, data.item.careermonth) }}
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>권한</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.memType" placeholder="권한" style="width: 150px">
            <el-option v-for="item in data.levels" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.memStat">
            <el-radio-button size="small" value="02">사용</el-radio-button>
            <el-radio-button size="small" value="03">사용중지</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.certCnt > 0">
        <y-th>배정관리점수</y-th>
        <y-td>
          <el-input v-model.number="data.item.score" style="width: 120px" />
        </y-td>
      </y-tr>
    </y-table>
    
    <el-button v-if="canWrite" size="small" style="float: right;" type="primary" @click="clickSubmit('member')"><span v-if="data.item.memSeq > 0">수정</span><span v-else>등록</span></el-button>
    
    <div v-if="data.item.memSeq > 0">
    <br/><br/>
    <Title title="기술자격 정보" />
    <y-table>
      <y-tr>
        <y-th>기술자격등급</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.certGrade" placeholder="등급" style="width: 150px">
            <el-option v-for="item in data.grades" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
      </y-tr>
    </y-table>
    <y-table>
      <y-tr>
        <y-th>자격명</y-th>
        <y-th>등록번호</y-th>
        <y-th>취득일</y-th>
      </y-tr>
      <y-tr v-for="(item, i) in data.item.memCertList">
        <y-td><el-input type="hidden"  v-model="item.certSeq"></el-input>
          {{ item.certName }}
        </y-td>
        <y-td>
          {{ item.certNo }}
        </y-td>
        <y-td>
          {{ item.certDate }}
        </y-td>
        <y-td>
          <el-button v-if="canWrite" size="small" type="primary" @click="delMemCert(item.certSeq)">삭제</el-button>
        </y-td>
      </y-tr>
      <!-- <y-tr v-if="!data.item.memCertList || data.item.memCertList.length < 2"> -->
        <y-td>
          <!-- <el-select size="small" v-model="data.memCert.certName" placeholder="자격명" style="width: 150px">
            <el-option v-for="item in data.certTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select> -->
          <el-input v-model="data.memCert.certName" placeholder="자격명"></el-input>
        </y-td>
        <y-td><el-input v-model="data.memCert.certNo"></el-input></y-td>
        <y-td>
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.memCert.certDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
        <y-td>
          <el-button v-if="canWrite" size="small" type="primary" @click="addMemCert">추가</el-button>
        </y-td>
      <!-- </y-tr> -->
    </y-table>

    <br/><br/>
    <Title title="파워체크 계정 연동" />
    <y-table>
      <y-tr>
        <y-th>파워체크 아이디</y-th>
        <y-td>
          <el-input v-model="data.item.powerCheckId" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.powerCheckPwd" show-password />
        </y-td>
      </y-tr>
    </y-table>
    <el-button v-if="canWrite" size="small" style="float: right;" type="primary" @click="startPowerCheck"><span>연동하기</span></el-button>
  </div>
    

    <template #footer>
      <el-button size="small" style="margin-top: 20px;" @click="clickCancel">닫기</el-button>
      
    </template>
  </el-dialog>

  <!-- 스크래핑 진행상태 -->
  <el-dialog style="width: 500px;" v-model="data.visibleStatus" title="작업 진행 상황" :close-on-click-modal="false" :closable="data.showScrapCancelBtn">
      <div style="height: 200px; overflow-y: auto;">
        <div v-for="(log, index) in data.logMessages" :key="index" v-html="log"></div>
      </div>
      <template #footer>
          <el-button @click="data.visibleStatus = false" v-if="data.showScrapCancelBtn">닫기</el-button>
      </template>
    </el-dialog>

  <!-- 배정 건물목록 -->
  <el-dialog v-model="data.visibleView" width="800px">
    <el-table :data="data.customers" border :height="'500px'">
      <el-table-column prop="bdName" label="건물명" align="left" width="150" />
      <el-table-column prop="custCompany.compName" label="고객명" align="left" width="150"/>
        <!-- <template #default="scope">
          {{ getCompany(scope.row.extra.building.company) }}
        </template> -->
      <!-- </el-table-column> -->
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
      <el-table-column prop="weight" label="계약 관리점수" align="right" width="100">
        <!-- <template #default="scope">
          {{ getTotalscore(scope.row.extra.building.score) }}
        </template> -->
      </el-table-column>
      <el-table-column prop="realWeight" label="측정 관리점수" align="right" width="100">
      </el-table-column>
      <!-- <el-table-column label="설비현황" align="right" width="70">
        <template #default="scope">
          <el-button size="small" type="primary" @click="openFacility(scope.row)" style="margin-right: -5px">정보</el-button>
        </template>
      </el-table-column> -->
    </el-table>
  </el-dialog>

  <!-- 한전 고객번호와 건물 매칭 화면 -->
  <el-dialog v-model="data.visibleKepco" width="600px" title="한전 고객번호 매칭">
    <el-table :data="data.kepcoList" border :height="'500px'">
      <el-table-column prop="bdName" label="한전고객명" align="left" width="150" />
      <el-table-column prop="kepcoNo" label="한전고객번호" align="left" width="150"/>
      <el-table-column prop="matchFlagName" label="연결상태" align="left" width="80"/>
      <el-table-column label="매칭 건물" align="left">
        <template #default="scope">
          <el-select size="small" style="width: 200px" v-model="scope.row.selBdSeq">
            <el-option v-for="item in scope.row.buildingList" :key="item.bdSeq" :label="item.bdName" :value="item.bdSeq" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleKepco = false">닫기</el-button>
      <el-button size="small" type="primary" @click="saveKepcoBuilding">저장</el-button>
    </template>
  </el-dialog>


  <FacilityDialog v-model="data.visibleFacility" :building="data.item" />
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Userlist, Company, Department, Customer, License, Building } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import moment from 'moment'
import FacilityDialog from '~/components/dialog/FacilityDialog.vue'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = User

const item = {
  memSeq: 0,
  memId: null,
  memPwd: null,
  memName: null,
  memEmail: null,
  memTel: null,
  memAddr: null,
  memAddrDtl: null,
  memType: null,
  memStat: null,
  compSeq: null,
  compName: '',
  deptSeq: null,
  empDate: null,
  powerCheckId: '',
  powerCheckPwd: '',
  // joindate: '',
  // careeryear: 0,
  // careermonth: 0,
  // level: 1,
  // approval: 1,
  // rejectreason: '',
  // status: 1,
  // company: 0,
  // department: 0,
  regDtm: null,
  memCertList: [],
}

const memCert = {
    memSeq: null,
    certSeq: null,
    certName: null,
    certNo: null,
    certDate: null,
  }

const data = reactive({
  isHovered: false,
  session: {
    level: 0,
    company: 0,
  },
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  // pagesize: 50,
  item: util.clone(item),
  visible: false,
  visibleDept: false,
  visibleView: false,
  visibleSelect: false,
  visibleMulti: false,
  visibleFacility: false,
  visibleStatus: false, //스크래핑 상태 다이얼로그
  visibleKepco: false,
  logMessages: [],  //스크래핑 상태 로그
  showScrapCancelBtn: false, //스크래핑 중지버튼 표시 여부
  search: {
    memName: '',
    memStat: '02',
    memType: '',
    deptSeq: '',
    // deptName: '',
    compName: '',
    page: {},
    // department: 0,
  },
  tfMemId: '',
  tfMemSeq: 0,
  memCert: util.clone(memCert),
  company: {},
  member: {},
  companys: [],
  deptList: [],
  kepcoList: [],
  buildingList: [],
  compGubuns: [
    { id: '', name: '전체' },
    { id: '01', name: '본사' },
    { id: '02', name: '외부' },
  ],
  statuss: [
    { id: '', name: '전체' },
    { id: '01', name: '승인대기' },
    { id: '02', name: '사용' },
    { id: '03', name: '사용 중지' },
  ],
  levels: [
    { id: '', name: '선택' },
    { id: '01', name: '일반' },
    { id: '02', name: '계약관리자' },
    { id: '03', name: '행정관리자' },
    { id: '04', name: '사업관리자' },
    { id: '09', name: '대표관리자' },
  ],
  grades: [
  { id: '', name: '선택' },
    {id: '01', name: '초급'},
    {id: '02', name: '중급'},
    {id: '03', name: '고급'},
    {id: '04', name: '특급'},
  ],
  certTypes: [
    {id: '전기산업기사', name: '전기산업기사'},
    {id: '전기기사', name: '전기기사'},
  ],
  customers: [],
  license: {
    items: [],
    total: 0,
  },
  summary: {
    useCnt: 0,
    waitCnt: 0,
    totalCnt: 0,
    curScore: 0,
    score: 0,
  },
});

// let selectMember = {};

const handleEnterKey = async (event) => {
  if(event.target) {
    console.log("## blue 후 검색");
    event.target.blur();
    await getItems(true);
  }
}

/**
 * 설비 팝업
 * @param item 
 */
function openFacility(item) {
  data.item = util.clone(item); 
  // selectMember = util.clone(item);
  //console.log(selectMember.value);
  data.visibleFacility = true;
  console.log(data.visibleFacility);
  console.log(data.item);
}

/**
 * 회원 검색
 */
const searchMember = async () => {
  const memId = data.tfMemId;
  if(util.isEmpty(memId)) {
    util.alert("검색할 아이디를 입력하세요.");
    return;
  }
  const res = await model.find(memId);
  if(util.checkResponse(res)) {
    const member = res.member;
    if(!util.isEmpty(member)) {
      if(member.memType === '10') {
        util.alert("대표관리자는 등록할 수 없습니다.");
        return;
      }
      if(member.memStat != '02' && member.memStat != '03') {
        util.alert("사용중인 회원만 등록 가능합니다.");
        return;
      }
      if(member.compSeq === data.session.compSeq) {
        util.alert("외부직원만 등록 가능합니다.");
        return;
      }
    }
    data.member = member;
  }
}

/**
 * 외부인력 추가
 */
const addTfMember = async() => {
  const memSeq = data.member.memSeq;
  if(util.isEmpty(memSeq) || memSeq === 0) {
    util.alert("등록할 회원이 존재하지 않습니다.");
    return;
  }
  const res = await User.addCompTfMember({memSeq});
  if(util.checkResponse(res)) {
    util.alert("등록되었습니다.");
    data.visible = false;
    getItems(true);
  }
  console.log(data.member)
}

async function clickSearch(num) {
  console.log("clickSearch ->" + num)
  await getItems(true)
}

async function initData() {
  console.log(data.session.compName);
  // let res = await Company.find({
  //   page: data.page,
  //   pagesize: data.pagesize,
  //   orderby: 'c_name',
  // })

  // data.companys = [{ id: 0, name: ' ' }, ...res.items]

  // res = await Company.get(data.session.company)
  // data.company = res.item

  // res = await Department.find({
  //   page: 0,
  //   pagesize: data.pagesize,
  //   company: data.session.company,
  //   orderby: 'de_order,de_name',
  // })
  let res = await Department.list();
  if(util.checkResponse(res)) {
    console.log(res);
    data.deptList = [{deptSeq: 0, deptName: data.session.compName}, ...res.deptList];
  }

  res = await Building.find({cntrStat: '01', page: {pageSize: -1}});
  console.log(res);
  data.buildingList = res.buildingList;

  // data.departments = [{ id: 0, name: data.company.name }, ...res.items]
  // data.departments2 = [{ id: 0, name: '팀' }, ...res.items]

  // data.levels = [
  //   { id: '', name: ' ' },
  //   { id: '01', name: '일반' },
  //   { id: '02', name: '팀장' },
  //   { id: '03', name: '관리자' },
  // ]

  
  
}

const listMember = async(memStat:string) => {
  data.search.memStat = memStat;
  getItems(true);
}

async function getItems(reset:boolean) {
  console.log("getItems -> " + reset);
  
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

  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  } else {
    console.log("total::" + data.total + ", pageSize::" +  data.page.pageSize);
    if(data.total < data.page.pageSize) {
      console.log("total < pageSize");
      return;
    }
  }

  isFetchingItems.value = true
  util.loading(true);
  try {
    let res = await Userlist.memSummary(data.search);
    if(util.checkResponse(res)) {
      // console.log(res)
      data.summary = res.summary;
      console.log(data.summary)
    }

    data.search.page = data.page
    res = await Userlist.list(data.search)
    if(util.checkResponse(res)) {
      data.page = res.page;
      let items = res.memberList;
      const page = res.page;
      
      data.page = page;

      // data.total = data.page.totalCnt

      if(reset === true || data.page.pageNo === 1) {
        data.items = items;
      } else {
        data.items.push(...items)
      }
      if(page.pageNo === 1 || page.totalCnt > 0) {
        data.total = page.totalCnt;
      }
      

      data.page.pageNo++
    }
  } finally {
    util.loading(false);
    isFetchingItems.value = false
  }
  
}

/**
 * 한전 고객번호를 건물에 매칭
 */
const saveKepcoBuilding = async() => {
  console.log("## 한전건물 매칭처리");
  // console.log(data.kepcoList);
  let list = [];
  for(const kepco of data.kepcoList) {
    list.push({bdSeq: kepco.selBdSeq, kepcoNo: kepco.kepcoNo});
  }
  // console.log(list);
  const res = await Building.saveKepcoBuildingMatch(list);
  if(util.checkResponse(res)) {
    util.alert("처리가 완료되었습니다.");
    data.visibleKepco = false;
    data.kepcoList = [];
  }
}

/**
 * 자격정보 삭제
 */
const delMemCert = async(certSeq:number) => {
  data.memCert.memSeq = data.item.memSeq;
  util.confirm("자격정보를 삭제하시겠습니까?", async function() {
    const param = {
      memSeq: data.item.memSeq,
      certSeq,
    }
    const res = await model.deleteMemCert(param);
    console.log(res);
    // const result = res.result;
    if(util.checkResponse(res)) {
      // if(util.isEmpty(data.item.memCertList)) {
      //   data.item.memCertList = [];
      // }
      // console.log("data.item.memCertList::")
      // console.log(data.item.memCertList)
      // data.item.memCertList.push(res.memCert);
      // data.memCert = util.clone(memCert);
      data.item.memCertList = res.memCertList;

      getItems(true);

      console.log("처리 후 data.item.memCertList::")
      console.log(data.item.memCertList)
    }
  });
}

//스크래핑 진행상황 모니터링용
const MAX_LOG_LINES = 10; //로그 출력 줄 수
//TODO 제미나이 말 들어야함. startSSEConnection 구현 필요
// let eventSource: EventSource;
let eventSource: WebSocket | null = null;

// 로그 메시지를 추가하는 함수

const addLogMessage = (message: string) => {
  data.logMessages.push(message);
  if (data.logMessages.length > MAX_LOG_LINES) {
    data.logMessages.shift(); // 선행 메시지 제거
  }
  console.log("data.logMessages::" + data.logMessages);
};

const closeEventSource = () => {
  if (eventSource) {
    eventSource.close();
    eventSource = null;
  }
  data.showScrapCancelBtn = true;
  util.loading(false);
};

/**
 * 파워체크 연동 및 계정 등록
 */
const startPowerCheck = async () => {
  const userId = data.item.powerCheckId;
  const userPwd = data.item.powerCheckPwd;
  const memSeq = data.item.memSeq;
  if(util.isEmpty(userId)) {
    util.alert("파워체크 아이디를 입력해주세요.");
    return;
  }
  if(util.isEmpty(userPwd)) {
    util.alert("파워체크 비밀번호를 입력해주세요.");
    return;
  }
  util.confirm("파워체크 연동을 하시겠습니까?", async function() {
    // WebSocket 연결
    let wsUrl = import.meta.env.VITE_API_URL || location.origin;
    // http -> ws, https -> wss 변환
    if (wsUrl.startsWith('http')) {
      wsUrl = wsUrl.replace(/^http/, 'ws');
    } else {
      // 프로토콜이 없는 경우 (상대 경로 등)
      wsUrl = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + wsUrl;
    }
    
    // 끝에 슬래시 제거 후 /ws/scrap 추가
    // 고유 세션 ID 생성 (WebSocket과 API 간 세션 매칭용)
    const sid = 'ws_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    wsUrl = wsUrl.replace(/\/$/, '') + '/ws/scrap?sid=' + sid;

    console.log("Connecting to WebSocket:", wsUrl);
    eventSource = new WebSocket(wsUrl);
    
    eventSource.onopen = async () => {
      console.log("WebSocket Connected");
      data.logMessages = [];
      util.loading(true);
      data.visibleStatus = true;
      data.showScrapCancelBtn = false;
      
      // 연결 성공 후 스크래핑 요청
      // sid를 포함하여 요청
      await model.scrapPowerCheckWebSocket({userId, userPwd, memSeq, sid});
    };

    eventSource.onmessage = (e: MessageEvent) => {
      console.log("WebSocket Message:", e.data);
      try {
        const response = JSON.parse(e.data);
        const type = response.type;
        const result = response.data;

        if (type === 'status') {
          addLogMessage(result.msg);
        } else if (type === 'err') {
          closeEventSource();
          util.alert("오류가 발생하였습니다. " + result.msg);
        } else if (type === 'done') {
          closeEventSource();
          data.kepcoList = result.data;
          util.alert("연동이 완료되었습니다.");
          showKepcoList();
        }
      } catch (err) {
        console.error("JSON Parse Error:", err);
      }
    };

    eventSource.onerror = (error) => {
      console.error("WebSocket Error:", error);
      closeEventSource();
      util.alert("서버 연결 중 오류가 발생했습니다.");
    };

    eventSource.onclose = () => {
      console.log("WebSocket Closed");
    };
  });
}

/**
 * 파워체크 연동 후 건물매핑 화면 표시
 */
const showKepcoList = async () => {
  console.log(data);
  data.visibleKepco = true;
}

/**
 * 자격증 추가
 */
const addMemCert = async () => {
  console.log(data.memCert);
  console.log("처리전 data.item.memCertList::")
  console.log(data.item.memCertList)
  data.memCert.memSeq = data.item.memSeq;
  if(util.isEmpty(data.memCert.certName)) {
    // util.alert("자격증을 선택하세요.");
    util.alert("자격증명을 입력하세요.");
    return;
  }
  if(util.isEmpty(data.memCert.certNo)) {
    util.alert("등록번호를 입력하세요.");
    return;
  }
  if(util.isEmpty(data.memCert.certDate)) {
    util.alert("취득일을 선택하세요.");
    return;
  }
  const res = await model.addMemCert(data.memCert);
  console.log(res);
  // const result = res.result;
  if(util.checkResponse(res)) {
    data.item.memCertList = res.memCertList;
    // if(util.isEmpty(data.item.memCertList)) {
    //   data.item.memCertList = [];
    // }
    // console.log("data.item.memCertList::")
    // console.log(data.item.memCertList)
    // data.item.memCertList.push(res.memCert);
    data.memCert = util.clone(memCert);

    getItems(true);

    console.log("처리 후 data.item.memCertList::")
    console.log(data.item.memCertList)
  }

}

async function getApproval(id) {
  let res = await User.find({
    page: data.approval.page,
    pagesize: data.approval.pagesize,
    company: data.search.company,
    approval: id,
    orderby: 'u_id',
  })

  if (res.items == null) {
    res.items = []
  }

  let items = []

  for (let i = 0; i < res.items.length; i++) {
    let item = res.items[i]

    item.index = i + 1
    items.push(item)
  }

  data.approval.total = res.total
  data.approval.items = items
}

async function getLicense(id) {
  let res = await License.find({
    // page: data.approval.page,
    // pagesize: data.approval.pagesize,
    user: id,
  })

  if (res.items == null) {
    res.items = []
  }

  let items = []

  for (let i = 0; i < res.items.length; i++) {
    let item = res.items[i]

    item.index = i + 1
    items.push(item)
  }

  data.license.total = res.total
  data.license.items = items
}

function licenseText(item) {
  let text = ''
  for (let i = 0; i < data.license.items.length; i++) {
    if (item == 'category') {
      text += data.license.items[i].extra.licensecategory.name + ', '
    }
    if (item == 'level') {
      text += data.license.items[i].extra.licenselevel.name + ', '
    }
    if (item == 'number') {
      text += data.license.items[i].number + ', '
    }
    if (item == 'takingdate') {
      text += data.license.items[i].takingdate + ', '
    }
  }

  return text
}

function clickApproval(item, index) {
  // if (index.no == 0) {
  //   return
  // }

  if (data.approval.status == 2 && index.no == 5) {
    util.messagebox('거절사유', item.rejectreason, function () {})
    return
  }

  if (index.no == 5) {
    return
  }

  getLicense(item.id)

  data.item = util.clone(item)
  data.approval.visibleView = true
}

function clickInsert() {
  data.visibleSelect = false

  // if (data.session.level == User.level.rootadmin) {
  //   data.departments = []
  // }

  data.item = util.clone(item)
  // data.item.passwd2 = data.item.passwd
  // data.item.joindate = moment().format('YYYY.MM.DD')
  data.visible = true
}


async function clickUpdate(item, index) {
  // console.log(item)
  console.log(item.memType)
  const label = index.label;
  if(item.memType === "10") {
    alert("대표계정 정보는 변경할 수 없습니다.");
    return
  }
  if (index.no == 0) {
    return
  }

  // if (index.no == 11) {
  //   return
  // }

  if (index.no == 13) {
    return
  }

  data.item = util.clone(item);

  const memSeq = item.memSeq;
  const siteType = "POWER_CHECK";
  const accntParam = {memSeq, siteType};
  const res = await model.getMemSiteAccount(accntParam);
  if(util.checkResponse(res)) {
    console.log(res);
    const siteAccnt = res.siteAccount;
    if(!util.isEmpty(siteAccnt)) {
      data.item.powerCheckId = siteAccnt.userId;
      data.item.powerCheckPwd = siteAccnt.userPwd;
    }
  }

  
  data.item.passwd2 = data.item.passwd
  data.visible = true
}

onMounted(async () => {
  data.session = store.getters['getUser']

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
const listSelection = ref([])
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
  listSelection.value = val
  // let list = []
  // for (let i = 0; i < val.length; i++) {
  //   if (val[i].id == data.session.id || val[i].level == 3) {
  //     listRef.value!.toggleRowSelection(val[i], undefined)
  //     continue
  //   }
  //   list.push(val[i])
  // }
  // listSelection.value = list
}

/**
 * 가입승인 화면
 */
const showAcceptDialog = () => {
  if(listSelection.value.length === 0) {
    util.alert("대상을 선택하세요.");
    return;
  }
  data.visibleDept = true;
}

/**
 * 가입승인 처리
 */
const acceptMember = async() => {
  if(listSelection.value.length === 0) {
    util.alert("대상을 선택하세요.");
    return;
  }
  let deptSeq = data.item.deptSeq;
  if(util.isEmpty()) {
    // util.alert("가입시킬 조직을 선택하세요.");
    // return;
    deptSeq = 0;
  }
  let seqs = "";
  for(const mem of listSelection.value) {
    seqs += mem.memSeq + ",";
  }
  seqs = seqs.substring(0, seqs.length - 1);
  console.log(seqs);
  console.log(listSelection.value)
  util.confirm('가입신청을 승인합니다.', async function () {
    util.loading(true)
    const param = {
      seqs,
      deptSeq,
    }
    const res = await model.acceptJoin(param);
    if(util.checkResponse(res)) {
      util.alert("처리되었습니다.");
      data.visibleDept = false;
      await getItems(true)

      util.loading(false)
    }
  });
}

const rejectMember = async() => {
  if(listSelection.value.length === 0) {
    util.alert("대상을 선택하세요.");
    return;
  }
  let seqs = "";
  for(const mem of listSelection.value) {
    seqs += mem.memSeq + ",";
  }
  seqs = seqs.substring(0, seqs.length - 1);
  console.log(seqs);
  console.log(listSelection.value)
  util.confirm('가입을 거절 하시겠습니까?', async function () {
    util.loading(true)
    const res = await model.removeMulti({seqs});
    if(util.checkResponse(res)) {
      util.alert("처리되었습니다.");
      await getItems(true)

      util.loading(false)
    }
  });
}

/**
 * 업체에서 회원삭제
 */
function clickDeleteMulti() {
  if(listSelection.value.length === 0) {
    util.alert("대상을 선택하세요.");
    return;
  }
  let seqs = "";
  let tfMemSeqs = "";
  for(const mem of listSelection.value) {
    if(mem.compSeq === data.session.compSeq) {
      seqs += mem.memSeq + ",";
    } else {
      tfMemSeqs += mem.memSeq + ",";
    }
  }
  tfMemSeqs = tfMemSeqs.substring(0, tfMemSeqs.length - 1);
  seqs = seqs.substring(0, seqs.length - 1);
  console.log(seqs);
  console.log(listSelection.value)
  util.confirm('소속회원을 삭제 하시겠습니까', async function () {
    util.loading(true)
    const res = await model.removeMulti({seqs, tfMemSeqs});
    if(util.checkResponse(res)) {
      util.alert("삭제되었습니다.");
      await getItems(true)

      util.loading(false)
    }
  });
}

/**
 * 회원 등록/수정
 * @param type : 회원정보 또는 비번변경
 */
async function clickSubmit(type: string) {
  let item = util.clone(data.item)
  console.log(item)
  const memSeq = item.memSeq
  item.compSeq = data.session.company

  // if (item.status == 1) {
    // if (item.department == 0) {
    //   util.alert('팀을 선택하세요')
    //   return
    // }

    if(type === "member") {
      // if (util.isEmpty(item.memId)) {
      //   util.alert('로그인아이디를 입력하세요')
      //   return
      // }
      
      // const res = await User.find({ memId: item.memId })
      // //console.log(res)
      // const result = res.result
      // if(!util.checkResult(result)) {
      //   return
      // }
      // if(memSeq === 0) {
      //   //최초 등록시 비번 필수
      //   if(util.isEmpty(item.memPwd)) {
      //     util.alert("비밀번호를 입력하세요.")
      //     return
      //   }
      //   if (item.memPwd2 != item.memPwd) {
      //     util.alert('비밀번호가 일치하지 않습니다.')
      //     return
      //   }
      // }
      if(memSeq === 0) {
        if (util.isEmpty(item.memName)) {
          util.alert('이름을 입력하세요')
          return
        }
        if(util.isEmpty(item.memTel)) {
          util.alert("연락처를 입력하세요.")
          return
        }

        if(util.isEmpty(item.memType)) {
          util.alert("권한을 선택하세요")
          return
        }

        if (util.isEmpty(item.memStat) || item.memStat == '01') {
          util.alert('상태를 선택하세요')
          return
        }
      }
    } else {
      console.log("비번 변경")

      if(util.isEmpty(item.memPwd)) {
        util.alert("비밀번호를 입력하세요.")
        return
      }
      if (item.memPwd2 != item.memPwd) {
        util.alert('비밀번호가 일치하지 않습니다.')
        return
      }
      item = {
        memSeq: item.memSeq,
        memPwd: item.memPwd,
      }
    }
    
  // }

  

  util.loading(true)

  // item.company = util.getInt(item.company)
  // item.department = util.getInt(item.department)
  // item.careeryear = util.getInt(item.careeryear)
  // item.careermonth = util.getInt(item.careermonth)
  // item.joindate = util.convertDBDate(item.joindate)
  // item.level = util.getInt(item.level)
  // item.status = util.getInt(item.status)

  delete item['regDtm']
  delete item['memPwd2']
  let res;
  console.log("@@ 회원등록 -> memSeq::" + memSeq);
  if (memSeq > 0) {
    console.log("수정");
    // if(util.isEmpty(item.memPwd)) {
    //   item.memPwd = null
    // }
    res = await model.updateByCompany(item)
  } else {
    console.log("가입");
    console.log(item)
    res = await model.insert(item)
  }
  const result = res.result
  if(util.checkResult(result)) {
    util.alert("저장되었습니다.")
  }

  //util.info('등록되었습니다')
  await getItems(true)
  util.loading(false)
  if(memSeq > 0) {
    data.visible = false
  }
}

function getCompany(id) {
  let items = data.companys.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getDepartment(id) {
  let items = data.departments.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getLevel(id) {
  let items = data.levels.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

async function changeCompany(item) {
  let res = await Department.find({
    company: item,
    page: data.page,
    pagesize: data.pagesize,
    orderby: 'de_order,de_name',
  })

  data.departments = [{ id: 0, name: data.company.name }, ...res.items]

  data.item.department = 0
}

async function clickView(item) {
  console.log(item);
  const res = await Userlist.listBuilding({
    checkMemSeq: item.memSeq,
    cntrStat: '01',
  });
  // let res = await Customer.find({
  //   user: item.id,
  //   status: 1,
  //   orderby: 'b_name',
  // })
  if(util.checkResponse(res)) {
    console.log(res);
    data.customers = res.buildingList;

    data.visibleView = true;
  }

  
}

function clickCancelView() {
  data.visibleView = false
}

async function clickViewLicense(item) {
  getLicense(item.id)

  data.visibleViewLicense = true
}

function clickCancelViewLicense() {
  data.license.items = []
  data.license.total = 0
  data.visibleViewLicense = false
}

function changeJoindate() {
  let joindate = moment(data.item.joindate)
  let now = moment()
  let diff = moment.duration(now.diff(joindate))
  let year = parseInt(diff.asYears())
  let month = parseInt(diff.asMonths() - year * 12)

  data.item.careeryear = year
  data.item.careermonth = month
}


function clickExcel() {
  const seqs = listSelection.value.map(item => item.memSeq)
  console.log(seqs)
  let params;
  if(util.isEmpty(seqs)) {
      params = data.search
    } else {
      params = {
        seqs: seqs.join(','),
      }
    }
  let url = `/api/v1/download/member/excel?${util.objectToQueryString(params)}`
  let filename = `소속회원-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}

function clickInsertSelect() {
  data.visibleSelect = true
}

function clickMulti() {
  data.visibleSelect = false
  data.visibleMulti = true
}

async function clickMultiSubmit() {
  util.loading(true)

  let filename = external.files[0].response.filename
  await Extra.user(filename)

  data.visibleSelect = false
  data.visibleMulti = false

  util.alert('저장되었습니다')

  await getItems(true)

  util.loading(false)
}

function clickDownloadExcelExample() {
  let url = '/api/download/userexample'
  let filename = `소속회원.xlsx`
  util.download(store, url, filename)
}

const external = reactive({
  type: 1,
  filename: '',
  originalfilename: '',
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [],
})

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response)
  console.log(response.filename)
  console.log(response.originalfilename)
  external.filename = response.filename
  external.originalfilename = response.originalfilename
}

function calculateDateDifference(dateString: string, careeryear: string, careermonth: string): string {
  let date1
  if (dateString == '') {
    date1 = new Date()
  } else {
    date1 = new Date(dateString)
  }
  const date2 = new Date()

  let years = date2.getFullYear() - date1.getFullYear()
  let months = date2.getMonth() - date1.getMonth()

  // Adjust years and months if necessary
  if (months < 0) {
    years -= 1
    months += 12
  }

  // if (careeryear == '') {
  //   career
  // }

  return `${years + Number(careeryear)}년 ${months + Number(careermonth)}개월`
}
</script>
