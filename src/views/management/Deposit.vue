<template>
  <Title title="매출 관리" />

  <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>

      <el-select size="small" v-model.number="data.search.company" placeholder="사업자" style="width: 150px; margin-right: 5px" @change="changeCompany">
        <el-option v-for="item in data.companys" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>

      <el-select size="small" v-model.number="data.search.building" placeholder="건물" style="width: 150px">
        <el-option v-for="item in data.buildings" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">납부기한</div>
      </template>
      <el-date-picker style="margin: 0px 10px 0px 0px; height: 24px; width: 150px" v-model="data.search.startbilldate" format="YYYY.MM.DD" value-format="YYYY-MM-DD" />
      <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.search.endbilldate" format="YYYY.MM.DD" value-format="YYYY-MM-DD" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">상태</div>
      </template>
      <div style="display: flex; justify-content: space-between">
        <el-radio-group v-model="data.search.status">
          <el-radio value="">전체</el-radio>
          <el-radio value="01">미수</el-radio>
          <el-radio value="02">부분미수</el-radio>          
          <el-radio value="10">완납</el-radio>
        </el-radio-group>
        <div style="flex: 1; display: flex; align-items: center; justify-content: right">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
        </div>
      </div>
    </el-descriptions-item>
  </el-descriptions>

  <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
    <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: 20px">삭제</el-button>          
    </div>
  </div>
  <!-- 메인 리스트 테이블 영역 -->
  <el-table :data="data.items" border :height="height(300)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList">
    <el-table-column type="selection" width="40" align="center" />
    <el-table-column label="청구대상 월" align="center" width="120">
      <template #default="scope"> 
        {{ util.viewDate(scope.row.billSmonth) }} ~ {{ util.viewDate(scope.row.billSmonth) }}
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
  </el-table>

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
      <el-table-column label="등록일" align="center" width="130">
        <template #default="scope">
          {{ util.timestampToDate(scope.row.payDtm) }}
        </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="deposit.visible = false">취소</el-button>      
    </template>
  </el-dialog>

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
            <el-radio-button size="small" value="03">현금</el-radio-button>
            <el-radio-button size="small" value="04">카드</el-radio-button>
            <el-radio-button size="small" value="05">CMS</el-radio-button>
            <el-radio-button size="small" value="06">기타</el-radio-button>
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
  // page: 1,
  // pagesize: 0,
  page: {
    pageNo: 1,
    pageSize: -1
  },
  item: util.clone(item),
  visible: false,  
  search: {
    company: 0,
    building: 0,
    status: '0',
    type: 0,
    startbilldate: '',
    endbilldate: '',
    duration: 1,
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
    { id: 2, name: '부분수금' },
    { id: 3, name: '수금' },
  ],
  durations: [
    { id: 1, name: '기간별' },
    { id: 2, name: '연도별' },
    { id: 3, name: '월별' },
  ],
  index: -1
})

async function clickSearch() {
  await getItems(true)
}

async function initData() {
  // let res = await model.init()
  // data.buildings = [{ id: 0, name: ' ' }]

  // data.companys = [{ id: 0, name: ' ' }, ...res.companys]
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
 * 전체 청구 목록 불러오기
 */
async function getItems() {
  // console.log("@@ getItems")
  const res = await model.find({
    billType: '02',
    page: data.page,
  })
  console.log(res)
  if(util.checkResult(res.result)) {
    // console.log("성공")
    const page = res.page
    data.total = page.totalCnt
    data.page = page

    data.items = res.billList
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

async function changeCompany(item) {
  console.log(item)
  let res = await Building.find({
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


const bulidingRef = ref<InstanceType<typeof ElTable>>()
const depositSelection = ref([])
const toggleDepositSelection = rows => {
  if (rows) {
    rows.forEach(row => {
      bulidingRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    bulidingRef.value!.clearSelection()
  }
}
const changeListDeposit = val => {
  depositSelection.value = val
}

async function readBillinghistory(id) {
  let res = await Billinghistory.find({
    billSeq: id
  })
  const result = res.result
  if(util.checkResult(res.result)) {
    console.log(res)
    deposit.items = res.billPayList
  }
}

async function clickUpdate(item, index) {
  console.log(item)
  data.index = index  
  deposit.item = util.clone(item)  

  await readBillinghistory(item.billSeq)
  
  deposit.visible = true
}

async function clickSave() {
  await Billing.update(deposit.item)

  let items = util.clone(data.items)
  items[deposit.item.index - 1] = util.clone(deposit.item)
  data.items = items
  
  util.alert('저장되었습니다')
}

async function clickDeleteDepositMulti() {
  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)

    let ids = []
    for (let i = 0; i < depositSelection.value.length; i++) {
      let value = depositSelection.value[i]

      let item = {
        id: value.id,
      }

      ids.push(item)      
    }

    await Extra.depositdelete({id: deposit.item.id, item: ids})

    await readBillinghistory(deposit.item.id)

    let index = deposit.item.index
    let res = await Billing.get(deposit.item.id)
    let billing = util.clone(deposit.item)
    billing.price = res.item.price
    billing.vat = res.item.vat
    billing.curPayMny = res.item.curPayMny
    deposit.item = billing

    let items = util.clone(data.items)
    items[index - 1] = util.clone(deposit.item)
    data.items = items

    util.loading(false)
  })  
}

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
 * 추금 추가 실행
 */
async function clickSubmitDeposit() {
  console.log("@@clickSubmitDeposit")
  let item = util.clone(deposit.temp)
  console.log(item)
  const payType = item.payType
  const payMny = util.getInt(item.payMny)

  console.log("deposit::")
  console.log(deposit)
  console.log("item::")
  console.log(item)
  console.log("billSeq::" + item.billSeq + ", " + item.item.billSeq)
  console.log(item.payType)
  console.log(item.payMny)
  
  item.company = deposit.item.company
  item.building = deposit.item.building
  item.billing = deposit.item.id

  // await Extra.deposit(item)
  const param = {
    billSeq: item.item.billSeq,
    payType,
    payMny,
    remark: item.remark,
  }
  console.log(param)
  const res = await Extra.addBillPay(param);
  const result = res.result
  if(util.checkResult(result)) {
    // console.log("@@ 수금처리 후 response")
    // console.log(res)
    const bill = res.bill
    const billPayList = bill.billPayList
    deposit.items = billPayList
    
    let items = util.clone(data.items)

    //변경될 row를 찾아서 수금액 등 업데이트
    const index = items.findIndex((e) => e.billSeq === bill.billSeq)
    items[index] = util.clone(bill)

    data.items = items

    util.alert("저장 되었습니다.");
    
    deposit.visibleInsert = false
  }
}
</script>
