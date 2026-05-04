<template>
  <Title title="완속충전기 점검자 현황" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
      <!-- <el-descriptions-item>
        <template #label>
          <div style="text-align: center">회원상태</div>
        </template>
        <el-select v-model="data.search.memStat" size="small" placeholder="회원상태" style="width: 90px">
          <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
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
      </el-descriptions-item> -->
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">회원명</div>
        </template>
        <el-input v-model="data.search.memName" placeholder="회원명" style="width: 300px" @keyup.enter="clickSearch" />
        &nbsp;&nbsp;<el-button size="small" class="filter-item" type="primary" @click="clickSearch('버튼')">검색</el-button>
      </el-descriptions-item>
    </el-descriptions>
  </div>

  <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
    
    <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="primary" @click="showMemberForm" style="margin-right: -5px">점검자추가</el-button>
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: -5px">삭제</el-button> -->
      <!-- <el-button size="small" type="success" @click="clickInsertSelect">등록</el-button> -->
      <!-- <el-button size="small" type="success" @click="clickInsert">등록</el-button> -->
      <!-- <el-button size="small" type="success" @click="clickApprovalManage">승인관리</el-button> -->
    </div>
  </div>

  <div class="wrapper">
    <div class="table-wrapper">
      <h3>검색결과 {{data.total}}건</h3>
  <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <!-- <el-table-column type="selection" width="40" align="center" /> -->
    <!-- <el-table-column prop="memSeq" label="회원번호" align="left" width="70" /> -->
    <el-table-column prop="compName" label="소속업체명" align="left" min-width="60">
    </el-table-column>
    <el-table-column prop="memId" label="로그인아이디" align="left" min-width="40"/>
    <el-table-column prop="memName" label="이름" align="left" min-width="40" />
    <el-table-column prop="memEmail" label="이메일" align="left" min-width="60"/>
    <el-table-column prop="memTel" label="연락처" align="left" min-width="40" />
    <!-- <el-table-column label="등록일" align="center" width="140">
      <template #default="scope">
        {{ util.timestampToDate(scope.row.regDtm) }}
      </template>
    </el-table-column> -->
    <el-table-column prop="bdCnt" label="점검대상수" align="center" min-width="40" />
    <el-table-column label="건물배치현황" align="center" min-width="30">
      <template #default="scope">
        <el-button v-if="scope.row.bdCnt > 0" size="small" type="primary" @click="clickView(scope.row)" style="margin-right: -5px">보기</el-button>
      </template>
    </el-table-column>
  </el-table>
  </div>
  </div>

  <!-- 점검자 추가 화면 -->
  <el-dialog v-model="data.visible" width="800px">
    <Title title="점검자 추가" />
    추가하실 회원의 로그인아이디를 정확히 입력하세요. (대소문자 구분)
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
      <el-input v-model="data.searchMember.memId" placeholder="로그인아이디" style="width: 300px" @keyup.enter.native="searchMember" />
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
      <el-button size="small" @click="data.visible = false">닫기</el-button>
      <el-button size="small" type="primary" @click="addInspectMember">점검자추가</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleView" width="800px">
    <Title title="담당 완속충전기 목록"/>
    <el-table :data="data.customers" border :height="'500px'">
      <el-table-column prop="bdName" label="건물명" align="left" width="150" />
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
      <el-table-column prop="checkStatName" label="점검상태" align="center" width="100" />
    </el-table>
  </el-dialog>

  

  <el-dialog v-model="data.visibleSelect" width="400px">
    <div style="margin-top: 20px" />
    <el-button size="large" type="success" @click="clickInsert">단건 등록</el-button>
    <el-button size="large" type="success" @click="clickMulti">일괄 등록</el-button>

    <template #footer>
      <el-button size="small" @click="data.visibleSelect = false">취소</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleMulti" width="800px">
    <y-table>
      <y-tr>
        <y-th>*파일등록</y-th>
        <y-td>
          <el-row>
            <el-col :span="12">
              <el-text tag="b"> 설정대상 <br /><br /></el-text>
              <el-text style="font-size: 12px">
                A열 = 조직<br />
                B열 = 로그인아이디<br />
                C열 = 이름<br />
                D열 = 이메일<br />
                E열 = 연락처<br />
                F열 = 주소<br />
                G열 = 권한<br />
                H열 = 상태<br />
                I열 = 점수<br />
                J열 = 등록일<br />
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
      <el-button size="small" @click="data.visibleMulti = false">취소</el-button>
      <el-button size="small" type="primary" @click="clickMultiSubmit">등록</el-button>
    </template>
  </el-dialog>

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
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
  visibleViewLicense: false,
  visibleFacility: false,
  search: {
    memName: '',
    memStat: '02',
    compName: '',
    page: {},
    // department: 0,
  },
  searchMember: {
    memId: '',
    page: {pageNo: 1, pageSize: 50,},
  },
  memCert: util.clone(memCert),
  company: {},
  member: {},
  deptList: [],
  statuss: [
    { id: '', name: '전체' },
    { id: '01', name: '승인대기' },
    { id: '02', name: '사용' },
    { id: '03', name: '사용 중지' },
  ],
  customers: [],
  approval: {
    status: 1,
    page: 1,
    pagesize: 20,
    // item: util.clone(item),
    visible: false,
    visibleView: false,
    visibleOk: false,
    items: [],
    total: 0,
  },
  license: {
    items: [],
    total: 0,
  },
  summary: {
    useCnt: 0,
    waitCnt: 0,
    totalCnt: 0,
    score: 0,
    totalscore: 0,
  },
});

