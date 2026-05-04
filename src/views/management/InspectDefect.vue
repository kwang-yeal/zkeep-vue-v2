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
          <div style="text-align: center">점검기간</div>
        </template>
        <div class="date-range-block">
          <div class="date-range-row">
            <el-radio-group v-model="data.dateRangeMode" @change="onDateRangeModeChange">
              <el-radio-button label="all">전체</el-radio-button>
              <el-radio-button label="7days">7일간</el-radio-button>
              <el-radio-button label="month">이번달</el-radio-button>
            </el-radio-group>
          </div>
          <div class="date-range-row">
            <el-date-picker
              v-model="data.dateRange"
              type="daterange"
              unlink-panels
              range-separator="~"
              start-placeholder="시작일"
              end-placeholder="종료일"
              format="YYYY-MM-DD"
              value-format="YYYYMMDD"
              style="width: 300px"
            />
          </div>
        </div>
      </el-descriptions-item>
      <el-descriptions-item>
      <template #label>
        <div style="text-align: center">조치상태</div>
      </template>
      <div class="treat-line">
        <div class="treat-row">
          <el-checkbox v-model="data.allTreatStatChecked" label="전체" @change="checkTreatStat" />
          <el-checkbox-group v-model="data.treatStatList" @change="changeTreatStatCheck" class="treat-group">
            <el-checkbox
              v-for="item in data.treatStats"
              :key="item.id"
              :value="item.id"
              size="small"
            >
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검주기</div>
      </template>
      <div class="treat-line">
        <div class="treat-row">
          <el-checkbox v-model="data.allIntervalTypeChecked" label="전체" @change="checkIntervalType" />
          <el-checkbox-group v-model="data.intervalTypeList" @change="changeIntervalTypeCheck" class="treat-group">
            <el-checkbox
              v-for="item in data.intervalTypes"
              :key="item.id"
              :value="item.id"
              size="small"
            >
              {{ item.name }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">대상</div>
        </template>
        <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px"
          @keyup.enter="clickSearch" />
      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">점검자명</div>
        </template>
        <el-input v-model="data.search.insMember.memName" placeholder="점검자" style="margin-left: 5px; width: 150px"
          @keyup.enter="clickSearch" />

      </el-descriptions-item>
      <el-descriptions-item>
        <template #label>
          <div style="text-align: center">조치자명</div>
        </template>
        <el-input v-model="data.search.treatMember.memName" placeholder="조치자" style="margin-left: 5px; width: 150px"
          @keyup.enter="clickSearch" />

      </el-descriptions-item>
      <!-- <el-descriptions-item>
        <template #label>
          <div style="text-align: center">점검상태</div>
        </template>
        <el-select size="small" v-model="data.search.insStat" placeholder="상태" style="width: 100px">
          <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
        <div style="display: flex; align-items: center; justify-content: right">
          <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
        </div>

      </el-descriptions-item> -->


      <!-- <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button> -->
       
      
    </el-descriptions>
    <div class="search-actions">
      <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
    </div>
  </div>

  <!-- <KakaoMap :positions="[[33.450701, 126.570667]]" :positionName="data.positionName" v-if="data.positionName.length > 0" style="margin-bottom: 30px" /> -->
  <div class="wrapper">
    <div class="table-wrapper">
      <h3>검색결과 {{ data.total }}건</h3>
      <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef"
        @selection-change="changeList" v-infinite="getItems" :infinite-scroll-delay="500">
        <el-table-column prop="treatSeq" label="관리번호" align="center" min-width="30" />
        <el-table-column prop="insSeq" label="점검번호" align="center" min-width="30" />
        <el-table-column prop="inspectResult.insName" label="점검지명" align="left" min-width="100" />
        <el-table-column prop="building.bdName" label="건물명" align="left" min-width="80" />
        <el-table-column label="점검일" align="center" min-width="60">
          <template #default="scope">
            {{ util.stringToDtm(scope.row.insDtm) }}
          </template>
        </el-table-column>
        <el-table-column prop="inspectResult.itemName" label="결함항목" align="left" min-width="100" />
        <el-table-column prop="inspectResult.applyValue" label="판정값" align="left" min-width="40" />
        <el-table-column prop="treatMember.memName" label="조치자담당자" align="left" width="100" />
        <el-table-column prop="priorityName" label="중요도" align="center" min-width="50" />
        <el-table-column prop="treatStatName" label="상태" align="center" min-width="50" />
        <el-table-column prop="reqDtm" label="요청일" align="center" min-width="60">
          <template #default="scope">
            {{ util.timestampToDate(scope.row.reqDtm) }}
          </template>
        </el-table-column>
        <el-table-column prop="reqDtm" label="착수예정일" align="center" min-width="60">
          <template #default="scope">
            {{ util.stringToDtm(scope.row.treatSdate) }}
          </template>
        </el-table-column>
        <el-table-column prop="reqDtm" label="완료예정일" align="center" min-width="60">
          <template #default="scope">
            {{ util.stringToDtm(scope.row.treatEdate) }}
          </template>
        </el-table-column>
        <el-table-column prop="treatDtm" label="조치일" align="center" min-width="60">
          <template #default="scope">
            {{ util.timestampToDate(scope.row.treatDtm) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>

  <el-dialog v-model="data.visibleDefect" style="width: 600px;">
    <InspectDefectDialog :defectList="data.defectList" :editable="canWrite" />
    <template #footer>
      <el-button size="small" @click="data.visibleDefect = false">닫기</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickDefectSave">저장</el-button>
    </template>
  </el-dialog>

  <!-- <el-dialog v-model="data.visible" width="800px">
    <ReportInsert ref="reportInsert" />
    <template #footer>
      <el-button size="small" @click="clickCancel">닫기</el-button>
    </template>
  </el-dialog> -->

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, popScopeId, computed } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Building, Company, Inspect, Facility } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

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
    startDate: '',
    endDate: '',
  },
  dateRange: [] as any[],
  dateRangeMode: 'all' as 'all' | '7days' | 'month',
  allTreatStatChecked: true,
  allIntervalTypeChecked: true,
  scheduleList: [] as any[],
  defectList: [] as any[],
  schedule: {},
  item: util.clone(item),
  visibleDefect: false,
  visible: true,
  search: {
    page: {},
    building: { bdName: '' },

    insMember: {} as any,
    reqMember: {} as any,
    treatMember: {} as any,
    treatStats: '',
    intervalTypes: '',
  },
  companys: [] as any[],
  users: [] as any[],
  buildings: [] as any[],
  types: [
    { id: 0, name: ' ' },
    { id: 1, name: '직영' },
    { id: 2, name: '위탁관리' },
  ],
  treatStatList: ['00', '01', '02', '03', '04', '10'],  //조치상태 멀티
  intervalTypeList: ['01', '02', '03', '04'],  //점검주기 멀티
  treatStats: [
    { id: '00', name: '신규' },
    { id: '01', name: '내용확인' },
    { id: '02', name: '조치요청' },
    { id: '03', name: '조치중' },
    { id: '04', name: '조치완료' },
    { id: '10', name: '확인완료' },
  ],
  intervalTypes: [
    { id: '01', name: '월차' },
    { id: '02', name: '분기' },
    { id: '03', name: '반기' },
    { id: '04', name: '연차' },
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

async function getItems(reset: boolean) {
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
    if (data.total < data.page.pageSize) {
      console.log("total < pageSize")
      return;
    }
  }
  // 점검기간 바인딩 (YYYYMMDD)
  if (Array.isArray(data.dateRange) && data.dateRange.length === 2) {
    data.page.startDate = data.dateRange[0] ?? ''
    data.page.endDate = data.dateRange[1] ?? ''
  } else {
    data.page.startDate = ''
    data.page.endDate = ''
  }
  const treatStats = data.treatStatList.map(bt => `'${bt}'`).join(',');
  data.search.treatStats = treatStats;
  const intervalTypes = data.intervalTypeList.map(bt => `'${bt}'`).join(',');
  data.search.intervalTypes = intervalTypes;
  data.search.page = data.page
  console.log(data.search);
  const res = await model.listDefect(data.search) as any;
  if (util.checkResponse(res)) {
    console.log(res);
    // data.scheduleList = res.scheduleList;
    const items = (res.defectList ?? []) as any[];
    const page = (res.page ?? { pageNo: 1, pageSize: 50, totalCnt: 0 }) as any;
    data.page = page;
    if (reset === true || data.page.pageNo === 1) {
      data.items = items
    } else {
      data.items.push(...items)
    }
    if (page.pageNo === 1 || page.totalCnt > 0) {
      data.total = page.totalCnt;
    }
    data.page.pageNo++;
  }
  } finally {
    isFetchingItems.value = false
  }

}

