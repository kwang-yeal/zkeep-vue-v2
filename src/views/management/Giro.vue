<template>
  <Title title="지로 청구 및 관리" />

  <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>

      <el-input v-model="data.search.custCompName" placeholder="고객명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />
      <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />

    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자명</div>
      </template>
      <el-input v-model="data.search.contract.checkMemName" placeholder="점검자명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">영업자명</div>
      </template>
      <el-input v-model="data.search.contract.salesMemName" placeholder="영업자명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">청구일</div>
      </template>
      <el-date-picker style="margin: 0px 10px 0px 0px; height: 24px; width: 150px" v-model="data.page.sdate1" format="YYYY.MM.DD" value-format="YYYYMMDD" />
      <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.page.edate1" format="YYYY.MM.DD" value-format="YYYYMMDD" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">납부기한</div>
      </template>
      <el-date-picker style="margin: 0px 10px 0px 0px; height: 24px; width: 150px" v-model="data.page.sdate2" format="YYYY.MM.DD" value-format="YYYYMMDD" />
      <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.page.edate2" format="YYYY.MM.DD" value-format="YYYYMMDD" />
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
        <div style="flex: 1; display: flex; align-items: center; justify-content: right">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
        </div>
      </div>
    </el-descriptions-item>
  </el-descriptions>
  <!-- 기능 버튼 영역 -->
  <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
    <div style="flex: 1; text-align: right; gap: 5">
      <!-- <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 20px">삭제</el-button> -->
      <!-- <el-button size="small" type="primary" @click="clickSetting" style="margin-right: 20px">출력설정</el-button> -->
      <el-button size="small" type="primary" @click="clickGiroMultiInput" style="margin-right: -5px">e지로 업로드</el-button>
      <el-button size="small" type="primary" @click="clickGiroMulti">지로발행</el-button>
    </div>
  </div>

  <!-- 메인 리스트 테이블 영역 -->
  <el-table :data="data.items" border :height="height(300)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList">
    <el-table-column type="selection" width="40" align="center" />
    <el-table-column label="청구대상 월" align="center" width="120">
      <template #default="scope"> 
        {{ util.viewDate(scope.row.billSmonth) }} ~ {{ util.viewDate(scope.row.billEmonth) }}
      </template>
    </el-table-column>
    <el-table-column label="기간" align="center" width="60">
      <template #default="scope"> {{ scope.row.period }}개월분 </template>
    </el-table-column>
    <el-table-column prop="summary" label="적요" align="left" />      
    <el-table-column label="고객명" align="left">
      <template #default="scope">
        {{ scope.row.custCompName }}
      </template>
    </el-table-column>
    <el-table-column label="건물" align="left">
      <template #default="scope">
        {{ scope.row.bdName }}
      </template>
    </el-table-column>
    <el-table-column prop="billTypeName" label="청구방법" align="center" width="80" />
    <el-table-column prop="billDate" label="납부기한" align="center" width="80" :formatter="util.tableDate" />
    <el-table-column label="공급가" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.supplyPrice) }} 원 </template>
    </el-table-column>
    <el-table-column label="부가세" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.vat) }} 원 </template>
    </el-table-column>
    <el-table-column label="총액" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.supplyPrice + scope.row.vat) }} 원 </template>
    </el-table-column>
    <el-table-column label="미수금액" align="right" width="80">
      <template #default="scope"> {{ util.money(scope.row.vat + scope.row.supplyPrice - scope.row.curPayMny) }} 원</template>
    </el-table-column>    
    <el-table-column label="상태" prop="billStatName" align="center" width="70">
    </el-table-column>
    <el-table-column prop="taxMemName" label="담당자" align="left" width="80" />
    <el-table-column prop="taxMemTel" label="연락처" align="left" />
    <el-table-column prop="taxMemEmail" label="이메일" align="left" />
    <el-table-column prop="giroFlagName" label="지로" align="center" width="70" />
  </el-table>

  <el-dialog v-model="data.visibleSetting" width="800px">
    <y-table>
      <y-tr>
        <y-th style="width: 80px">소식란</y-th>
        <y-td>
          <el-input :rows="5" type="textarea" v-model="setting.content" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소위치</y-th>
        <y-td> X : <el-input v-model="setting.x1" style="width: 50px" /> Y : <el-input v-model="setting.y1" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>금액</y-th>
        <y-td> X : <el-input v-model="setting.x2" style="width: 50px" /> Y : <el-input v-model="setting.y2" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>공급가액</y-th>
        <y-td> X : <el-input v-model="setting.x3" style="width: 50px" /> Y : <el-input v-model="setting.y3" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>세액</y-th>
        <y-td> X : <el-input v-model="setting.x4" style="width: 50px" /> Y : <el-input v-model="setting.y4" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>등록번호</y-th>
        <y-td> X : <el-input v-model="setting.x5" style="width: 50px" /> Y : <el-input v-model="setting.y5" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>수용가명</y-th>
        <y-td> X : <el-input v-model="setting.x6" style="width: 50px" /> Y : <el-input v-model="setting.y6" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>작성년월일</y-th>
        <y-td> X : <el-input v-model="setting.x7" style="width: 50px" /> Y : <el-input v-model="setting.y7" style="width: 50px" /> </y-td>
      </y-tr>

      <y-tr>
        <y-th>소식란</y-th>
        <y-td> X : <el-input v-model="setting.x8" style="width: 50px" /> Y : <el-input v-model="setting.y8" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>금액</y-th>
        <y-td> X : <el-input v-model="setting.x9" style="width: 50px" /> Y : <el-input v-model="setting.y9" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>고객코드</y-th>
        <y-td> X : <el-input v-model="setting.x10" style="width: 50px" /> Y : <el-input v-model="setting.y10" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>상호</y-th>
        <y-td> X : <el-input v-model="setting.x11" style="width: 50px" /> Y : <el-input v-model="setting.y11" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>성명</y-th>
        <y-td> X : <el-input v-model="setting.x12" style="width: 50px" /> Y : <el-input v-model="setting.y12" style="width: 50px" /> </y-td>
      </y-tr>
      <y-tr>
        <y-th>항목</y-th>
        <y-td> X : <el-input v-model="setting.x13" style="width: 50px" /> Y : <el-input v-model="setting.y13" style="width: 50px" /> </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancelSetting">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmitSetting">등록</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleGiro" width="800px">
    <el-upload :action="data.upload" :headers="headers" :multiple="true" :show-file-list="true" :on-success="handleFileSuccess" :auto-upload="false" v-model:file-list="data.files">
      <el-button size="small" type="success">지로 수금 파일 업로드</el-button>
    </el-upload>
    <template #footer>
      <el-button size="small" @click="clickCancelGiro">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmitGiro">등록</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { util, size, request } from '~/global'
