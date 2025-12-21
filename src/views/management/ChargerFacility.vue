<template>
  <div style="display:flex;justify-content:space-between;">
    <Title title="완속충전기 정보" />
    <div style="margin-top:20px;">
      <!-- <el-button size="small" v-if="data.isDone" type="primary" @click="setEditable">수정</el-button> -->
      <el-button size="small" type="success" @click="clickBack">돌아가기</el-button>
    </div>
  </div>
  
  <div v-show="data.visibleView" style="width:80%;" id="div_slowCharger"></div>
  <div v-show="data.visibleEdit" style="width:80%;" id="div_slowChargerEdit"></div>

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
  isDone: false,
  visibleInspect: false,
  visibleEdit: false,
  visibleView: false,
})

async function clickSearch() {
  await getItems()
}

/**
 * 점검결과 보기
 * @param item 
 */
const viewResult = async (item: any) => {
  // console.log(item);
  data.insSeq = item.insSeq;
  // console.log(data.insSeq);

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
  // let res = await Building.get(data.bdSeq);
  // if(util.checkResponse(res)) {
  //   console.log(res);
  //   data.building = res.building;
  // }
}

async function getItems() {
  let res = await Facility.listAllFcailcity({bdSeq: data.bdSeq, cateSeq: 3});
  if(util.checkResponse(res)) {
    console.log(res);
    data.facilList = res.facilList;
    facilToTable();
  }
  
}

const toInputValue = (item: any) => {
  let applyValue = item.applyValue;
  // console.log("first applyValue::" + applyValue);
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
          // console.log(value.trim());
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
      // console.log(item.applyValue);
      break;
    case "number":
      item.applyValue = util.money(applyValue);
      break;
    // case "year":
    //   item.applyValue += "년";
    //   break;
    case "ym":
    case "ymd":
      if(!util.isEmpty(applyValue)) {
        item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6) + ((applyValue.length > 6) ? "." + applyValue.substring(6, 8) : "");
        // item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6);
      }
      break;
  }
  item.applyValue = util.emptyTo(item.applyValue, '');
  return item;
}

/**
 * 입력값을 화면표시용으로 변경
 * @param item 
 */
const getItemValue = (item: any) => {
  let applyValue = item.applyValue;
  // console.log("first applyValue::" + applyValue);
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
          // console.log(value.trim());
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
      // console.log(item.applyValue);
      break;
    case "number":
      item.applyValue = util.money(applyValue);
      break;
    // case "year":
    //   item.applyValue += "년";
    //   break;
    case "ym":
    case "ymd":
      if(!util.isEmpty(applyValue)) {
        item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6) + ((applyValue.length > 6) ? "." + applyValue.substring(6, 8) : "");
        // item.applyValue = applyValue.substring(0, 4) + "." + applyValue.substring(4, 6);
      }
      break;
  }
  item.applyValue = util.emptyTo(item.applyValue, '');
  return item;
}

/**
 * 수정 가능 화면으로 변경
 */
