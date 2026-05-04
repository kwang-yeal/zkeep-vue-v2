<template>
  <Title title="지로 청구 및 관리" />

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
      
        <el-radio-group v-model="data.search.billStat">
          <el-radio value="">전체</el-radio>
          <el-radio value="10">수금</el-radio>
          <el-radio value="01">미수</el-radio>
          <el-radio value="02">부분수금</el-radio>
        </el-radio-group>
      
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">정렬순서</div>
      </template>
      <div style="display: flex; justify-content: space-between">
      <el-select v-model="data.page.orderBy" placeholder="최신순" size="small" style="margin-left: 5px; width: 200px">
        <el-option v-for="item in data.orderTypes" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
      <div style="flex: 1; display: flex; align-items: center;">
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
      <el-button v-if="canWrite" size="small" type="primary" @click="clickGiroMultiInput" style="margin-right: -5px">e지로 업로드</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickGiroMulti">지로발행</el-button>
    </div>
  </div>

  <div class="wrapper">
    <div class="table-wrapper">
  <!-- 메인 리스트 테이블 영역 -->
  <h3>검색결과 {{data.total}}건</h3>
  <el-table :data="data.items" border :height="height(300)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <el-table-column type="selection" width="40" align="center" />
    <el-table-column prop="contract.compCntrNo" width="80" align="right" label="고객번호" />
    <el-table-column prop="billTargetName" label="청구단위" align="center" width="80" />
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
    <el-table-column prop="billDate" label="청구일" align="center" width="80" :formatter="util.tableDate" />
    <el-table-column prop="dueDate" label="납부기한" align="center" width="80" :formatter="util.tableDate" />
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
    <el-table-column prop="contract.checkMemName" label="점검자" align="left" width="80" />
    <el-table-column prop="contract.taxMemName" label="회계담당자" align="left" width="80" />
    <el-table-column prop="contract.taxMemTel" label="연락처" align="left" />
    <el-table-column prop="contract.taxMemEmail" label="이메일" align="left" />
    <el-table-column prop="giroFlagName" label="지로" align="center" width="70" />
  </el-table>
  </div>
  </div>

  <el-dialog v-model="data.visibleSetting" width="800px">
    <y-table>
      <y-tr>
        <y-th style="width: 80px">소식란</y-th>
        <y-td>
          <el-input type="hidden" v-model="data.item.billSeq" />
          <el-input :rows="5" type="textarea" v-model="data.item.giroMsg" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancelSetting">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmitSetting">등록</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleGiro" width="800px">
    <el-upload :action="data.upload" :headers="headers" :multiple="true" :show-file-list="true" :on-success="handleFileSuccess" :auto-upload="false" v-model:file-list="data.files">
      <el-button size="small" type="success">지로 수금 파일 업로드</el-button>
    </el-upload>
    <template #footer>
      <el-button size="small" @click="clickCancelGiro">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmitGiro">등록</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import router from '~/router'
import { util, size, request } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Building, Billinglist, Company, Billing } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import type { UploadProps } from 'element-plus'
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
  giroMsg: '',
  regDtm: null
}

const data = reactive({
  session: {
    level: 0,
    company: 0,
  },
  id: 0,
  mode: 'normal',
  items: [] as any[],
  total: 0,
  page: {
    pageNo: 1,
    pageSize: 50,
    orderBy: '',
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
      compCntrNo: '',
    },
    billStat: '',
    seqs: null,
    page: {},
  },
  buildings: [] as any[],
  allbuildings: [] as any[],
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
  orderTypes: [
    {id: '', name: '최신순'},
    {id: 'check_mem_name', name: '점검자명'},
  ],
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [] as any[]
})

const setting = reactive({
  giroMsg: '',
})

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
}


/**
 * 지로 청구 목록 불러오기
 */
async function getItems(reset?: boolean) {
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
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  }
  // console.log("@@ getItems")
  data.search.page = data.page
  try {
    const res: any = await (model as any).find(data.search)
    console.log(res)
    if (util.checkResponse(res)) {
      const page = res.page
      data.page = page
      if (reset === true || page.pageNo === 1) {
        data.items = res.billList
      } else {
        data.items.push(...res.billList)
      }
      if (page.pageNo === 1 || page.totalCnt > 0) {
        data.total = page.totalCnt
      }
      data.page.pageNo++
    }
  } finally {
    isFetchingItems.value = false
  }
}

function clickInsert() {
  data.item = util.clone(item)
  data.visible = true
}

function clickUpdate(item: any, index: any) {
  console.log(item)
  data.item = util.clone(item);
  data.visibleSetting = true;
  return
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
const listSelection = ref<any[]>([])
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)

const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}

const toggleListSelection = (rows: any[] | undefined) => {
  if (rows) {
    rows.forEach(row => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
  }
}
const changeList = (val: any[]) => {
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

      await (Billing as any).remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  }, null)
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

      let res = await (Billing as any).get(value.id)
      res.item.status = status
      await (Extra as any).updateBilling(res.item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  }, null)
}

/// 지로발행
function clickGiroMulti() {
  let msg = "검색된 전체 지로를 다운로드 합니다.";
  let ids = listSelection.value.map(item => item.billSeq)
  
  const downloadSearch = util.clone(data.search) as any
  if (util.isEmpty(ids)) {
    delete downloadSearch.seqs
  } else {
    msg = "선택된 지로를 다운로드 합니다."
    downloadSearch.seqs = ids.join(',')
  }
  util.confirm(msg, async function () {
    
    util.loading(true)
    
    // const url = "/api/v1/download/giro/" + ids.join(',')
    const url = "/api/v1/download/giro?" + util.objectToQueryString(downloadSearch);
    const date = moment().format('YYYYMMDDhhmmss')
    const filename = `지로-${date}.pdf`

    await util.download(store, url, filename)

    util.loading(false);
  }, null)
}

function clickSetting() {
  data.visibleSetting = true
}

function clickCancelSetting() {
  data.visibleSetting = false
}

async function clickSubmitSetting() {
  util.loading(true)
  const param = {
    billSeq: data.item.billSeq,
    giroMsg: data.item.giroMsg,
  }
  const res = await model.update(param);
  util.loading(false)
  if(util.checkResponse(res)) {
    util.alert("저장되었습니다.");
    await getItems(true)
    data.visibleSetting = false
  }

  //util.info('등록되었습니다')

  
}

async function changeCompany(item: any) {
  console.log(item)
  let res: any = await (Building as any).find({
    company: item,
    orderby: 'b_name',
  })

  data.buildings = [{ id: 0, name: ' ' }, ...res.items]

  data.search.building = 0 as any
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
