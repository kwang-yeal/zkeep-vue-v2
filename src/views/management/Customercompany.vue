
<template>
  <Title title="고객 현황" />

  <div class="filter-toolbar">
    <el-input size="small" v-model="data.search.compName" placeholder="업체명" clearable style="width:160px" @keyup.enter="handleEnterKey" />
    <el-input size="small" v-model="data.search.ceoName" placeholder="대표자명" clearable style="width:130px" @keyup.enter="handleEnterKey" />
    <el-input size="small" v-model="data.search.bizNo" placeholder="사업자번호" clearable style="width:140px" @keyup.enter="handleEnterKey" />
    <div class="flt-actions">
      <button class="btn-reset" @click="resetSearch">초기화</button>
      <button class="btn-search" @click="clickSearch">검색</button>
      <el-button v-if="canWrite" size="small" @click="clickExcel">엑셀</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSingle">등록</el-button>
    </div>
  </div>

  <div class="page-card">
    <div class="page-card-bar">
      <span class="page-result-count">고객 <strong>{{ data.total }}</strong>개사</span>
    </div>
    <div class="wrapper">
      <div class="table-wrapper">
        <el-table
          size="small"
          :data="data.items"
          border
          :height="height(300)"
          @row-click="clickUpdate"
          ref="listRef"
          @selection-change="changeList"
          v-infinite="getItems"
          class="page-table"
          :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
          :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'36px', padding:'0 8px', boxSizing:'border-box' }"
        >
          <el-table-column type="selection" width="40" align="center" />
          <el-table-column prop="compName" label="고객명" align="left" min-width="120" show-overflow-tooltip />
          <el-table-column prop="ceoName" label="대표자" align="left" min-width="80" show-overflow-tooltip />
          <el-table-column prop="bizNo" label="사업자번호" align="center" width="120" :formatter="bizFmt" />
          <el-table-column label="주소" align="left" min-width="200" show-overflow-tooltip>
            <template #default="scope">{{ scope.row.compAddr }} {{ scope.row.compAddrDtl }}</template>
          </el-table-column>
          <el-table-column label="보유건물수" align="center" width="90">
            <template #default="scope">{{ scope.row.buildingCnt }}</template>
          </el-table-column>
          <el-table-column label="등록일" align="center" width="110">
            <template #default="scope">{{ util.timestampToDate(scope.row.regDtm) }}</template>
          </el-table-column>
          <el-table-column label="조회계정" align="center" width="100">
            <template #default="scope">
              <el-button v-if="canWrite" size="small" @click.stop="openIssueAccount(scope.row)">계정발급</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>

  <!-- 고객 등록 1단계 다이얼로그 -->
  <el-dialog v-model="data.visible" width="400px">
    <div style="margin-top: 20px" />
    <el-button size="large" type="success" @click="clickSingle">단건 등록</el-button>
    <el-button size="large" type="success" @click="clickMulti">일괄 등록</el-button>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
    </template>
  </el-dialog>
  <!-- 고객 일괄등록 화면 -->
  <el-dialog v-model="data.multi" width="800px">
    <y-table>
      <y-tr>
        <y-th>*파일등록</y-th>
        <y-td>
          <el-row>
            <el-col :span="12">
              <el-text tag="b"> 설정대상 <br /><br /></el-text>
              <el-text style="font-size: 12px">
                A열 = 건물명<br />
                B열 = 대표자<br />
                C열 = 사업자번호<br />
                D열 = 주소<br />
                E열 = 상세주소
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

  <!-- 
  고객 등록/수정 다이얼로그
  수정 시 건물정보 노출
  -->
  <el-dialog v-model="data.single" width="800px">
    <!-- <CompanyFormDialog ref="companyFormDialog" />  -->

    <Title title="기본 정보" />
    <y-table>
      <y-tr>
        <y-th style="width: 110px">고객 사업자명<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.compName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>사업자번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.bizNo" @change="checkCustBizNo" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.ceoName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.compZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.compAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.compAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.compTel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.compEmail" />
        </y-td>
      </y-tr>
    </y-table>

    <div style="display: flex; justify-content: space-between; gap: 5px" v-if="data.item.compSeq > 0">
      <Title title="건물 정보" />

      <div style="flex: 1; text-align: right; gap: 5; margin-top: 15px">
        <el-button v-if="canWrite" size="small" type="success" @click="clickInsertBuilding">건물 추가</el-button>
      </div>
    </div>

    <el-table :data="building.items" border height="200" @row-click="clickUpdateBuilding" ref="buildingRef" @selection-change="changeListBuilding" v-if="data.item.compSeq > 0">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="bdName" label="건물명" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" align="left" width="50" />
      <el-table-column prop="bdCeoName" label="대표자" align="left" width="80" />
      <el-table-column prop="bdBizNo" label="사업자번호" align="left" width="120" :formatter="bizFmt" />
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="clickCancel">닫기</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmitSingle">확인</el-button>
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
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmitBuilding">확인</el-button>
    </template>
  </el-dialog>

  <!-- 관리주체 조회계정 발급 다이얼로그 -->
  <el-dialog v-model="issueAccount.visible" title="관리주체 조회계정 발급" width="440px">
    <div style="padding:4px 2px;">
      <p style="margin:0 0 12px;font-size:13px;color:#475569;">고객사: <b style="color:#1f2937;">{{ issueAccount.compName }}</b> 에 로그인 계정을 발급합니다.</p>
      <template v-if="!issueAccount.done">
        <div style="display:flex;flex-direction:column;gap:8px;">
          <input class="flt-input" v-model="issueAccount.memId" placeholder="로그인 아이디 *" />
          <input class="flt-input" v-model="issueAccount.memName" placeholder="담당자명 *" />
          <input class="flt-input" v-model="issueAccount.memTel" placeholder="연락처 (선택)" />
          <input class="flt-input" v-model="issueAccount.memEmail" placeholder="이메일 (선택)" />
        </div>
        <p style="margin:10px 0 0;font-size:12px;color:#94a3b8;">발급 시 임시 비밀번호가 생성되며, 최초 로그인 후 변경하도록 안내해 주세요. 이 계정은 점검결과 조회·직접점검 중심의 관리주체 메뉴만 사용합니다.</p>
      </template>
      <template v-else>
        <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:8px;padding:14px;">
          <p style="margin:0 0 6px;font-weight:700;color:#166534;">✅ 계정이 발급되었습니다</p>
          <p style="margin:2px 0;font-size:13px;">아이디: <b>{{ issueAccount.resMemId }}</b></p>
          <p style="margin:2px 0;font-size:13px;">임시 비밀번호: <b style="color:#ED5C43;">{{ issueAccount.resTempPwd }}</b></p>
          <p style="margin:8px 0 0;font-size:12px;color:#64748b;">※ 임시 비밀번호는 지금만 표시됩니다. 고객사에 전달해 주세요.</p>
        </div>
      </template>
    </div>
    <template #footer>
      <el-button size="small" @click="issueAccount.visible = false">닫기</el-button>
      <el-button v-if="!issueAccount.done" size="small" type="primary" @click="submitIssueAccount">발급</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Building, Company, Customercompany, Customercompanylist, Uploadfile } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable, formatter } from 'element-plus'