const setEditable = () => {
  const fclList = data.facilList;
  let part1 = [];
  let part2 = [];
  
  let charger = [];
  charger.push("<h2>충전기 정보</h2> <table border='1'><tr><th>번호</th><th>제조사</th><th>충전기모델명</th><th>용량</th><th>충전요금</th><th>설치위치</th>");
  let exam = [];
  exam.push("<h2>가동 시험</h2> <table border='1'><tr><th>번호</th><th>시험차량(차종)</th><th>결제방법</th><th>시작시간(시:분)</th><th>종료시간(시:분)</th><th>충전속도</th></tr>");
  let oldFcAddSeq = 0;
  let oldFcSeq = 0;
  for(let fcl of fclList) {
    const fcSeq = fcl.fcSeq;
    const preFcSeq = fcl.preFcSeq;
    const fcAddSeq = fcl.fcAddSeq;
    const depth = fcl.depth;
    let itemList = fcl.fclItemList;
    if(util.isEmpty(itemList)) {
      continue;
    }
    const length = itemList.length;
    
    if(fcSeq === 1001) {
      part1.push("<table border='1'><tr><th width='30%'>" + itemList[0].itemName + "</th><td class='left'><input class='input-border' value='" + itemList[0].applyValue + "' /></td></tr></table>");
      if(!util.isEmpty(fcl.resultFile)) {
        data.isDone = true;
      }
    } else if(fcSeq >= 1002 && fcSeq <= 1004) {
      part1.push("<h2>" + fcl.fcName + "</h2>");
      for(let i = 0; i < length; i++) {
        let plusable = false;
        if(i < length -1) {
          plusable = true;
        }
        // let item = getItemValue(itemList[i]);
        let item = itemList[i];
        if(i === 0) {
          part1.push("<table border='1'><colgroup><col width='20%'><col width='30%'><col width='20%'><col width='30%'></colgroup>")
        }
        part1.push("<tr><th>" + item.itemName + "</th>");
        part1.push("<td " + (plusable ? "" : " colspan='3'") + " class='left'><input class='input-border' value='" + item.applyValue + "' /> " + util.emptyTo(item.unit, "") + "</td>");
        if(plusable) {
          i++;
          // item = getItemValue(itemList[i]);
          part1.push("<th>" + item.itemName + "</th>");
          part1.push("<td class='left'><input class='input-border' value='" + item.applyValue + "' /> " + util.emptyTo(item.unit, "") + "</td>");
        }
        part1.push("</tr>");
      }
      part1.push("</table>");
      
    } else if(fcSeq === 1005 || fcSeq === 1006) {
      for(let i = 0; i < itemList.length; i++) {
        // let item = getItemValue(itemList[i]);
        let item = itemList[i];
        if(fcSeq === 1005) {
          if(i === 0 || oldFcAddSeq != fcAddSeq) {
            charger.push("</tr><tr><td style='text-align:center;'>" + (i+1) + "</td>");
          }
          //충전기
          charger.push("<td style='text-align:center;'><input class='input-border' value='" + item.applyValue + "' /></td>");
        } else if(fcSeq === 1006) {
          //가동시험
          if(i === 0 || oldFcAddSeq != fcAddSeq) {
            exam.push("</tr><tr><td style='text-align:center;'>" + (i+1) + "</td>");
          }
          //충전기
          exam.push("<td style='text-align:center;'><input class='input-border' value='" + item.applyValue + "' /> " + util.emptyTo(item.unit, "") + "</td>");
        }
      }
      if(fcSeq === 1005) {
        charger.push("</tr>");
      }
      if(fcSeq === 1006) {
        exam.push("</tr>");
      }
    } else {
      if(depth <= 3) {
        part2.push("<br/><h2>" + fcl.fcName + "</h2>");
      } else {
        part2.push("<h3>&nbsp;&nbsp;&nbsp;&nbsp;" + fcl.fcName + "</h3>");
      }
      
      for(let i = 0; i < length; i++) {
        // let item = getItemValue(itemList[i]);
        let item = itemList[i];
        console.log("수정화면 => " + item.itemSeq + ", " + item.applyValue);
        if(i === 0) {
          part2.push("<table border='1'><colgroup><col width='60%'><col width='40%'></colgroup>")
        }
        part2.push("<tr><th class='left'>" + item.itemName + "</th>");
        part2.push("<td class='left'><input class='input-border' value='" + item.applyValue + "' /> " + util.emptyTo(item.unit, "") + "</td>");
        
        part2.push("</tr>");
      }
      part2.push("</table>");
    }
    
    oldFcSeq = fcSeq;
    oldFcAddSeq = fcAddSeq;
  }
  charger.push("</table>");
  exam.push("</table>");
  const html = part1.join("") + "<br/>" + charger.join("") + exam.join("") + part2.join("");
  document.getElementById("div_slowChargerEdit").innerHTML = html;
  data.visibleEdit = true;
  data.visibleView = false;
}

/**
 * 완속충전기 상세정보 테이블로 표시
 * @param fclList 
 */