// let selectMember = {};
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

async function clickSearch(num) {
  // console.log("clickSearch ->" + num)
  await getItems(true)
}

const showMemberForm = () => {
  data.visible = true;
}

const searchMember = async () => {
  const memId = data.searchMember.memId;
  if(util.isEmpty(memId)) {
    util.alert("검색할 아이디를 입력하세요.");
    return;
  }
  const res = await model.find(memId);
  if(util.checkResponse(res)) {
    data.member = res.member;
    console.log(res);
  }
}

/**
 * 점검자 추가
 */
const addInspectMember = async() => {
  const memSeq = data.member.memSeq;
  if(util.isEmpty(memSeq)) {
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
    data.deptList = [{deptSeq: '', deptName: data.session.compName}, ...res.deptList];
  }
  


  // res = await Userlist.memSummary();
  // if(util.checkResponse(res)) {
  //   // console.log(res)
  //   data.summary = res.summary
  //   // console.log(data.status)
  // }
  
}

const listMember = async(memStat:string) => {
  data.search.memStat = memStat;
  getItems(true);
}

async function getItems(reset) {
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
    data.page.pageNo = 1
    data.items = []
  }
  data.search.page = data.page
  let res = await Userlist.listTfMember(data.search)
  if(util.checkResponse(res)) {
    data.page = res.page;
    let items = res.memberList;
    console.log(res)
    data.total = data.page.totalCnt

    if(reset === true || data.page.pageNo === 1) {
      data.items = items;
    } else {
      data.items.push(...items)
    }
    

    data.page.pageNo++
  }
  } finally {
    util.loading(false);
    isFetchingItems.value = false
  }
  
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

function clickApprovalManage() {
  data.approval.status = 1
  getApproval(1)
  data.approval.visible = true
}

async function clickApprovalOk(item) {
  data.item = util.clone(item)
  data.approval.visibleOk = true
}

function clickUpdate(item, index) {
  // console.log(item)
  // console.log(item.memType)
  // const label = index.label;
  // if(item.memType === "10") {
  //   alert("대표계정 정보는 변경할 수 없습니다.");
  //   return
  // }
  // if (index.no == 0) {
  //   return
  // }

  // // if (index.no == 11) {
  // //   return
  // // }

  // if (index.no == 12) {
  //   return
  // }

  // data.item = util.clone(item)
  // data.item.passwd2 = data.item.passwd
  // data.visible = true
}

onMounted(async () => {
  data.session = store.getters['getUser']

  util.loading(true)

  await initData()
  await getItems()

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
  if(util.isEmpty(data.item.deptSeq)) {
    util.alert("가입시킬 조직을 선택하세요.");
    return;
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
      deptSeq: data.item.deptSeq,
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
  for(const mem of listSelection.value) {
    seqs += mem.memSeq + ",";
  }
  seqs = seqs.substring(0, seqs.length - 1);
  console.log(seqs);
  console.log(listSelection.value)
  util.confirm('소속회원을 삭제 하시겠습니까', async function () {
    util.loading(true)
    const res = await model.removeMulti({seqs});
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
    bdType: '02',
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

function getTotalscore(value) {
  value = Number(value)
  if (value == 0) {
    return 0
  }

  return value.toFixed(1)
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