// YYYYMMDD 포맷 함수
function formatYYYYMMDD(d: Date) {
  const year = d.getFullYear()
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const day = d.getDate().toString().padStart(2, '0')
  return `${year}${month}${day}`
}

// 라디오 선택에 따른 날짜 범위 적용
function onDateRangeModeChange(val: string | number | boolean | undefined) {
  const mode = String(val ?? 'all') as 'all' | '7days' | 'month'
  data.dateRangeMode = mode

  if (mode === 'all') {
    data.dateRange = []
    return
  }

  const today = new Date()

  if (mode === '7days') {
    const end = new Date(today)
    const start = new Date(today)
    start.setDate(start.getDate() - 7)
    data.dateRange = [formatYYYYMMDD(start), formatYYYYMMDD(end)]
    return
  }

  if (mode === 'month') {
    const y = today.getFullYear()
    const m = today.getMonth()
    const start = new Date(y, m, 1)
    const end = new Date(y, m + 1, 0)
    data.dateRange = [formatYYYYMMDD(start), formatYYYYMMDD(end)]
    return
  }
}

const changeTreatStatCheck = () => {
  data.allTreatStatChecked = data.treatStatList.length === data.treatStats.length
}

const checkTreatStat = () => {
  const allIds = data.treatStats.map((s: any) => s.id)
  if (data.allTreatStatChecked) {
    data.treatStatList = allIds
  } else {
    data.treatStatList = []
  }
}