import { User, Customer, Building, Billinglist, Company, Billing } from '~/models'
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
  regDtm: null
}

const data = reactive({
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
    pageSize: -1,
    sdate1: '',
    edate1: '',
    sdate2: '',
    edate2: '',
  },
  item: util.clone(item),
  visible: false,
  visibleSetting: false,
  visibleGiro: false,
  search: {
    billType: '01',
    custCompName: '',
    building: {
      bdName: '',
    },
    contract: {
      checkMemName: '',
      salesMemName: '',
    },
    billStat: '',
    page: {},
  },
  buildings: [],
  allbuildings: [],
  billStats: [
    {id: '', name: ' 선 택 '},
    {id: '01', name: '미수'},
    {id: '02', name: '부분미수'},
    {id: '10', name: '수금완료'},
  ],
  statuss: [
    { id: 0, name: ' ' },
    { id: 1, name: '미수금' },
    { id: 2, name: '수금' },
  ],
  durations: [
    { id: 1, name: '기간별' },
    { id: 2, name: '연도별' },
    { id: 3, name: '월별' },
  ],
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: []
})

const setting = reactive({
  contennt: '',
  x1: 0,
  y1: 0,
  x2: 0,
  y2: 0,
  x3: 0,
  y3: 0,
  x4: 0,
  y4: 0,
  x5: 0,
  y5: 0,
  x6: 0,
  y6: 0,
  x7: 0,
  y7: 0,
  x8: 0,
  y8: 0,
  x9: 0,
  y9: 0,
  x10: 0,
  y10: 0,
  x11: 0,
  y11: 0,
  x12: 0,
  y12: 0,
  x13: 0,
  y13: 0
})

async function clickSearch() {
  await getItems(true)
}