const facilToTable = () => {
  const fclList = util.clone(data.facilList);
  let part1 = [];
  let part2 = [];
  
  let charger = [];
  charger.push("<h2>충전기 정보</h2> <table border='1'><tr><th>번호</th><th>제조사</th><th>충전기모델명</th><th>용량</th><th>충전요금</th><th>설치위치</th>");
  let exam = [];
  exam.push("<h2>가동 시험</h2> <table border='1'><tr><th>번호</th><th>시험차량(차종)</th><th>결제방법</th><th>시작시간(시:분)</th><th>종료시간(시:분)</th><th>충전속도</th></tr>");
  let oldFcAddSeq = 0;
  let oldFcSeq = 0;
  for(let fcl of fclList) {
    const fcSeq = fcl.fcSeq;
    const preFcSeq = fcl.preFcSeq;
    const fcAddSeq = fcl.fcAddSeq;
    const depth = fcl.depth;
    let itemList = fcl.fclItemList;
    if(util.isEmpty(itemList)) {
      continue;
    }
    const length = itemList.length;
    
    if(fcSeq === 1001) {
      // part1.push("<h2>" + itemList[0].itemName + ":" + itemList[0].applyValue + "</h2>")
      part1.push("<table border='1'><tr><th width='30%'>" + itemList[0].itemName + "</th><td class='left'>" + itemList[0].applyValue + "</td></tr></table>");
      if(!util.isEmpty(fcl.resultFile)) {
        data.isDone = true;
        // console.log(data.isDone);
      }
    } else if(fcSeq >= 1002 && fcSeq <= 1004) {
      part1.push("<h2>" + fcl.fcName + "</h2>");
      for(let i = 0; i < length; i++) {
        let plusable = false;
        if(i < length -1) {
          plusable = true;
        }
        let item = getItemValue(itemList[i]);
        if(i === 0) {
          part1.push("<table border='1'><colgroup><col width='20%'><col width='30%'><col width='20%'><col width='30%'></colgroup>")
        }
        part1.push("<tr><th>" + item.itemName + "</th>");
        part1.push("<td " + (plusable ? "" : " colspan='3'") + " class='left'>" + item.applyValue + " " + util.emptyTo(item.unit, "") + "</td>");
        if(plusable) {
          i++;
          // item = getItemValue(itemList[i]);
          part1.push("<th>" + item.itemName + "</th>");
          part1.push("<td class='left'>" + item.applyValue + " " + util.emptyTo(item.unit, "") + "</td>");
        }
        part1.push("</tr>");
      }
      part1.push("</table>");
      
    } else if(fcSeq === 1005 || fcSeq === 1006) {
      for(let i = 0; i < itemList.length; i++) {
        let item = getItemValue(itemList[i]);
        if(fcSeq === 1005) {
          if(i === 0 || oldFcAddSeq != fcAddSeq) {
            charger.push("</tr><tr><td style='text-align:center;'>" + (i+1) + "</td>");
          }
          //충전기
          charger.push("<td style='text-align:center;'>" + item.applyValue + "</td>");
          // console.log(getItemValue(item).applyValue);
        } else if(fcSeq === 1006) {
          //가동시험
          if(i === 0 || oldFcAddSeq != fcAddSeq) {
            exam.push("</tr><tr><td style='text-align:center;'>" + (i+1) + "</td>");
          }
          //충전기
          exam.push("<td style='text-align:center;'>" + item.applyValue + " " + util.emptyTo(item.unit, "") + "</td>");
        }
      }
      if(fcSeq === 1005) {
        charger.push("</tr>");
      }
      if(fcSeq === 1006) {
        exam.push("</tr>");
      }
    } else {
      if(depth <= 3) {
        part2.push("<br/><h2>" + fcl.fcName + "</h2>");
      } else {
        part2.push("<h3>&nbsp;&nbsp;&nbsp;&nbsp;" + fcl.fcName + "</h3>");
      }
      
      for(let i = 0; i < length; i++) {
        let item = getItemValue(itemList[i]);
        if(i === 0) {
          part2.push("<table border='1'><colgroup><col width='60%'><col width='40%'></colgroup>")
        }
        part2.push("<tr><th class='left'>" + item.itemName + "</th>");
        part2.push("<td class='left'>" + item.applyValue + " " + util.emptyTo(item.unit, "") + "</td>");
        
        part2.push("</tr>");
      }
      part2.push("</table>");
    }
    
    oldFcSeq = fcSeq;
    oldFcAddSeq = fcAddSeq;
  }
  charger.push("</table>");
  exam.push("</table>");
  const html = part1.join("") + "<br/>" + charger.join("") + exam.join("") + part2.join("");
  document.getElementById("div_slowCharger").innerHTML = html;
  data.visibleView = true;
  data.visibleEdit = false;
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
    if(util.isEmpty(itemList)) {
      continue;
    }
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
              // console.log(value.trim());
              const val = value.trim().split(":");
              if(applyValue === val[0]) {
                item.applyValue = val[1];
              }
            }
          }
          
          break;
        case "image":
        case "sign":
          item.applyValue = `<img src='${import.meta.env.VITE_APP_DOMAIN}${item.applyValue}' width='200'/>`;
          break;
        case "number":
          item.applyValue = util.money(applyValue);
          break;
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
  // console.log(route.params);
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
  // router.push(`/management/customer`)
  router.go(-1);  //history.back()과 같음
}
</script>
<style>
.input-border {
  border: 1px solid #75a2f0;
  border-radius: 3px;
  width: 80%;
  display: inline;
}
th, td {
  height: 25px;
}
#div_slowCharger td {
  background-color: #fafafa;
}
.left {
  text-align: left;
  padding: 5px 5px 5px 10px;
}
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
