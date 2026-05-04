<template>
  <Title title="점검 일정/현황" />

  <!-- <y-table style="margin-bottom: 20px">
    <y-tr>
      <y-th>
        <div>전체</div>
        <div class="info">
          <span class="cnt">{{ info.status }}</span>
        </div>
      </y-th>
      <y-th>
        <div>대기</div>
        <div class="info">
          <span class="cnt">{{ info.status1 }}</span>
        </div>
      </y-th>
      <y-th>
        <div>진행</div>
        <div class="info">
          <span class="cnt">{{ info.status2 }}</span>
        </div>
      </y-th>
      <y-th>
        <div>완료</div>
        <div class="info">
          <span class="cnt">{{ info.status3 }}</span>
        </div>
      </y-th>
    </y-tr>
  </y-table> -->

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>
      <el-input v-model="data.search.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자명</div>
      </template>
      <el-input v-model="data.search.member.memName" placeholder="점검자" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />

    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검상태</div>
      </template>
      <el-select size="small" v-model="data.search.insStat" placeholder="상태" style="width: 100px">
        <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
      <div style="display: flex; align-items: center; justify-content: right">
        <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
      </div>

    </el-descriptions-item>
    

    <!-- <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button> -->
  </el-descriptions>
  </div>

  <!-- <KakaoMap :positions="[[33.450701, 126.570667]]" :positionName="data.positionName" v-if="data.positionName.length > 0" style="margin-bottom: 30px" /> -->
    <div class="wrapper">
      <div class="table-wrapper">
  <h3>검색결과 {{data.total}}건</h3>
  <el-table :data="data.items" border :height="height(337)" ref="listRef" @selection-change="changeList" v-infinite="getItems" :infinite-scroll-delay="500">
    <el-table-column prop="insSeq" label="일정코드" align="center" min-width="40" />
    <el-table-column prop="bdName" label="고객명(건물명)" align="left" min-width="80" />
    <el-table-column prop="insName" label="점검지명" align="left" />
    <el-table-column prop="intervalTypeName" label="점검 주기" align="left" width="80" />
    <el-table-column prop="member.memName" label="점검자" align="left" width="100" />
    <el-table-column prop="insStatName" label="점검상태" align="center" width="70">
      <template #default="scope">
        <el-button v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewResult(scope.row)">{{scope.row.insStatName}}</el-button>
        <span v-else>{{ scope.row.insStatName }}</span>
      </template>
    </el-table-column>
    <el-table-column label="보고서" align="center" width="80">
      <template #default="scope">
        <el-button v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewPdf(scope.row)">보고서</el-button>
      </template>
    </el-table-column>
    <el-table-column label="결함현황" align="center" width="100">
      <template #default="scope">
        <el-button v-if="Number(scope.row.defectCnt) > 0 " size="small" type="primary" @click="viewDefect(scope.row)">보기 [{{ scope.row.defectCnt }}]</el-button>
      </template>
    </el-table-column>
    
    <el-table-column label="점검일시" align="center" width="140">
      <template #default="scope"> {{ util.stringToDtm(scope.row.insDtm) }}</template>
    </el-table-column>
    <el-table-column label="등록일" align="center" width="140">
      <template #default="scope">
        {{ util.timestampToDate(scope.row.regDtm) }}
      </template>
    </el-table-column>
  </el-table>
  </div>
  </div>

  <el-dialog v-model="data.visibleInspect" style="width: 600px;">
    <InspectResult :schedule="data.schedule" />
  </el-dialog>

  <el-dialog v-model="data.visibleDefect" style="width: 600px;">
    <InspectDefectDialog :defectList="data.defectList" :editable="false" />
  </el-dialog>

  <!-- <el-dialog v-model="data.visible" width="800px">
    <ReportInsert ref="reportInsert" />
    <template #footer>
      <el-button size="small" @click="clickCancel">닫기</el-button>
    </template>
  </el-dialog> -->

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, popScopeId } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { User, Customer, Building, Company, Inspect, Facility } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const model = Inspect

const item = {
  insSeq: 0,
  insName: '',
  bdName: '',
  intervalTypeName: '',
  insCnt: 0,
  insDtm: '',
  insStatName: '',
  insResult: '',
  resultFile: '',
  memName: '',
  memId: '',
  memTel: '',
}

