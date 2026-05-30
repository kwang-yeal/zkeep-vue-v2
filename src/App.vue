<template>
  <div class="wrapper">
    <!--<ManagementMenu v-if="data.menu == 'management' || data.menu == 'building'" />-->
    <CheckMenu v-if="data.menu == 'management' || data.menu == 'building' || data.menu == 'mypage'" />
    <div style="flex: 1; min-width: 0">
      <BaseHeader v-if="data.menu != 'report' && data.menu != 'terms-agree' && store.state.token != null && store.state.token != ''" />
      <BaseTab v-if="!isMenuActive('ManagementDashboard')" />
      <div style="padding: 10px 10px">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watchEffect, onMounted } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { User } from '~/models'
import { util } from '~/global'

const store = useStore()
const route = useRoute()

const data = reactive({
  menu: '',
})

onMounted(async () => {
  if (store.state.token) {
    try {
      const res = await User.getMyInfo()
      if (util.checkResponse(res)) {
        // 기존 토큰은 유지하고 사용자 정보만 업데이트
        store.commit('setLogin', {
          token: store.state.token,
          user: res.member
        })
      }
    } catch (e) {
      console.error(e)
    }
  }
})

watchEffect(() => {
  var s = route.path.split('/')

  if (s[1] == 'management') {
    /*
       if (s.length == 3) {
       data.menu = s[1]
       } else {
       data.menu = `${s[1]}/${s[2]}`
       }
     */
    data.menu = s[1]
  } else if (s[1] == 'building') {
    data.menu = s[1]
  } else if (s[1] == 'mypage') {
    data.menu = s[1]
  } else if (s[1] == 'terms-agree') {
    data.menu = 'terms-agree'
  } else {
    data.menu = s[2]
  }
})

const isMenuActive = (routeName: any) => routeName === route.name
</script>

<!-- <style>
body {
  display: flex;
  flex-direction: column;
  height: 100%;
}

#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.file-uploader .file {
  width: 100px;
  height: 100px;
  display: block;
}

.file-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.file-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.file-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
}

</style> -->

<style lang="css">
@import '../src/assets/css/reset.css';
@import '../src/assets/css/main.css';
</style>
