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
          <el-input v-model="item.memId" placeholder="아이디를 입력하세요." style="width: 400px; height: 40px" :prefix-icon="UserFilled" />
        </div>
        <div style="margin-bottom: 10px">
          <el-input v-model="item.memPwd" placeholder="비밀번호를 입력하세요." show-password @keyup.enter.native="handleEnterKey" style="width: 400px; height: 40px" :prefix-icon="Lock" />
        </div>
        <button style="width: 400px; height: 40px; background-color: #ee5f39; color: white" @click="clickSignin">LOGIN</button>
        <div style="margin-top: 10px; display: flex; justify-content: center">
          <el-link :underline="false" @click="clickSignup" style="margin-right: 10px; margin-left: 10px">가입신청</el-link>|<el-link
            :underline="false"
            @click="clickId"
            style="margin-right: 10px; margin-left: 10px"
            >아이디 찾기</el-link
          >|
          <el-link :underline="false" @click="clickPasswd" style="margin-left: 10px">비밀번호 찾기</el-link>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted } from 'vue'
import { useStore } from 'vuex'
import { util } from '~/global'
import { Login, Company, User } from '~/models'
import router from '~/router'
import { Lock, UserFilled } from '@element-plus/icons-vue'

const store = useStore()

const item = reactive({
  memId: '',
  memPwd: '',
})

onMounted(async () => {})

const handleEnterKey = async (event) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSignin();
  }
}
async function clickSignin() {
  if (item.memId === '') {
    util.alert('로그인 아이디를 입력하세요')
    return
  }

  if (item.memPwd === '') {
    util.alert('패스워드를 입력하세요')
    return
  }

  let res = await Login.login(item)
  const result = res.result;
  if(util.checkResult(result)) {
    
    const member = res.loginMember;
    console.log(member);
    const memType = member.memType;
    // if(memType != "10" && memType != "04")  {
    //   util.alert('사업자 대표계정만 접속 가능합니다.');
    //   res = await util.logout();
    //   if(util.checkResponse(res)) {
    //     router.push('/signin');
    //   }
    //   return;
    // } else {
      util.login(store, res);
    //}
    let company = res.loginCompany;
    console.log(company);
    store.commit('setCompany', company)

    router.push('/')
  }
  // if (result.code === 1) {
  //   util.login(store, res)
  //   const member = res.loginMember;
  //   console.log(member);

  //   if (member.memType != User.level.rootadmin) {
  //     let company = res.loginCompany;
  //     console.log(company);
  //     // let res2 = await Company.get(res.user.company)
  //     // let company = res2.item

  //     store.commit('setCompany', company)
  //   }

  //   router.push('/')
  // } else {
  //   console.log(res)
  //   util.alert('로그인 정보가 정확하지 않습니다')
  // }
}

function clickSignup() {
  router.push('/signup')
}

function clickId() {
  router.push('/findid')
}

function clickPasswd() {
  router.push('/findpasswd')
}
</script>
<style>
.flex-container {
  width: 100%;
  height: 400px;
  display: -webkit-box;
  display: -moz-box;
  display: -ms-flexbox;
  display: flex;

  -webkit-box-align: center;
  -moz-box-align: center;
  -ms-flex-align: center;
  align-items: center; /* 수직 정렬 */

  -webkit-box-pack: center;
  -moz-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center; /* 수평 정렬 */
}
</style>
