<template>
  <Title title="완속충전기 현황" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">건물명</div>
      </template>
      <el-input v-model="data.search.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="clickSearch" />
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검상태</div>
      </template>
      <el-select v-model="data.search.checkStat" placeholder="점검상태" size="small" style="margin-left: 5px; width: 100px">
        <el-option v-for="item in data.checkStats" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
    </el-descriptions-item>
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자명</div>
      </template>
      <el-input v-model="data.search.inspectMember.memName" placeholder="점검자명" style="margin-left: 5px; width: 200px" @keyup.enter="clickSearch" />
      &nbsp;&nbsp;<el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
    </el-descriptions-item>
    </el-descriptions>
    

    <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="primary" style="margin-right: -5px">일괄등록</el-button>
      <!-- <el-button size="small" type="success" @click="clickSingle">등록</el-button> -->
    </div>
  </div>
  <div class="wrapper">
    <div class="table-wrapper">
  <h3>검색결과 {{data.total}}건</h3>
  
  <el-table :show-overflow-tooltip="true"  :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="mainListRef" @selection-change="changeList" v-infinite="getItems" :infinite-scroll-delay="500">
    <!-- <el-table-column type="selection" width="40" align="center" /> -->
    <el-table-column prop="bdSeq" label="설비번호" align="left" min-width="20" />
    <el-table-column prop="bdName" label="설비명" align="left" min-width="60"/>
    <el-table-column prop="weight" label="설비주소" align="left">
      <template #default="scope">
        {{scope.row.bdAddr}} {{scope.row.bdAddrDtl}}
      </template>      
    </el-table-column>
    <el-table-column prop="inspectMember.compName" label="소속업체" align="center" min-width="40" />
    <el-table-column prop="inspectMember.memName" label="점검자명" align="center" min-width="40" />
    <el-table-column prop="inspectMember.memTel" label="연락처" align="center" min-width="40" />
    <el-table-column prop="checkStatName" label="점검상태" align="center" min-width="40"/>
    <el-table-column label="결과보고서" align="center" min-width="40">
      <template #default="scope">
          <el-button  v-if="Number(scope.row.checkStat) >= 3 " size="small" type="primary" @click="viewPdf(scope.row)">보고서</el-button>
        </template>
    </el-table-column>
    <el-table-column label="설비현황" align="center" min-width="40">
      <template #default="scope">
        <el-button size="small" class="filter-item" type="primary" @click="clickFacility(scope.row.bdSeq)">설비현황</el-button>
      </template>
    </el-table-column>
  </el-table>  
