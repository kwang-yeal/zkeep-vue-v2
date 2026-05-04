<template>
  <Title title="설비 현황" />

  <div>
    <el-descriptions class="margin-top" :column="3" border style="margin-bottom: 10px">
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">대상</div>
      </template>
      <el-input v-model="data.search.custCompany.compName" placeholder="고객명" style="margin-left: 5px; width: 150px" @keyup.enter="handleEnterKey" />
      <el-input v-model="data.search.building.bdName" placeholder="건물명" style="margin-left: 5px; width: 150px" @keyup.enter="handleEnterKey" />
    </el-descriptions-item>
    
    <el-descriptions-item>
      <template #label>
        <div style="text-align: center">점검자명</div>
      </template>
      <el-input v-model="data.search.checkMemName" placeholder="점검자명" style="margin-left: 5px; width: 200px" @keyup.enter="handleEnterKey" />
      &nbsp;&nbsp;<el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>
    </el-descriptions-item>
    </el-descriptions>
    

    <!-- <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="warning" @click="clickExcel" style="margin-right: -5px">엑셀</el-button>
      <el-button size="small" type="success" @click="clickSingle">등록</el-button>
    </div> -->
  </div>
  <div class="wrapper">
    <div class="table-wrapper">
  <h3>검색결과 {{data.total}}건</h3>
  
  <el-table :show-overflow-tooltip="true" :header-cell-style="headerStyle" :data="data.items" border :height="height(337)"  ref="listRef" @selection-change="changeList" v-infinite="getItems" :infinite-scroll-delay="500">
    <!-- <el-table-column type="selection" width="40" align="center" /> -->
    <el-table-column prop="bdSeq" label="건물번호" align="left" width="80" />
    <el-table-column prop="custCompany.compName" label="고객명" align="left" min-width="60"/>
    <el-table-column prop="bdName" label="건물명" align="left" min-width="60"/>
    <el-table-column prop="contract.checkMemName" label="점검자명" align="center" min-width="40" />
    <el-table-column prop="totPower" label="총용량" align="left" min-width="40" />
    <el-table-column prop="weight" label="계약점수" align="left" min-width="40" />
    <el-table-column prop="realWeight" label="측정점수" align="left" min-width="40" />
    <el-table-column prop="monthCheckCnt" label="점검횟수" align="left" min-width="40" />
    <el-table-column prop="voltTypeName" label="전압형태" align="left" min-width="40" />
    <el-table-column prop="rcvVolt" label="수전전압" align="left" min-width="40" />
    <el-table-column prop="rcvPower" label="수전용량" align="left" min-width="40" />
    <el-table-column prop="genVolt" label="발전전압" align="left" min-width="40" />
    <el-table-column prop="genPower" label="발전용량" align="left" min-width="40" />
    <el-table-column prop="solPower" label="태양광용량" align="left" min-width="40" />
    <el-table-column prop="kepcoNo" label="한전번호" align="left" min-width="40" />
    <el-table-column prop="kescoNo" label="안전공사번호" align="left" min-width="40" />
    <!-- <el-table-column prop="weight" label="주소" align="left">
      <template #default="scope">
        {{scope.row.bdAddr}} {{scope.row.bdAddrDtl}}
      </template>      
    </el-table-column> -->
    <el-table-column label="설비현황" align="center" min-width="80">
      <template #default="scope">
        <el-button size="small" class="filter-item" type="primary" @click="clickFacility(scope.row.bdSeq)">설비현황</el-button>
      </template>
    </el-table-column>
  </el-table>  
</div>
</div>

  
  <el-dialog
    v-model="data.visible"
    width="800px"
  >

      <y-table>
        <y-tr v-if="data.session.level == User.level.rootadmin">
          <y-th>구분</y-th>
          <y-td>
            <el-select v-model.number="data.item.company" placeholder="업체" style="width:150px;">           
              <el-option
                v-for="item in data.companys"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>                      
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>명칭</y-th>
          <y-td>
            <el-input v-model="data.item.name" />
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>사업자번호</y-th>
          <y-td>
            <el-input v-model="data.item.companyno" />
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>대표자</y-th>
          <y-td>
            <el-input v-model="data.item.ceo" />
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>주소</y-th>
          <y-td>
            <el-input v-model="data.item.address" />
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>상세주소</y-th>
          <y-td>
            <el-input v-model="data.item.addressetc" />
          </y-td>
        </y-tr>
      </y-table>

      <template #footer>
        <el-button size="small" @click="clickCancel">취소</el-button>
        <el-button size="small" type="primary" @click="clickSubmit">등록</el-button>
      </template>
  </el-dialog>

</template>


<script setup lang="ts">

import { ref, reactive, onMounted, onUnmounted } from "vue"
import router from '~/router'
import { util, size }  from "~/global"
import { User, Building, Company } from "~/models"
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
  date: ''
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
  search: {
    checkMemName: '',
    cntrStat: '01',
    page: {},
    building: {
      bdName: '',
    },
    custCompany: {
      compName: '',
    }
  },
  companys: []
})

const handleEnterKey = async (event) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}
async function clickSearch() {
  await getItems(true)
}

const headerStyle = ({columnIndex}) => {
  console.log(columnIndex);
  if(columnIndex == 1) {
    return {
      colspan: 3,
    };
  }
  return {}
}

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
  } else {
    if(data.total < data.page.pageSize) {
      console.log("total < pageSize")
      return;
    }
  }
  data.search.page = data.page
  data.search.compSeq = data.session.compSeq;
  const res = await model.find(data.search);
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

function clickFacility(bdSeq:number) {
  console.log(item);
  // router.push(`/management/facility/${bdSeq}`)
  window.open(`/report/facility/${bdSeq}`);
  //data.visibleFacility = true
}

function clickInsert() {  
  data.item = util.clone(item)
  data.visible = true  
}

function clickUpdate(item, index) {
  if (index.no == 0 || index.no == 6) {
    return
  }

  data.item = util.clone(item)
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

const listRef = ref<InstanceType<typeof ElTable>>()
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)
const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref([])
const toggleListSelection = (rows) => {
  if (rows) {
    rows.forEach((row) => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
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