const changeIntervalTypeCheck = () => {
  data.allIntervalTypeChecked = data.intervalTypeList.length === data.intervalTypes.length
}

const checkIntervalType = () => {
  const allIds = data.intervalTypes.map((s: any) => s.id)
  if (data.allIntervalTypeChecked) {
    data.intervalTypeList = allIds
  } else {
    data.intervalTypeList = []
  }
}

function clickInsert() {
  data.item = util.clone(item)
  data.visible = true
}

/**
 * 결함내역 및 조치사항 보기
 * @param item 
*/

let initTreatStat = '00';
const viewDefect = async (item: any) => {
  console.log(item);
  const param = item.treatSeq ? { treatSeq: item.treatSeq } : { insSeq: item.insSeq, grpSeq: item.grpSeq, grpAddSeq: item.grpAddSeq, itemSeq: item.itemSeq, itemAddSeq: item.itemAddSeq };
  util.loading(true);
  const res = await model.listDefect(param) as any;
  if (util.checkResponse(res)) {
    console.log(res);
    data.defectList = (res.defectList ?? []) as any[];
    // 초기 처리상태 기록 및 문자열화
    initTreatStat = data.defectList[0].treatStat ?? '00';
    // for (const d of data.defectList) {
    //   const original = d?.treatStat;
    //   const initStr = original != null && original !== '' ? String(original) : '00';
    //   d.initialTreatStat = initStr;
    //   // 현재 treatStat을 문자열로 통일
    //   d.treatStat = d?.treatStat != null && d.treatStat !== '' ? String(d.treatStat) : initStr;
    // }
    console.log(data.defectList);
  }
  util.loading(false);


  data.visibleDefect = true;
}