import type { UploadProps } from 'element-plus'
import moment from 'moment'
import Extra from '~/models/extra'

const bizFmt = (_r: any, _c: any, v: any) => util.formatBizNo(v)
const telFmt = (_r: any, _c: any, v: any) => util.formatTel(v)
// import CompanyFormDialog from '~/components/dialog/CompanyFormDialog.vue'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

// 관리주체 조회계정 발급
const issueAccount = reactive({
  visible: false, done: false,
  compSeq: 0, compName: '',
  memId: '', memName: '', memTel: '', memEmail: '',
  resMemId: '', resTempPwd: '',
})
const openIssueAccount = (row: any) => {
  issueAccount.visible = true
  issueAccount.done = false
  issueAccount.compSeq = row.compSeq
  issueAccount.compName = row.compName
  issueAccount.memId = ''; issueAccount.memName = ''; issueAccount.memTel = ''; issueAccount.memEmail = ''
  issueAccount.resMemId = ''; issueAccount.resTempPwd = ''
}
const submitIssueAccount = async () => {
  if (!issueAccount.memId.trim()) { util.alert('로그인 아이디를 입력하세요.'); return }
  if (!issueAccount.memName.trim()) { util.alert('담당자명을 입력하세요.'); return }
  try {
    const res: any = await Company.issueCustomerAccount({
      compSeq: issueAccount.compSeq,
      memId: issueAccount.memId.trim(),
      memName: issueAccount.memName.trim(),
      memTel: issueAccount.memTel.trim(),
      memEmail: issueAccount.memEmail.trim(),
    })
    if (util.checkResult(res.result)) {
      const d = res.result.data || {}
      issueAccount.resMemId = d.memId
      issueAccount.resTempPwd = d.tempPwd
      issueAccount.done = true
    }
  } catch (e) { util.alert('발급 중 오류가 발생했습니다.') }
}

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = Customercompany