async function initData() {
  //지로정보를 미리 세팅하는 듯하나 지로양식 불러올 때 가져와도 됨

  // let res = await model.init()
  // data.buildings = [{ id: 0, name: ' ' }]

  // data.companys = [{ id: 0, name: ' ' }, ...res.companys]

  // let item = res.company
  // setting.content = item.content
  // for (let i = 1; i <= 13; i++) {
  //   setting[`x${i}`] = item[`x${i}`]
  //   setting[`y${i}`] = item[`y${i}`]
  // }
  
}

// async function getItems() {  
//   let res = await model.find({
//     name: data.search.text,
//     page: data.page,
//     pagesize: data.pagesize,
//     company: data.session.company,
//     building: data.search.building,
//     status: util.getInt(data.search.status),
//     startbilldate: data.search.startbilldate,
//     endbilldate: data.search.endbilldate,
//     orderby: 'bi_id desc',
//   })

//   console.log(res.items)

//   if (res.items == null) {
//     res.items = []
//   }

//   let items = []

//   for (let i = 0; i < res.items.length; i++) {
//     let item = res.items[i]

//     item.index = i + 1
//     items.push(item)
//   }

//   data.total = res.total
//   data.items = items
// }

/**
 * 지로 청구 목록 불러오기
 */
async function getItems(reset) {
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  }
  // console.log("@@ getItems")
  data.search.page = data.page
  const res = await model.find(data.search)
  console.log(res)
  if(util.checkResult(res.result)) {
    // console.log("성공")
    const page = res.page
    data.total = page.totalCnt
    data.page = page
    if(reset === true) {
      data.items = res.billList;
    } else {
      data.items.push(...res.billList)
    }
    
  }
}

function clickInsert() {
  data.item = util.clone(item)
  data.visible = true
}

function clickUpdate(item, index) {
  return
}

onMounted(async () => {
  data.session = store.getters['getUser']
  data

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

      await Billing.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

async function clickSubmit() {
  let item = util.clone(data.item)

  if (data.session.level == User.level.rootadmin) {
    if (item.company == 0) {
      util.alert('업체를 선택하세요')
      return
    }
  } else {
    item.company = data.session.company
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

function clickStatusMulti(status) {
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

      let res = await Billing.get(value.id)
      res.item.status = status
      await Extra.updateBilling(res.item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

function clickGiroMulti() {
  util.confirm('지로 출력하시겠습니까', async function () {
    
    let ids = listSelection.value.map(item => item.billSeq)
    if(util.isEmpty(ids)) {
      util.alert("데이터를 선택해주세요.");
      return;
    }
    // console.log(ids.join(','))
    
    util.loading(true)

    // await getItems(true)

    util.loading(false)
    const url = "/api/v1/download/giro/" + ids.join(',')
    const date = moment().format('YYYYMMDDhhmmss')
    const filename = `지로-${date}.pdf`

    util.download(store, url, filename)
  })
}

function clickSetting() {
  data.visibleSetting = true
}

function clickCancelSetting() {
  data.visibleSetting = false
}

async function clickSubmitSetting() {
  util.loading(true)

  let res = await Company.get(data.session.company)
  let item = util.clone(res.item)

  for (let i = 1; i <= 13; i++) {
    item[`x${i}`] = util.getFloat(setting[`x${i}`])
    item[`y${i}`] = util.getFloat(setting[`y${i}`])
  }

  item.content = setting.content

  await Company.update(item)

  //util.info('등록되었습니다')

  await getItems(true)

  data.visibleSetting = false
  util.loading(false)
}

async function changeCompany(item) {
  console.log(item)
  let res = await Building.find({
    company: item,
    orderby: 'b_name',
  })

  data.buildings = [{ id: 0, name: ' ' }, ...res.items]

  data.search.building = 0
}

async function clickGiroMultiInput() {
  data.files = []
  data.visibleGiro = true
}

function clickCancelGiro() {
  data.visibleGiro = false
}

/**
 * e지로 업로드 및 수금처리
 */
async function clickSubmitGiro() {
  if(data.files.length === 0) {
    util.alert("파일을 선택해주세요.")
    return
  }
  util.loading(true)
  console.log(data.files)
  // let filenames = data.files.map(item => item.response.filename)

  await Extra.externalgiro(data.files)
  //util.alert('등록되었습니다')
  data.visibleGiro = false
  await getItems(true)
  util.loading(false)
}

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response)
  console.log(response.filename)
  console.log(response.originalfilename)
}
</script>