const clickDefectSave = async () => {
  console.log("결함 처리 요청 저장");
  const list = (data.defectList ?? []) as any[];

  if (!list || list.length === 0) {
    console.log("저장 대상 없음");
    return;
  }

  // const data = list[0];
  // console.log(data);
  let selected: any = null;
  list.forEach((d: any, idx: number) => {
    selected = d;
    // console.log(d);
    // console.log(`[${idx + 1}] reqMsg:`, d?.reqMsg);
    // if(d.treatStat == '00') {
    //   util.alert('처리상태를 선택하세요.');
    //   return;
    // }
    
    // const curStat = parseInt(d.treatStat);
    // if(curStat < parseInt(initTreatStat)) {
    //   util.alert('처리상태 값을 이전 상태로 변경할 수 없습니다.');
    //   return;
    // }
    // const memSeq = d?.treatMember?.memSeq;
    // if (memSeq) {
    //   console.log(`[${idx + 1}] treatMember.memSeq:`, memSeq);
    // }
  });
  
  const treatSeq = selected?.treatSeq;
  const insSeq = selected?.insSeq;
  const grpSeq = selected?.grpSeq;
  const grpAddSeq = selected?.grpAddSeq;
  const itemSeq = selected?.itemSeq;
  const itemAddSeq = selected?.itemAddSeq;
  const priority = selected?.priority;
  const treatStat = selected?.treatStat;
  const reqMsg = selected?.reqMsg;
  const treatMemSeq = selected?.treatMember?.memSeq;
  const curStat = parseInt(treatStat);
  if(curStat === 0) {
    util.alert('처리상태를 선택하세요.');
    return;
  }
  if(curStat < parseInt(initTreatStat)) {
    util.alert('처리상태 값을 이전 상태로 변경할 수 없습니다.');
    return;
  }
  if (parseInt(treatStat) > 1 && !treatMemSeq) {
    util.alert('조치담당자를 선택하세요.');
    return;
  }
  let param: any = {
    priority: priority,
    treatStat: treatStat,
    reqMsg: reqMsg,
    treatMemSeq: treatMemSeq,
  }
  if(treatSeq) {
    param.treatSeq = treatSeq;
  } else {
    param.insSeq = insSeq;
    param.grpSeq = grpSeq;
    param.grpAddSeq = grpAddSeq;
    param.itemSeq = itemSeq;
    param.itemAddSeq = itemAddSeq;
  }
  console.log(param);
  const res: any = await model.reqInspectTreat(param);
  if(util.checkResponse(res)) {
    util.alert('저장되었습니다');
    data.visibleDefect = false;
    getItems(true);
  }
}

/**
 * pdf 보고서 보기
 * @param data 
 */
const viewPdf = (data: any) => {
  window.open(`${import.meta.env.VITE_APP_DOMAIN}${data.resultFile}`);
}

function clickUpdate(item: any) {
  //router.push(`/management/report/${item.id}`)
  // data.visible = true
  // console.log(reportInsert.value)
  // reportInsert.value?.readData(item.id)
  viewDefect(item);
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
  }, function () { })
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
  let items = (data.companys as any[]).filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return (items[0] as any).name
}

function getBuilding(id: any) {
  let items = (data.buildings as any[]).filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return (items[0] as any).name
}

function getUser(id: any) {
  let items = (data.users as any[]).filter((item: any) => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return (items[0] as any).name
}

function getPeriod(item: any) {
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

/* 조치상태 한 줄 배치 */
.treat-line {
  display: flex;
  align-items: flex-start;
  justify-content: flex-start;
  gap: 8px;
  flex-wrap: wrap;
}
.treat-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  overflow: visible;
  white-space: normal;
  max-width: 420px; /* 적당한 width에서 두 줄로 래핑 */
}
.treat-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.treat-group .el-checkbox {
  margin-right: 0;
}
.treat-row .el-checkbox {
  white-space: normal;
}
.date-range-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.date-range-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.search-actions {
  display: flex;
  justify-content: flex-end;
  margin: 8px 0 16px;
}
</style>
