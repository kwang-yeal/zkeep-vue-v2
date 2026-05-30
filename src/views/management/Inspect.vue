<template>
  <!-- ▸ 검색 툴바 (단일 행 · 반응형) -->
  <div class="filter-toolbar">
    <el-input
      size="small" v-model="data.search.bdName"
      placeholder="업체명 검색" clearable
      style="width:148px" @keyup.enter="clickSearch"
    />
    <el-input
      size="small" v-model="data.search.member.memName"
      placeholder="점검자" clearable
      style="width:118px" @keyup.enter="clickSearch"
    />
    <el-select size="small" v-model="data.search.insStat"
      placeholder="상태" clearable style="width:96px">
      <el-option v-for="s in data.statuss" :key="s.id" :label="s.name" :value="s.id" />
    </el-select>
    <div class="flt-date">
      <el-date-picker size="small" v-model="data.search.startDate"
        type="date" placeholder="시작일" value-format="YYYY.MM.DD" style="width:112px" />
      <span class="date-sep">~</span>
      <el-date-picker size="small" v-model="data.search.endDate"
        type="date" placeholder="종료일" value-format="YYYY.MM.DD" style="width:112px" />
    </div>
    <div class="flt-actions">
      <button class="btn-reset" @click="resetSearch">초기화</button>
      <button class="btn-search" @click="clickSearch">검색</button>
    </div>
  </div>

  <!-- ▸ KPI 카드 -->
  <div class="ins-kpi-row">
    <div class="ins-kpi-card" style="--kc:#3B82F6">
      <div class="ins-kpi-num">{{ data.total }}<span class="ins-kpi-unit">건</span></div>
      <div class="ins-kpi-lbl">전체 점검</div>
    </div>
    <div class="ins-kpi-card" style="--kc:#10B981">
      <div class="ins-kpi-num">{{ kpiComplete }}<span class="ins-kpi-unit">건</span></div>
      <div class="ins-kpi-lbl">점검완료<span class="ins-kpi-pct" v-if="data.total>0"> {{ kpiPct(kpiComplete) }}</span></div>
    </div>
    <div class="ins-kpi-card" style="--kc:#F59E0B">
      <div class="ins-kpi-num">{{ kpiProgress }}<span class="ins-kpi-unit">건</span></div>
      <div class="ins-kpi-lbl">진행중<span class="ins-kpi-pct" v-if="data.total>0"> {{ kpiPct(kpiProgress) }}</span></div>
    </div>
    <div class="ins-kpi-card" style="--kc:#F26E52">
      <div class="ins-kpi-num">{{ kpiNew }}<span class="ins-kpi-unit">건</span></div>
      <div class="ins-kpi-lbl">신규<span class="ins-kpi-pct" v-if="data.total>0"> {{ kpiPct(kpiNew) }}</span></div>
    </div>
  </div>

  <!-- ▸ 목록 카드 -->
  <div class="ins-table-card">
    <div class="ins-table-bar">
      <span class="ins-result-count">점검결과 <strong>{{ data.total }}</strong>건</span>
    </div>
    <div class="wrapper">
      <div class="table-wrapper">
      <el-table
        size="small"
        :data="data.items"
        border
        :height="height(340)"
        ref="listRef"
        @selection-change="changeList"
        v-infinite="getItems"
        :infinite-scroll-delay="500"
        class="ins-table"
        :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
        :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'36px', padding:'0 8px', boxSizing:'border-box' }"
      >
        <el-table-column prop="insSeq" label="번호" align="center" width="58" />
        <el-table-column prop="bdName" label="업체명(건물명)" align="left" min-width="110" show-overflow-tooltip />
        <el-table-column prop="insName" label="점검지명" align="left" min-width="140" show-overflow-tooltip />
        <el-table-column prop="intervalTypeName" label="주기" align="center" width="58" />
        <el-table-column prop="insCnt" label="차수" align="center" width="46" />
        <el-table-column label="점검일" align="center" width="92">
          <template #default="scope">{{ scope.row.insDtm ? (util.stringToDtm(scope.row.insDtm)||'').slice(0,10) : '-' }}</template>
        </el-table-column>
        <el-table-column prop="member.memName" label="점검자" align="center" min-width="64" show-overflow-tooltip />
        <el-table-column label="상태" align="center" min-width="72">
          <template #default="scope">
            <span
              :class="['ins-badge', statBadgeClass(scope.row.insStat)]"
              :style="Number(scope.row.insStat)>=3 ? 'cursor:pointer' : ''"
              @click="Number(scope.row.insStat)>=3 ? viewResult(scope.row) : undefined"
            >{{ scope.row.insStatName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="보고서" align="center" width="70">
          <template #default="scope">
            <button v-if="Number(scope.row.insStat)>=3" class="sb sb-blue" @click="viewPdf(scope.row)">보고서</button>
          </template>
        </el-table-column>
        <el-table-column label="결함" align="center" min-width="66">
          <template #default="scope">
            <button v-if="Number(scope.row.defectCnt)>0" class="sb sb-blue" @click="viewDefect(scope.row)">보기 [{{ scope.row.defectCnt }}]</button>
            <span v-else class="ins-dash">-</span>
          </template>
        </el-table-column>
        <el-table-column label="등록일" align="center" width="92">
          <template #default="scope">{{ util.timestampToDate(scope.row.regDtm) }}</template>
        </el-table-column>
        <el-table-column label="관리" align="center" width="56">
          <template #default="scope">
            <button v-if="isHeadAccount" class="sb sb-red" @click="deleteInspect(scope.row)">삭제</button>
          </template>
        </el-table-column>
      </el-table>
      </div>
    </div>
  </div>

  <el-dialog v-model="data.visibleInspect" style="width:600px">
    <InspectResult :schedule="data.schedule" />
  </el-dialog>
  <el-dialog v-model="data.visibleDefect" style="width:600px">
    <InspectDefectDialog :defectList="data.defectList" :editable="false" />
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick, popScopeId } from 'vue'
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
    startDate: '',
    endDate: '',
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

const isHeadAccount = computed(() => {
  const mt = store.getters['getUser']?.memType
  return mt === '09' || mt === '10'
})

async function deleteInspect(row: any) {
  const confirmed = confirm(`선택한 점검기록을 삭제하시겠습니까?\n삭제된 점검기록은 복구할 수 없습니다.`)
  if (!confirmed) return
  util.loading(true)
  try {
    const res = await Inspect.deleteSchedule(row.insSeq)
    if (res?.result?.code === 1) {
      alert('삭제되었습니다.')
      await getItems(true)
    } else {
      alert('오류: ' + (res?.result?.msg || '알 수 없는 오류'))
    }
  } catch (e) {
    alert('삭제 중 오류가 발생했습니다.')
  } finally {
    util.loading(false)
  }
}

function clickUpdate(item: any, index: number) {
  //router.push(`/management/report/${item.id}`)
  // data.visible = true
  // console.log(reportInsert.value)
  // reportInsert.value?.readData(item.id)
  viewResult(item);
}

let _resizeTimer: ReturnType<typeof setTimeout> | null = null
const handleResize = () => {
  if (_resizeTimer) clearTimeout(_resizeTimer)
  _resizeTimer = setTimeout(() => {
    const tableEl = (listRef.value as any)?.$el as HTMLElement | undefined
    if (tableEl) tableEl.style.width = ''
    nextTick(() => { listRef.value?.doLayout() })
  }, 100)
}

onMounted(async () => {
  data.visible = false
  data.session = store.getters['getUser']

  window.addEventListener('resize', handleResize)

  util.loading(true)

  await initData()
  await getItems(true)

  util.loading(false)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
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

const kpiComplete = computed(() => (data.items as any[]).filter((i: any) => i.insStat === '10').length)
const kpiProgress = computed(() => (data.items as any[]).filter((i: any) => i.insStat === '02').length)
const kpiNew = computed(() => (data.items as any[]).filter((i: any) => i.insStat === '01').length)
function kpiPct(n: number) {
  if (!data.total) return '0%'
  return Math.round(n / data.total * 100) + '%'
}
function statBadgeClass(insStat: string) {
  const map: Record<string, string> = { '01': 'badge-new', '02': 'badge-prog', '03': 'badge-draft', '10': 'badge-done' }
  return map[insStat] || 'badge-default'
}
function resetSearch() {
  data.search.bdName = ''
  data.search.member = {} as any
  data.search.insStat = ''
  data.search.startDate = ''
  data.search.endDate = ''
  clickSearch()
}
function getPeriod(item) {
  const titles = ['월차', '분기', '반기', '연차']

  return titles[item.period] + ' ' + item.number + '차'
}
</script>
<style>
/* ══════════════════════════════
   필터 툴바
══════════════════════════════ */
.filter-toolbar {
  --flt-h: 28px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  padding: 8px 14px;
  background: #fff;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  margin-bottom: 10px;
}
.flt-date {
  display: flex;
  align-items: center;
  gap: 4px;
}
.date-sep { color: #9CA3AF; font-size: 13px; user-select: none; }
.flt-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* el-input 수직 정렬 */
.filter-toolbar .el-input { height: var(--flt-h); }
.filter-toolbar .el-input__wrapper {
  height: var(--flt-h) !important;
  box-sizing: border-box !important;
  padding-top: 0 !important; padding-bottom: 0 !important;
  display: flex !important; align-items: center !important;
  box-shadow: 0 0 0 1px #D1D5DB inset !important;
  border-radius: 6px !important;
}
.filter-toolbar .el-input__inner {
  height: 100% !important;
  line-height: var(--flt-h) !important;
  font-size: 12.5px !important;
}
.filter-toolbar .el-input__prefix,
.filter-toolbar .el-input__suffix {
  display: flex !important; align-items: center !important;
}

/* el-select 수직 정렬 */
.filter-toolbar .el-select { height: var(--flt-h); }
.filter-toolbar .el-select .el-input__wrapper,
.filter-toolbar .el-select__wrapper {
  height: var(--flt-h) !important;
  min-height: unset !important;
  box-sizing: border-box !important;
  padding: 0 8px !important;
  display: flex !important; align-items: center !important;
  box-shadow: 0 0 0 1px #D1D5DB inset !important;
  border-radius: 6px !important;
}
.filter-toolbar .el-select__selected-item,
.filter-toolbar .el-select .el-input__inner { line-height: var(--flt-h) !important; }
.filter-toolbar .el-select__caret { display: flex !important; align-items: center !important; }

/* el-date-picker 수직 정렬 */
.filter-toolbar .el-date-editor { height: var(--flt-h) !important; }
.filter-toolbar .el-date-editor.el-input__wrapper,
.filter-toolbar .el-date-editor .el-input__wrapper {
  height: var(--flt-h) !important;
  box-sizing: border-box !important;
  padding-top: 0 !important; padding-bottom: 0 !important;
  display: flex !important; align-items: center !important;
  box-shadow: 0 0 0 1px #D1D5DB inset !important;
  border-radius: 6px !important;
}
.filter-toolbar .el-date-editor .el-input__inner {
  height: 100% !important;
  line-height: var(--flt-h) !important;
  font-size: 12.5px !important;
}
.filter-toolbar .el-input__prefix-inner { display: flex !important; align-items: center !important; }

/* 포커스 */
.filter-toolbar .el-input__wrapper:focus-within,
.filter-toolbar .el-input__wrapper.is-focus,
.filter-toolbar .el-date-editor.el-input__wrapper:focus-within,
.filter-toolbar .el-date-editor .el-input__wrapper:focus-within,
.filter-toolbar .el-select .el-input__wrapper.is-focus,
.filter-toolbar .el-select__wrapper.is-focused {
  box-shadow: 0 0 0 1.5px #f26e52 inset !important;
}

/* 버튼 */
.btn-reset {
  height: var(--flt-h, 28px);
  padding: 0 12px;
  border: 1px solid #D1D5DB;
  border-radius: 6px;
  background: #fff;
  color: #374151;
  font-size: 12.5px;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  white-space: nowrap;
  box-sizing: border-box;
  transition: border-color 0.12s, background 0.12s;
}
.btn-reset:hover { border-color: #9CA3AF; background: #F9FAFB; }
.btn-search {
  height: var(--flt-h, 28px);
  padding: 0 18px;
  border: none;
  border-radius: 6px;
  background: #f26e52;
  color: #fff;
  font-size: 12.5px; font-weight: 600;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  white-space: nowrap;
  box-sizing: border-box;
  transition: background 0.12s;
}
.btn-search:hover { background: #e05d42; }

/* 반응형 */
@media (max-width: 1100px) {
  .flt-actions { margin-left: 0; }
}

/* ══════════════════════════════
   KPI 카드
══════════════════════════════ */
.ins-kpi-row {
  display: grid;
  /* auto-fit: 120px 이상이면 4열, 컨테이너가 좁아지면 자동으로 2열로 */
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 10px;
}
.ins-kpi-card {
  min-width: 0;
  background: #fff;
  border: 1px solid #E5E7EB;
  border-left: 3px solid var(--kc, #3B82F6);
  border-radius: 8px;
  padding: 8px 14px 9px;
  box-sizing: border-box;
}
.ins-kpi-num {
  font-size: 22px;
  font-weight: 700;
  color: #111827;
  line-height: 1.15;
}
.ins-kpi-unit { font-size: 12px; font-weight: 500; color: #6B7280; margin-left: 1px; }
.ins-kpi-lbl { font-size: 11px; color: #6B7280; margin-top: 2px; white-space: nowrap; }
.ins-kpi-pct { color: #9CA3AF; }

/* ══════════════════════════════
   목록 카드
══════════════════════════════ */
.ins-table-card {
  width: 100%;
  background: #fff;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  overflow: hidden;
}
.ins-table-bar {
  padding: 6px 14px;
  border-bottom: 1px solid #F1F5F9;
  background: #FAFAFA;
  display: flex; align-items: center;
  border-radius: 8px 8px 0 0;
}

/* Building.vue와 동일한 .wrapper>.table-wrapper 구조로 el-table 래핑
   min-width:0 으로 flex 부모가 el-table inline width에 잠기지 않게 함 */

.ins-result-count { font-size: 12px; color: #6B7280; }
.ins-result-count strong { font-weight: 700; color: #1F2937; }

/* 테이블 */
.ins-table.el-table { border: none !important; border-radius: 0 !important; }
.ins-table.el-table .el-table__row:hover > td { background-color: #FFF7F2 !important; }
.ins-table.el-table td,
.ins-table.el-table th { border-color: #F1F5F9 !important; }
.ins-table.el-table .el-table__inner-wrapper::after { background-color: #F1F5F9 !important; }

/* 배지 */
.ins-badge {
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0 7px;
  border-radius: 4px;
  height: 20px;
  font-size: 11px; font-weight: 500;
  white-space: nowrap;
  box-sizing: border-box;
}
.badge-new   { background: #DCFCE7; color: #16A34A; }
.badge-prog  { background: #FFF7ED; color: #C2410C; }
.badge-draft { background: #EFF6FF; color: #2563EB; }
.badge-done  { background: #F5F3FF; color: #7C3AED; }
.badge-default { background: #F3F4F6; color: #6B7280; }

/* 소프트 버튼 */
.sb {
  display: inline-flex; align-items: center; justify-content: center;
  height: 22px; padding: 0 8px;
  border-radius: 4px;
  font-size: 11px; font-weight: 500;
  cursor: pointer; white-space: nowrap;
  border: 1px solid; box-sizing: border-box;
  transition: background 0.12s;
}
.sb-blue { background: #EFF6FF; border-color: #BFDBFE; color: #1D4ED8; }
.sb-blue:hover { background: #DBEAFE; }
.sb-red  { background: #FEF2F2; border-color: #FECACA; color: #B91C1C; }
.sb-red:hover  { background: #FEE2E2; }
.ins-dash { color: #D1D5DB; font-size: 12px; }

/* 기존 호환 */
.info { text-align:center; font-size:24px; padding:6px 0; }
.cnt  { color:#f56c6c; }
</style>
