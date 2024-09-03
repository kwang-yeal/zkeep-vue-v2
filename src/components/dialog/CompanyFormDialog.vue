<!-- 고객 및 건물 등록 화면 -->
<template>
  <el-dialog v-model="data.single" width="800px">
    <Title title="고객업체 정보" />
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
          <el-input v-model="data.item.bizNo" placeholder="000-00-00000" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.ceoName" />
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
        <!-- <el-button size="small" type="danger" @click="clickDeleteBuildingMulti" style="margin-right: -5px">건물 삭제</el-button> -->
        <el-button size="small" type="success" @click="clickInsertBuilding">건물 추가</el-button>
      </div>
    </div>

    <el-table :data="building.items" border height="200" @row-click="clickUpdateBuilding" ref="buildingRef" @selection-change="changeListBuilding" v-if="data.item.compSeq > 0">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="bdName" label="건물명" align="left" width="250" />
      <el-table-column prop="bdManager" label="대표자" align="left" width="80" />
      <el-table-column prop="bdBizNo" label="사업자번호" align="left" width="120" />
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmitSingle">등록</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from "vue"
import router from '~/router'
import { util, size }  from "~/global"
import { Customercompany } from "~/models"
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'

// eslint-disable-next-line no-undef
defineExpose({
  readData
  
})
const { width, height } = size()

const store = useStore()
const route = useRoute()

const form = reactive({
  items: [],
  visible: false,
})

const company = {
  compSeq: 0,
  compName: '',
  bizNo: '',
  ceoName: '',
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
  bdSeq: 0,
  bdName: '',
  bdBizNo: '',
  bdManager: '',
  bdAddr: '',
  bdAddrDtl: '',
  bdZipcode: '',
  rcvZipcode: '',
  rcvAddr: '',
  rcvName: '',
  rcvTel: '',
  items: [],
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
    company: 0,
    building: 0,
    type: 0,
    text: '',
    startdate: '',
    enddate: '',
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

function clickInsertBuilding() {

}

function clickUpdateBuilding() {

}

function clickCancel() {

}

function clickSubmitSingle() { 

}

function readData(param) {
  console.log("왔다")
  console.log(param)
  // data.item = util.clone(company)
  // data.single = true
}
// const readData = (company) => {
//   console.log("왔다222")
//   console.log(company)
// }
</script>