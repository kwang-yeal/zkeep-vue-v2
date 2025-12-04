<template>
  <div class="flex-container" style="margin-top: 15%">
    <el-card class="box-card">
      <div style="display: flex; justify-content: center; align-items: center; margin-bottom: 5px">
        <h1 style="display: flex; justify-content: center">우리의 안전,</h1>
      </div>
      <div style="display: flex; justify-content: center; align-items: center; margin-bottom: 30px">
        <img alt="zkeep" src="../assets/logo.svg" />
        <h1>에 오신걸 환영합니다.</h1>
      </div>
      <div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.memId" placeholder="아이디를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.memPwd" placeholder="비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.newPwd" placeholder="한번 더 비밀번호를 입력하세요." show-password style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <!-- <el-input v-model="item.company.compName" placeholder="사업자명를 입력하세요." style="width: 400px; height: 40px" /> -->
          
      <el-autocomplete 
          v-model="item.company.compName"
          :fetch-suggestions="compSearch"
          clearable
          class="my-auto"
          value-key="compName"
          placeholder="사업자명"
          @clear="clearCompany"
          @select="handleCompSelect"
          style="width: 400px;"
        />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.company.bizNo" @input="autoBizNoHyphen($event)" maxlength="12" placeholder="사업자번호를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.company.ceoName" placeholder="대표자명를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.company.compAddr" placeholder="주소를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.company.compAddrDtl" placeholder="상세주소를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.memTel" placeholder="대표 전화번호를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.memEmail" placeholder="대표 이메일를 입력하세요." style="width: 400px; height: 40px" />
        </div>
        <button style="width: 400px; height: 40px; background-color: #ee5f39; color: white" @click="clickSignup">가입신청 완료</button>
      </div>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { request, util } from '~/global'
import { Company, User } from '~/models'
import router from '~/router'

const item = reactive({
  memId: '',
  memName: '',
  memPwd: '',
  newPwd: '',
  memTel: '',
  memEmail: '',
  memType: '01',
  company: {
    compSeq: 0,
    compName: '',
    compType: '01',
    ceoName: '',
    bizNo: '',
    compTel: '',
    compEmail: '',
    compAddr: '',
    compAddrDtl: '',
  },
  compList: [],
})

const company = {
    compSeq: 0,
    compName: '',
    compType: '01',
    ceoName: '',
    bizNo: '',
    compTel: '',
    compEmail: '',
    compAddr: '',
    compAddrDtl: '',
  }


onMounted(async () => {
  //미계약 점검업체를 불러온다. 자동완성용
  const res = await Company.listUnContractCompany();
  item.compList = res.compList;
  console.log(item.compList);
});

const compSearch = (str: string, callback: any) => {
  const result = str ? item.compList.filter(compSearchFilter(str)) : item.compList
  callback(result)
}
const compSearchFilter = (queryString: string) => {
  return (comp:any) => {
    // console.log(bd);
    return comp.compName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
  }
}
/**
 * 자동완성 업체 선택시 값 세팅
 * @param comp 선택된 업체
 */
const handleCompSelect = (comp:any) => {
  item.company.compSeq = comp.compSeq;
  item.company.compName = comp.compName;
  // item.company.bizNo = comp.bizNo;
  item.company.ceoName = comp.ceoName;
  item.company.compAddr = comp.compAddr;
  item.company.compAddrDtl = comp.compAddrDtl;
  item.company.compTel = comp.compTel;
  item.company.compEmail = comp.compEmail;
}

const clearCompany = () => {
  item.company = util.clone(company);
}

const autoBizNoHyphen = (val) => {
  item.company.bizNo = util.autoBizNoHyphen(val)
}

async function clickSignup() {
  if (item.memId === '') {
    util.error('로그인 아이디를 입력하세요')
    return
  }

  // let res = await User.find({ loginid: item.loginid })
  // if (res.items.length > 0) {
  //   util.alert('이미 등록된 로그인아이디 입니다')
  //   return
  // }

  if (item.memPwd == '') {
    util.alert('비밀번호를 입력하세요')
    return
  }

  if (item.newPwd == '') {
    util.alert('비밀번호를 입력하세요')
    return
  }
  

  // res = await User.find({ email: item.email })
  // if (res.items.length > 0) {
  //   util.alert('이미 등록된 이메일 입니다')
  //   return
  // }
  let res = await User.checkDupleMember({memId: item.memId});
  let result = res.result;
  if(result.code != 1) {
    util.alert(result.msg);
    return;
  }
  
  if (item.memPwd != item.newPwd) {
    util.alert('비밀번호가 정확하지 않습니다')
    return
  }

  const bizNo = item.company.bizNo.replace(/[^0-9]/g, '');
  // item.company.bizNo = 

  if (bizNo.length != 10) {
    util.alert('사업자번호를 입력하세요.')
    return
  }

  //사업자번호 중복 체크
  res = await Company.searchCompNo({ bizNo: bizNo })
  result = res.result;
  // console.log(result);
  if(result.code != 1) {
    util.alert(result.msg);
    return;
  }
  // return;
  
  // if (res.items.length > 0) {
  //   util.alert('이미 등록된 사업장입니다.')
  //   return
  // }

  if (item.company.compName == '') {
    util.alert('사업장 이름을 입력하세요')
    return
  }

  if (item.company.ceoName == '') {
    util.alert('대표자명을 입력하세요')
    return
  }

  // if (item.address == '') {
  //   util.alert('주소를 입력하세요')
  //   return
  // }

  util.loading(true)

  //회원 가입 + 사업체 등록
  item.memName = item.company.compName;
  item.company.compTel = item.memTel;
  item.company.compEmail = item.memEmail;
  item.company.bizNo = bizNo;

  res = await User.joinMemWithCompany(item);

  util.loading(false)

  
  if(res.result) {
    result = res.result;
    if(result.code == 1) {
      util.messagebox('알림', '회원가입이 완료되었습니다.', function () {
      // router.push('/signin')
      }) 
    } else {
      util.alert(result.msg);
    }
  } else {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
  }

  router.push('/signin')
}
</script>
<style scoped>
.my-auto :deep(.el-input__inner) {
  height: 400px !important;
}
</style>