</div>
</div>
<!-- 점검자 정보 -->
<el-dialog v-model="data.visibleInspector" width="800px">
    <y-table style="margin: 10px 0px">
      <y-tr>
        <y-th style="width: 80px">이름</y-th>
        <y-td>
          {{ data.item.inspectMember?.memName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>소속</y-th>
        <y-td>
          {{ data.item.inspectMember?.compName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.inspectMember?.memTel }}
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" type="primary" @click="clickInspector">점검자 변경</el-button>
      <!-- <el-button size="small" type="success" v-if="data.inspectorchange" @click="clickInspectorSave">저장</el-button> -->
      <el-button size="small" @click="data.visibleInspector = false">닫기</el-button>
    </template>
  </el-dialog>

  
  <el-dialog v-model="data.visible" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
      <el-input v-model="data.searchMember.memName" placeholder="회원명" style="width: 300px" @keyup.enter.native="clickSearch" />
      <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
    </div>
    <el-table  :data="data.memberList" border :height="'300px'" ref="memberListRef" @row-click="changeInspectMember" v-infinite="listMember">
      <el-table-column prop="memId" label="로그인아이디" align="left" />
      <el-table-column prop="memName" label="이름" align="left" width="80" />
      <el-table-column prop="compName" label="소속" align="left" width="100" />
      <el-table-column prop="memEmail" label="이메일" align="left" />
      <el-table-column prop="memTel" label="연락처" align="left" width="100" />
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visible = false">닫기</el-button>
      <!-- <el-button size="small" type="primary" @click="clickSubmitMaster">등록</el-button> -->
    </template>
  </el-dialog>

</template>


<script setup lang="ts">

import { ref, reactive, onMounted, onUnmounted } from "vue"
import router from '~/router'
import { util, size }  from "~/global"
import { User, Building, Userlist } from "~/models"
import Extra from "~/models/extra"
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const model = Building

const item = {
  bdSeq: 0,
  bdName: '',
  custCompName: '',
  ceo: '',
  address: '',
  addressetc: '',
  company: 0,
  date: '',
  inspectMember: {}
}

const data = reactive({
  session: {
    level: 0,
    company: 0
  },
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  item: util.clone(item),
  visible: false,
  visibleInspector: false,
  visibleInspectors: false,
  search: {
    inspectMember: {
      memName: '',
    },
    checkStat: '',
    page: {},
    bdName: '',
  },
  searchMember: {
    memName: '',
    page: {pageNo: 1, pageSize: 50,},
  },
  memberList: [],
  checkStats: [
  {id: '', name: '전체'},
  {id: '01', name: '미점검'},
  {id: '10', name: '점검완료'},
  ],
})

async function clickSearch() {
  await getItems(true)
}

// const headerStyle = ({columnIndex}) => {
//   console.log(columnIndex);
//   if(columnIndex == 1) {
//     return {
//       colspan: 3,
//     };
//   }
//   return {}
// }

async function initData() {
  // let res = await Company.find({
  //   page: data.page,
  //   pagesize: data.pagesize,
  //   orderby: 'c_name'
  // })
  
  // data.companys = [{id: 0, name: ' '}, ...res.items]  
}

async function getItems(reset:boolean) {
  if (isFetchingItems.value) {
    return
  }

  if (reset !== true) {
    if (data.total > 0 && data.items.length >= data.total) {
      return
    }

    const wrapEl = getMemberTableWrapEl()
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
  } else {
    if(data.total < data.page.pageSize) {
      console.log("total < pageSize")
      return;
    }
  }
  data.search.page = data.page
  data.search.compSeq = data.session.compSeq;
  const res = await model.listSlowCharger(data.search);
  if(util.checkResponse(res)) {
    console.log(res);
    const items = res.buildingList;

    const page = res.page;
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
}

/**
 * pdf 보고서 보기
 * @param data 
 */
 const viewPdf = (data: any) => {
  window.open(`${import.meta.env.VITE_APP_DOMAIN}${data.resultFile}`);
}

function clickFacility(bdSeq:number) {
  console.log(item);
  router.push(`/management/charger/${bdSeq}`)
  //data.visibleFacility = true
}

function clickInsert() {  
  data.item = util.clone(item)
  data.visible = true  
}

const changeInspectMember = async (val) => {
  console.log("clickSubmitInspector.dummyInspector::")
  console.log(val)
  data.item.inspectMember = util.clone(val);
  console.log(data.item.bdSeq + ", " + data.item.inspectMember.memSeq);
  const param = {
    bdSeq: data.item.bdSeq,
    memSeq: val.memSeq,
    manType: 'INSPECT',
  }
  util.confirm("점검자를 교체합니다.", async function() {
    const res = await model.updateBdMem(param);
    if(util.checkResponse(res)) {
      getItems(true);
    }
    
  });

  // data.dummyInspector = val
  // if (data.dummyInspector == null) {
  //   return
  // }
  // console.log(data.dummyInspector)
  // // data.item.checkMemName = data.dummyInspector.memName
  // // data.item.checkMemSeq = data.dummyInspector.memSeq
  // // console.log("checkMemSeq:: " + data.item.checkMemSeq)
  // if(data.memRoleType === "sales") {
  //   data.item.salesMemSeq = data.dummyInspector.memSeq;
  //   data.item.salesMemName = data.dummyInspector.memName;
  // } else {
  //   data.item.checkMember = data.dummyInspector
  // }
  
  // data.visibleInspectors = false
  // data.inspectorchange = true
  // data.dummyInspector = util.clone(user)
  data.visible = false;
  
}

function clickUpdate(item:any, index:any) {
  const label = index.label;
  if(label === "설비현황" || label === "결과보고서") {
    return;
  }
  console.log(item);
  data.item = util.clone(item)
  data.visibleInspector = true;
  
}

async function clickInspector() {
  await listMember(true)
  data.visible = true
}

onMounted(async () => {
  data.session = store.getters['getUser']

  util.loading(true)
  
  await initData()
  await getItems(true);

  data.visible = false
  util.loading(false)
})

function clickCancel() {
  data.visible = false
}

const mainListRef = ref<InstanceType<typeof ElTable>>()
const memberListRef = ref<InstanceType<typeof ElTable>>()
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)
const isFetchingMembers = ref(false)
const lastMemberInfiniteTriggerScrollTop = ref<number | null>(null)
const getMainTableWrapEl = (): HTMLElement | null => {
  const el = (mainListRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const getMemberTableWrapEl = (): HTMLElement | null => {
  const el = (memberListRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref([])
const toggleListSelection = (rows) => {
  if (rows) {
    rows.forEach((row) => {
      mainListRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    mainListRef.value!.clearSelection()
  }
}
const changeList = (val) => {
  listSelection.value = val
}

function clickDeleteMulti() {
  util.confirm('삭제하시겠습니까', async function() {
    util.loading(true)
    
    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let item = {
        id: value.id
      }

      await model.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems()

    util.loading(false)
  })
}

//점검자 회원 검색
async function listMember(reset:boolean) {
  if (isFetchingMembers.value) {
    return
  }

  if (reset !== true) {
    const wrapEl = getMainTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      const atBottom = scrollHeight <= Math.ceil(scrollTop + clientHeight)
      if (atBottom) {
        if (lastMemberInfiniteTriggerScrollTop.value === scrollTop) {
          return
        }
        lastMemberInfiniteTriggerScrollTop.value = scrollTop
      }
    }
  } else {
    lastMemberInfiniteTriggerScrollTop.value = null
  }

  isFetchingMembers.value = true
  try {
  console.log(data.searchMember);
  if (reset == true) {
    data.searchMember.page.pageNo = 1;
    // data.masters = []
  }

  let res = await Userlist.listTfMember({
    memName: data.searchMember.memName,
    memStat: '02',
    page: data.searchMember.page,
  })
  console.log(res);
  if(util.checkResponse(res)) {
    const memberList = res.memberList;
    console.log(memberList);
    if(reset === true || data.searchMember.pageNo === 1) {
      data.memberList = memberList;
    } else {
      data.memberList = data.memberList.concat(memberList);
    }
    
    const page = res.page;
    // data.searchMember.totalCnt = page.totalCnt;
    data.searchMember.page.pageNo++;
  }
  } finally {
    isFetchingMembers.value = false
  }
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


  util.loading(true)

  item.company = util.getInt(item.company)
  
  if (item.id > 0) {
    await model.update(item)
  } else {
    await model.insert(item)
  }

  //util.info('등록되었습니다')
  
  await getItems()

  data.visible = false  
  util.loading(false)  
}

function getCompany(id) {
  let items = data.companys.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

</script>