// const item = {
//   id: 0,
//   name: '',
//   companyno: '',
//   ceo: '',
//   tel: '',
//   email: '',
//   zip: '',
//   address: '',
//   addressetc: '',
//   type: 2,
//   date: '',
// }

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
  custSyncFlag: null,
  rcvSyncFlag: null,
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
    pageSize: 50
  },
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  // page: 1,
  // pagesize: 50,
  item: util.clone(company),
  visible: false,
  single: false,
  multi: false,
  search: {
    compName: null,
    ceoName: null,
    bizNo: null,
    page: null,
  },
  companys: [],
  users: [],
  types: [
    { id: 0, name: ' ' },
    { id: 1, name: '직영' },
    { id: 2, name: '위탁관리' },
  ],
  filelist: [],
  visibleBuilding: false,
})


const handleEnterKey = async (event) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}

/**
 * 검색
 */
async function clickSearch() {
  await getItems(true)
}

function resetSearch() {
  data.search.compName = ''
  data.search.ceoName = ''
  data.search.bizNo = ''
  clickSearch()
}

/**
 * 사업자번호 중복체크
 */
const checkCustBizNo = async () => {
  const bizNo = data.item.bizNo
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
      data.item.bizNo = ""
      return
    }
  }
}

async function initData() {}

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
  try {
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  }

  // let res = await Customercompanylist.find({
  //   name: data.search.text,
  //   page: data.page,
  //   pagesize: data.pagesize,
  //   company: data.session.company,
  //   startdate: data.search.startdate,
  //   enddate: data.search.enddate,
  //   orderby: 'c_name',
  // })
  data.search.page = data.page
  let res = await Customercompanylist.listCustomer(data.search)
  // let res = await Customercompanylist.listCustomer({
  //   page: data.page,
  // })
  console.log(res)
  let result = res.result
  if(result.code != 1) {
    util.alert(result.msg)
    return
  }
  // const customerList = res.customerList

  let items = []
  const customerList = res.customerList
  let page = res.page
  
  for (let i = 0; i < customerList.length; i++) {
    let item = customerList[i]

    item.index = (data.page.pageNo - 1) * data.page.pageSize + i
    items.push(item)
  }

  //data.total = page.totalCnt
  // data.items = data.items.concat(items)
  if(reset === true || page.pageNo === 1) {
    data.items = items;
  } else {
    data.items.push(...items)
  }
  if(page.pageNo === 1 || page.totalCnt > 0) {
      data.total = page.totalCnt;
    }
  

  data.page.pageNo++
  } finally {
    isFetchingItems.value = false
  }
}

/**
 * 고객 단건 등록 화면
 */
function clickSingle() {
  data.item = util.clone(company)
  // CompanyFormDialog.value?.readData(company);
  data.single = true
  data.visible = false
}

function clickMulti() {
  data.multi = true
  data.visible = false
}

/**
 * 고객 등록 화면 팝업 -> 단건등록, 멀티등록화면이 보임
 */
function clickInsert() {
  data.visible = true
}

// function clickInsert() {
//   data.item = util.clone(item)
//   data.visible = true
// }

function clickdowunload() {}

async function clickSubmit() {
  util.loading(true)

  let item = util.clone(data.item)

  if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.companyno) == false) {
    alert('사업자번호 양식이 맞지 않습니다')
    return    
  }

  if (item.id > 0) {
    await modelCustomer.update(item)
  } else {
    await modelCustomer.insert(item)
  }

  util.alert('저장되었습니다')

  util.loading(false)
}

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response)
  console.log(response.filename)
  console.log(response.originalfilename)
  external.filename = response.filename
  external.originalfilename = response.originalfilename
}

// async function readBuilding() {
//   let res = await Building.find({
//     custCompSeq: data.item.compSeq,
//   })

//   building.items = res.items
// }

async function selectCustomer() {
  const res = await Customercompanylist.selectCustomer({
    compSeq: data.item.compSeq
  })
  console.log(res)
  const result = res.result
  if(result.code != 1) {
    alert(result.msg)
    return
  }
  const customer = res.customer
  console.log(customer.buildingList)
  building.items = customer.buildingList
}