const info = reactive({
  status: 0,
  status1: 0,
  status2: 0,
  status3: 0,
})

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
    totalCnt: 0,
  },
  scheduleList: [],
  schedule: {} as any,
  item: util.clone(item),
  visibleInspect: false,
  visibleDefect: false,
  visible: true,
  defectList: [] as any[],
  search: {
    page: {},
    bdName: '',
    member: {} as any,
    insStat: '',
  },
  companys: [] as any[],
  users: [] as any[],
  buildings: [] as any[],
  types: [
    { id: 0, name: ' ' },
    { id: 1, name: '직영' },
    { id: 2, name: '위탁관리' },
  ],
  statuss: [
    { id: '', name: '전체' },
    { id: '01', name: '신규' },
    { id: '02', name: '점검중' },
    { id: '03', name: '작성완료' },
    { id: '10', name: '점검완료' },
  ],
  target: 0,
  positionName: [],
})

const reportInsert = ref({})

async function clickSearch() {
  await getItems(true)
}

async function initData() {
}

async function getItems(reset:boolean) {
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
    data.items = [] as any[]
  } else {
    if(data.total < data.page.pageSize) {
      console.log("total < pageSize")
      return;
    }
  }
  data.search.page = data.page

  const res = await model.find(data.search) as any;
  if(util.checkResponse(res)) {
    console.log(res);
    const items = (res.scheduleList ?? []) as any[];
    const page = (res.page ?? { pageNo: 1, pageSize: 50, totalCnt: 0 }) as any;
    data.page = page;
    if(reset === true || data.page.pageNo === 1) {
      data.items = items
    } else {
      data.items.push(...items)
    }
    if(page.pageNo === 1 || page.totalCnt > 0) {
      data.total = page.totalCnt;
    }
    data.page.pageNo++;
  }
  } finally {
    isFetchingItems.value = false
  }

  // if (res.items == null) {
  //   res.items = []
  // }

  // let items = []
  // data.positionName = []

  // for (let i = 0; i < res.items.length; i++) {
  //   let item = res.items[i]

  //   item.index = i + 1
  //   data.positionName.push(item.extra.building.address)
  //   items.push(item)
  // }

  // data.total = res.total
  // data.items = items
  // console.log(data.positionName)
}

function clickInsert() {
  data.item = util.clone(item)
  data.visible = true
}

/**
 * 점검결과 보기
 * @param item 
 */
 const viewResult = async (item: any) => {
  console.log(item);
  // data.insSeq = item.insSeq;
  // console.log(data.insSeq);

  util.loading(true);
  // console.log("getItems");
  const res = await Facility.selectInspect(item.insSeq) as any;
  if(util.checkResponse(res)) {
      console.log(res);
      data.schedule = res.schedule ?? {};
      const grpList = ((data.schedule.inspectGroupList ?? []) as any[]).filter((grp: any) => grp.installFlag == '01');
      data.schedule.inspectGroupList = grpList;
      console.log(data.schedule);
  }
  util.loading(false);


  data.visibleInspect = true;
}

const viewDefect = async (item: any) => {
  console.log(item);
  util.loading(true);
  const res = await model.listDefect({insSeq: item.insSeq}) as any;
  if(util.checkResponse(res)) {
      console.log(res);
      data.defectList = (res.defectList ?? []) as any[];
      console.log(data.defectList);
  }
  util.loading(false);


  data.visibleDefect = true;
}

/**
 * pdf 보고서 보기
 * @param data 
 */
const viewPdf = (data: any) => {
  window.open(`${import.meta.env.VITE_APP_DOMAIN}${data.resultFile}`);
}

function clickUpdate(item: any, index: number) {
  //router.push(`/management/report/${item.id}`)
  // data.visible = true
  // console.log(reportInsert.value)
  // reportInsert.value?.readData(item.id)
  viewResult(item);
}

onMounted(async () => {
  data.visible = false
  data.session = store.getters['getUser']

  util.loading(true)

  await initData()
  await getItems(true)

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
const listSelection = ref<any[]>([])
const toggleListSelection = (rows: any[]) => {
  if (rows) {
    rows.forEach((row: any) => {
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

      await model.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  }, function () {})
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
    util.alert('고객명을 선택하세요')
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

function getCompany(id: any) {
  let items = data.companys.filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getBuilding(id: any) {
  let items = data.buildings.filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getUser(id: any) {
  let items = data.users.filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getPeriod(item) {
  const titles = ['월차', '분기', '반기', '연차']

  return titles[item.period] + ' ' + item.number + '차'
}
</script>
<style>
.info {
  text-align: center;
  font-size: 24px;
  padding: 6px 0px;
}

.cnt {
  color: #f56c6c;
}

.sep {
  font-size: 18px;
}
</style>
