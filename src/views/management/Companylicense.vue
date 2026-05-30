<template>
  <Title title="보유면허 관리" />

  <div class="page-card">
    <div class="page-card-bar">
      <span class="page-result-count">면허 <strong>{{ data.items?.length ?? 0 }}</strong>건</span>
      <div class="flt-actions" style="margin-left:auto">
        <el-button v-if="canWrite" size="small" type="danger" @click="clickDeleteMulti">삭제</el-button>
        <el-button v-if="canWrite" size="small" type="success" @click="clickInsert">등록</el-button>
      </div>
    </div>
    <div class="wrapper">
      <div class="table-wrapper">
        <el-table :data="data.items" border :height="height(235)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList"
          class="page-table"
          :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
          :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'36px', padding:'0 8px', boxSizing:'border-box' }">
    <el-table-column type="selection" width="40" align="center" />    
    <el-table-column prop="lcTypeName" label="면허 종류" align="left" />
    <el-table-column label="취득일" align="center" width="120">
      <template #default="scope">
        {{ util.viewDate(scope.row.obtainDate) }}
      </template>
    </el-table-column>
    <el-table-column prop="organName" label="발급기관" />
    <el-table-column prop="lcNo" label="면허번호" align="center" />    
    <el-table-column label="등록일" align="center" width="140">
      <template #default="scope">
        {{util.timestampToDate(scope.row.regDtm)}}
      </template>
    </el-table-column>
        </el-table>
      </div>
    </div>
  </div>

  <el-dialog
    v-model="data.visible"
    width="800px"
  >

      <y-table>
        <y-tr>
          <y-th>면허 종류</y-th>
          <y-td>
            <el-input type="hidden"  v-model="data.item.lcSeq" />
            <el-select size="small" v-model="data.item.lcType" placeholder="면허 종류">
              <el-option
                v-for="item in data.licensecategorys"
                :key="item.codeValue"
                :label="item.codeName"
                :value="item.codeValue"
              />
            </el-select>
          </y-td>
        </y-tr>

        <y-tr>
          <y-th>취득일</y-th>
          <y-td>
            <el-date-picker v-model="data.item.obtainDate" type="date" size="small" style="width: 120px" format="YYYY.MM.DD" value-format="YYYYMMDD" />            
          </y-td>
        </y-tr>
        <y-tr>
          <y-th>발급기관</y-th>
          <y-td><el-input v-model="data.item.organName" style="width: 120px" /></y-td>
        </y-tr>
        <y-tr>
          <y-th>면허번호</y-th>
          <y-td><el-input v-model="data.item.lcNo" style="width: 120px" /></y-td>
        </y-tr>        

        
      </y-table>

      <template #footer>
        <el-button size="small" @click="clickCancel">취소</el-button>
        <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmit">등록</el-button>
      </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import router from '~/router'
import { util, size }  from "~/global"
import { canShowWriteControls } from '~/access/menuRules'
import { User, Company, Companylicense, Companylicensecategory } from "~/models"
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || ''), store.getters['getUser']?.headFlag || '', store.getters['getUser']?.salesFlag || ''))

const model = Companylicense

const item = {
  lcSeq: 0,
  compSeq: 0,
  lcType: '',
  lcNo: '',
  organName: '',
  obtainDate: '',
  regDtm: null,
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
  page: 1,
  pagesize: 0,
  item: util.clone(item),
  visible: false,
  search: {
    company: 0,
    lcType: '',
  },
  companys: [],
  licensecategorys: [],
  licenselevels: [],
})

async function clickSearch() {
  await getItems(true)
}

async function initData() {
  const res = await Companylicensecategory.find()

  data.licensecategorys = [{codeValue: '', codeName: ' '}, ...res.categoryList]
}

async function getItems() {
  const res = await model.find({
    page: {
      pageSize: -1,
    }
  })

  // if (res.items == null) {
  //   res.items = []
  // }
  console.log(res)
  const result = res.result
  if(util.checkResult(result)) {
    data.items = res.licenseList
    // let items = []

    // for (let i = 0; i < res.items.length; i++) {
    //   let item = res.items[i]

    //   item.index = i + 1
    //   items.push(item)
    // }

    data.total = res.page.totalCnt
    // data.items = items
  }

  
}

function clickInsert() {
  // item.passwd2 = item.passwd
  data.item = util.clone(item)
  data.visible = true
}

function clickUpdate(item, index) {
  if (index.no == 0) {
    return
  }

  item.passwd2 = item.passwd
  data.item = util.clone(item)
  data.visible = true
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
    let lcList = []
    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]
      lcList.push({lcSeq: value.lcSeq})

      // let item = {
      //   lcSeq: value.lcSeq,
      // }

      // await model.remove(item)
    }
    const res = await model.remove(lcList)
    console.log(res)
    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

async function clickSubmit() {
  let item = util.clone(data.item)

  if (item.lcType === '') {
    util.alert('면허 종류를 선택하세요')
    return
  }
  
  util.loading(true)

  const params = {
    lcSeq: item.lcSeq,
    lcType: item.lcType,
    obtainDate: item.obtainDate,
    organName: item.organName,
    lcNo: item.lcNo,
  }
  console.log(params)

  let res
  if (item.lcSeq > 0) {
    console.log("update")
    res = await model.update(params)
  } else {
    console.log("insert")
    res = await model.insert(params)
  }
  
  util.loading(false)

  const result = res.result
  if(util.checkResult(result)) {
    util.alert("저장 되었습니다.")
    await getItems(true)
    data.visible = false
  }

  //util.info('등록되었습니다')

  
}

function getCompany(id) {
  let items = data.companys.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getLicensecategory(id) {
  let items = data.licensecategorys.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

</script>
