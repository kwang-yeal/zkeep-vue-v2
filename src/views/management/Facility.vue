<template>
  <div style="display:flex;">
    <Title title="건물 정보" />
    <div style="margin-top:20px; margin-left: 20px;">
      <!-- <el-button size="small" type="success" @click="clickBack">돌아가기</el-button> -->
      <el-button size="small" type="primary" @click="clickBack">닫기</el-button>
    </div>
    
  </div>
  <y-table>
    <y-tr>
      <y-th style="width: 150px">건물번호</y-th>
      <y-td>
        {{ data.building.bdSeq }}
      </y-td>
      <y-th style="width: 150px">건물명</y-th>
      <y-td>
        {{ data.building.bdName }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>계약 관리점수</y-th>
      <y-td>
        {{ data.building.weight }}
      </y-td>
      <y-th>측정 관리점수</y-th>
      <y-td>
        {{ data.building.realWeight }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>총 용량</y-th>
      <y-td>
        {{ data.building.totPower }}
      </y-td>
      <y-th>전압형태</y-th>
      <y-td>
        {{ data.building.voltTypeName }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>수전전압</y-th>
      <y-td>
        {{ data.building.rcvVolt }}
      </y-td>
      <y-th>수전용량</y-th>
      <y-td>
        {{ data.building.rcvPower }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>발전전압</y-th>
      <y-td>
        {{ data.building.genVolt }}
      </y-td>
      <y-th>발전용량</y-th>
      <y-td>
        {{ data.building.genPower }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>태양광용량</y-th>
      <y-td colspan="3">
        {{ data.building.solPower }}
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>한전고객번호</y-th>
      <y-td>
        {{ data.building.kepcoNo }}
      </y-td>
      <y-th>안전공사고객번호</y-th>
      <y-td>
        {{ data.building.kescoNo }}
      </y-td>
    </y-tr>
  </y-table>
  <!-- <h3>설치된 설비</h3>
  <div class="card-container">
    <div class="card" v-for="item in data.building.useFacilList" :key="item.fcSeq">
      {{ item.fcName }}
      </div>
  </div> -->
  <br/>
  <h2>설비 정보</h2>
  <el-tabs @tab-click="clickTab">
    <el-tab-pane v-for="facilList in data.fclGroupList" :label="facilList[0].fcName">
      <!-- <div>
        <div v-for="fcl in facilList" :key="fcl.fcSeq">
          <p style="font-weight: bold; font-size: 12px;">[ {{ fcl.fcName }} ]</p>
          <span style="border: 1px solid #aaa; display: inline;">
            <div v-for="item in fcl.fclItemList" style="width: 100px;border: 1px solid #aaa;">{{ item.itemName }}</div>
            <div v-for="item in fcl.fclItemList"><span v-html="item.applyValue"></span> {{ item.unit }}</div>
          </span>
        </div>
      </div> -->
      
      <!-- <y-table v-for="fcl in facilList" :key="fcl.fcSeq">
        <y-tr>
          <y-td v-for="item in fcl.fclItemList">
            <table height="100%" border="1">
              <tr height="100%;">
                <th>{{ item.itemName }}</th>
              </tr><tr>
            <td><span v-html="item.applyValue"></span> {{ item.unit }}</td>
              </tr>
            </table>
            
          </y-td>
        </y-tr>
      </y-table> -->
      
      
      <div class="grid-container">
        <div class="grid-item" v-for="fcl in facilList" :key="fcl.fcSeq">
          <div><p style="font-weight: bold; font-size: 12px;">[ {{ fcl.fcName }} ]</p></div>
          <p style="text-align: center;">
            <y-table style="min-width: 400px;">
              <y-tr v-for="item in fcl.fclItemList">
                <y-th style="width: 100px;">{{ item.itemName }}</y-th>
                <y-td><span v-html="item.applyValue"></span> {{ item.unit }}</y-td>
              </y-tr>
            </y-table>
            </p>
        </div>
      </div>
    </el-tab-pane>
  </el-tabs>

  <h2>점검일정</h2>
  <div style="width: 80%">
      <el-table :data="data.scheduleList" border>
        <el-table-column label="일정번호" prop="insSeq" width="80"/>
        <el-table-column label="이름" prop="insName" />
        <el-table-column label="점검상태" prop="insStatName" width="80">
          <template #default="scope">
            
            <el-button  v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewResult(scope.row)">{{ scope.row.insStatName }}</el-button>
            <span v-else>{{ scope.row.insStatName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="결과보고서" width="100">
          <template #default="scope">
            <el-button  v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewPdf(scope.row)">보고서</el-button>
          </template>
        </el-table-column>
        <el-table-column label="일시" width="120">
          <template #default="scope">
            {{ util.stringToDtm(scope.row.insDtm) }}
          </template>
        </el-table-column>
      </el-table>
  </div>
  <!-- <el-tabs @tab-click="clickTab">
    <el-tab-pane v-for="fcl in data.facilList.filter((f) => f.preFcSeq === 0)" :label="fcl.fcName">
      <div v-if="fcl.preFcSeq == 0 && fcl.useFlag == '01'"><p style="font-weight: bold; font-size: 12px; padding-top: 15px;">[ {{ fcl.fcName }} ]</p></div>
        <div v-if="fcl.preFcSeq > 0 && fcl.useFlag == '01'"><span style="padding-left: 12px;">{{ fcl.fcName }}</span></div>
          <p style="text-align: center;">
          <y-table style="width: 550px; text-align: right;">
            <y-tr v-for="item in fcl.fclItemList">
              <y-th style="width: 100px;">{{ item.itemName }}</y-th>
              <y-td><span v-html="item.applyValue"></span> {{ item.unit }}</y-td>
            </y-tr>
          </y-table>
          </p>
    </el-tab-pane>
  </el-tabs> -->
  
  <!-- <div class="table-container">
    <div class="table-cell">
      <h2>설비 정보</h2>

      <div v-for="fcl in data.facilList" :key="fcl.fcSeq">
        <div v-if="fcl.preFcSeq == 0"><p style="font-weight: bold; font-size: 12px; padding-top: 15px;">[ {{ fcl.fcName }} ]</p></div>
        <div v-if="fcl.preFcSeq > 0"><span style="padding-left: 12px;">{{ fcl.fcName }}</span></div>
          <p style="text-align: center;">
          <y-table style="width: 550px; text-align: right;">
            <y-tr v-for="item in fcl.fclItemList">
              <y-th style="width: 100px;">{{ item.itemName }}</y-th>
              <y-td><span v-html="item.applyValue"></span> {{ item.unit }}</y-td>
            </y-tr>
          </y-table>
          </p>
        
      </div>
    </div>
    <div class="table-cell" style="width: 100%">
      <h2>점검일정</h2>
      <el-table :data="data.scheduleList" border>
        <el-table-column label="일정번호" prop="insSeq" width="80"/>
        <el-table-column label="이름" prop="insName" />
        <el-table-column label="점검상태" prop="insStatName" width="80">
          <template #default="scope">
            
            <el-button  v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewResult(scope.row)">{{ scope.row.insStatName }}</el-button>
            <span v-else>{{ scope.row.insStatName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="결과보고서" width="100">
          <template #default="scope">
            <el-button  v-if="Number(scope.row.insStat) >= 3 " size="small" type="primary" @click="viewPdf(scope.row)">보고서</el-button>
          </template>
        </el-table-column>
        <el-table-column label="일시" width="120">
          <template #default="scope">
            {{ util.stringToDtm(scope.row.insDtm) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div> -->


  <el-dialog v-model="data.visibleInspect" style="width: 600px;">
    <InspectResult :schedule="data.schedule" />
  </el-dialog>
  <!-- <InspectResult v-model="data.visibleInspect" :insSeq="data.insSeq" /> -->
  
</template>

<script setup lang="ts">

import { ref, reactive, onMounted, onUnmounted } from "vue"
import router from '~/router'
import { util, size }  from "~/global"
import { Building, Facility } from "~/models"
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const data = reactive({
  insSeq: 0,
  schedule: {},
  bdSeq: 0,
  cateSeq: null,
  session: {
    level: 0,
    company: 0
  },
  menu: 'basic',
  building: {
    useFacilList: [],
  },
  facilList: [],
  scheduleList: [],
  fclGroupList: [],
  visibleInspect: false,
})

async function clickSearch() {
  await getItems(true)
}

/**
 * 점검결과 보기
 * @param item 
 */
const viewResult = async (item: any) => {
  console.log(item);
  data.insSeq = item.insSeq;
  console.log(data.insSeq);

  util.loading(true);
  // console.log("getItems");
  const res = await Facility.selectInspect(data.insSeq);
  if(util.checkResponse(res)) {
      console.log(res);
      data.schedule = res.schedule;
      console.log(data.schedule);
  }
  util.loading(false);


  data.visibleInspect = true;
}

/**
 * pdf 보고서 보기
 * @param data 
 */
const viewPdf = (data: any) => {
  window.open(`${import.meta.env.VITE_APP_DOMAIN}${data.resultFile}`);
}

async function initData() {
  let res = await Building.get(data.bdSeq);
  if(util.checkResponse(res)) {
    console.log(res);
    data.building = res.building;
  }
}

async function getItems() {
  let res = await Facility.find({bdSeq: data.bdSeq});
  if(util.checkResponse(res)) {
    console.log(res);
    data.facilList = setFacilityValue(res.facilList);
    if(data.facilList.length > 0) {
      let fclGroupList = [];
      let group = null;
      for(let fcl of data.facilList) {
        if(fcl.preFcSeq === 0) {
          if(group != null) {
            fclGroupList.push(group);
          }
          group = new Array();
        }
        group.push(fcl);
      }
      fclGroupList.push(group);
      data.fclGroupList = fclGroupList;
      console.log(data.fclGroupList);
    }
    
  }
  res = await Facility.listInspect({bdSeq: data.bdSeq});
  if(util.checkResponse(res)) {
    // console.log(res);
    data.scheduleList = res.scheduleList;
  }
}

/**
 * 설비정보의 값을 식별 가능하도록 변경
 */
const setFacilityValue = (fclList: any) => {
  if(util.isEmpty(fclList)) {
    return [];
  }
  for(let fcl of fclList) {
    let itemList = fcl.fclItemList;
    for(let item of itemList) {
      let applyValue = item.applyValue;
      const dataType = item.dataType;
      const optValue = item.optValue;
      // console.log(optValue + ", " + dataType);
      switch(dataType) {
        case "switch":
        case "select":
          // console.log(optValue);
          if(optValue.includes(":")) {
            const values = optValue.split(",");
            for(const value of values) {
              console.log(value.trim());
              const val = value.trim().split(":");
              if(applyValue === val[0]) {
                item.applyValue = val[1];
              }
            }
          }
          
          break;
        case "image":
        case "sign":
          item.applyValue = util.isEmpty(item.applyValue) ? "" : `<img src='${import.meta.env.VITE_APP_DOMAIN}${item.applyValue}' width='200'/>`;
          break;
        // case "number":
        //   item.applyValue = util.money(applyValue);
        //   break;
        // case "year":
        //   item.applyValue += "년";
        //   break;
        case "ym":
        case "ymd":
          if(!util.isEmpty(applyValue)) {
            item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6) + ((applyValue.length > 6) ? applyValue.substring(6, 8) : "");
            // item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6);
          }
          break;
      }
      item.applyValue = util.emptyTo(item.applyValue, '');
    }
  }

  // for(let i = 0; i < fclList.length; i++) {
  //   let fcl = itemList[i];
  //   console.log(fcl);
  //   fcl.applyValue = "ddd";
  //   itemList[i].applyValue = "aaa";
  // }
  // console.log(itemList);
  return fclList;
}

onMounted(async () => {
  console.log(route.params);
  data.session = store.getters['getUser']
  data.bdSeq = Number(route.params.bdSeq)

  util.loading(true)
  
  await initData()
  await getItems()

  util.loading(false)
})

function clickTab() {
}

function clickBack() {
  // router.go(-1);  //history.back()과 같음
  window.close();
}
</script>
<style>
  .grid-container {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0px; /* 요소 사이의 간격 */
  }
  
  .grid-item {
    /* background-color: #f0f0f0; */
    padding: 2px;
    border: 1px solid #efefef;
    text-align: center;
  }
  .table-container {
  /* width: 1200px; */
  display: grid;
  grid-template-columns: 650px 1fr;
  grid-gap: 10px;
}

.table-cell {
  text-align: justify;
  padding: 10px;
  /* border: 1px solid #ccc; */
}

</style>