async function clickUpdate(item, index) {
  console.log(index)
  if (index == null) {
    return
  }

  if (index.no == 0) {
    return
  }

  if (index.no == 9) {
    return
  }

  data.item = util.clone(item)
  // 표시 표준화: 사업자번호/전화 포맷 (저장은 서버에서 숫자 정규화)
  if (data.item.bizNo) data.item.bizNo = util.formatBizNo(data.item.bizNo)
  if (data.item.compTel) data.item.compTel = util.formatTel(data.item.compTel)
  // data.visible = true

  // await readBuilding()
  await selectCustomer()
  data.single = true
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
  data.single = false
  data.multi = false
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
}

function clickDeleteMulti() {
  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let item = {
        id: value.id,
      }

      await Company.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

async function clickSubmitSingle() {
  let item = util.clone(data.item)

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
      util.info('저장 되었습니다')
      
    } else {
      util.alert(result.msg)
    }
  } else {
    item.company = data.session.compSeq
    const res = await Company.insert(param)
    // console.log(res)
    const result = res.result
    if(result.code === 1) {
      util.info('등록 되었습니다')
    } else {
      util.alert(result.msg)
    }
  }

  //

  await getItems(true)

  data.visible = false
  data.single = false
  util.loading(false)
}

function clickExcel() {
  let url = '/api/v1/download/customer/excel'
  let filename = `고객현황-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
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
  building.bdBizNo = util.formatBizNo(item.bdBizNo)	// 표시 표준화
  // building.contractvolumn = item.contractvolumn
  // building.district = item.district
  building.bdName = item.bdName
  building.bdCeoName = item.bdCeoName
  // building.periodic = item.periodic
  building.rcvZipcode = item.rcvZipcode
  building.rcvAddr = item.rcvAddr
  building.rcvAddrDtl = item.rcvAddrDtl
  building.rcvName = item.rcvName
  building.rcvTel = util.formatTel(item.rcvTel)	// 표시 표준화
  building.rcvEmail = item.rcvEmail
  building.posttel = item.posttel
  building.score = item.score
  building.totalweight = item.totalweight
  building.usage = item.usage
  building.volttype = item.volttype
  building.weight = item.weight
  console.log(building)
  building.visible = true
}

const bulidingRef = ref<InstanceType<typeof ElTable>>()
const buildingSelection = ref([])
const toggleBuildingSelection = rows => {
  if (rows) {
    rows.forEach(row => {
      bulidingRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    bulidingRef.value!.clearSelection()
  }
}
const changeListBuilding = val => {
  buildingSelection.value = val
}

function clickDeleteBuildingMulti() {
  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)
    console.log(buildingSelection.value);
    for (let i = 0; i < buildingSelection.value.length; i++) {
      let value = buildingSelection.value[i]
      console.log(value)
      return

      let item = {
        bdSeq: value.bdSeq,
      }

      await Building.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)
    // await readBuilding()
    await selectCustomer()

    util.loading(false)
  })
}

//건물 사업자정보가 고객정보와 동일 여부
function clickCheck() {
  console.log(data.item)
  if (building.check == false) {
    building.bdBizNo = data.item.bizNo
    building.bdCeoName = data.item.ceoName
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
  } else {
    building.rcvZipcode = ''
    building.rcvAddr = ''
    building.rcvAddrDtl = ''
    // building.rcvName = ''
    // building.rcvTel = ''
  }
}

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

async function clickSubmitBuilding() {
  console.log(building);
  let item = util.clone(building)
  console.log(item)

  if (item.bdName == '') {
    util.alert('건물명을 입력하세요')
    return
  }
  item.bdBizNo = util.isEmpty(item.bdBizNo) ? "" : item.bdBizNo.replace(/[^0-9]/g, '');
  if (!util.isEmpty(item.rcvTel)) item.rcvTel = util.normalizeTelForSave(item.rcvTel)	// 저장 정규화(표시 하이픈 제거)
  // if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
  //   alert('사업자번호 양식이 맞지 않습니다')
  //   return    
  // }
  if (!util.isEmpty(item.bdBizNo) && /^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
    alert('사업자번호 형식이 맞지 않습니다')
    return    
  }
  
  // item.status = 1
  item.custCompSeq = data.item.compSeq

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

function clickDownloadExcelExample() {
  let url = '/api/download/companyexample'
  let filename = `고객.xlsx`

  util.download(store, url, filename)
}

async function clickDataSubmit() {
  util.loading(true)

  let filename = external.files[0].response.filename
  await Extra.company(filename)

  clickCancel()

  util.alert('저장되었습니다')

  await getItems(true)

  util.loading(false)
}
</script>
