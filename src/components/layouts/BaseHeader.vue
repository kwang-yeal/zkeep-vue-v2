<template>
  <div class="base-header">
    <div class="base-title">
      <div class="header">
        <div :class="{ hide: !store.getters['getNav'] }" class="header-icon" @click="store.commit('setNav')"><img class="side-icon" alt="menu" src="../../assets/icon/menu.svg" /></div>
        <div class="header-title">
          <h2 class="page-tit">{{ data.title }}</h2>
        </div>
      </div>
    </div>
    <div class="header">
      <div>
        <el-dropdown>
          <span style="font-size: 12px">
            {{ store.getters['getUser'].name }}
            <el-icon class="el-icon--right">
              <arrow-down />
            </el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item style="font-size: 12px" @click="openEditDialog">회원정보 수정</el-dropdown-item>
              <el-dropdown-item style="font-size: 12px" divided @click="clickLogout">로그아웃</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <div style="clear: both"></div>
    </div>
  </div>
  <el-dialog v-model="data.visibleEdit" width="600px" title="회원 정보 수정">
    <div style="margin-top: 10px;">
      <el-form label-width="160px">
        <el-form-item label="아이디">
          <div style="width: 240px">{{ data.edit.memId }}</div>
        </el-form-item>
        <el-form-item label="이름">
          <el-input v-model="data.edit.memName" :readonly="isMemType10" maxlength="20" style="width: 240px" />
        </el-form-item>
        <el-form-item :label="isMemType10 ? '전화번호' : '휴대폰번호'">
          <el-input :model-value="data.edit.memTel" placeholder="숫자만 입력" @input="onTelInput" maxlength="13" style="width: 240px" />
        </el-form-item>
        <el-form-item label="이메일주소">
          <el-input v-model="data.edit.memEmail" maxlength="100" style="width: 360px" />
        </el-form-item>
        <el-form-item label="우편번호">
          <el-input v-model="data.edit.zipcode" maxlength="6" style="width: 140px" />
        </el-form-item>
        <el-form-item label="주소">
          <el-input v-model="data.edit.memAddr" maxlength="100" style="width: 500px" />
        </el-form-item>
        <el-form-item label="상세주소">
          <el-input v-model="data.edit.memAddrDtl" maxlength="100" style="width: 500px" />
        </el-form-item>
      </el-form>
      <div style="text-align: right; margin-top: 8px;">
        <el-button size="small" type="primary" @click="saveEdit">저장</el-button>
      </div>
    </div>
    <div style="margin-top: 20px; border-top: 1px solid #eee; padding-top: 16px;">
      <h3 style="margin: 0 0 12px 0; font-size: 16px;">비밀번호 변경</h3>
      <el-form label-width="160px">
        <el-form-item label="새 비밀번호">
          <el-input v-model="data.pwd.new" type="password" show-password style="width: 240px" />
        </el-form-item>
        <el-form-item label="비밀번호 확인">
          <el-input v-model="data.pwd.confirm" type="password" show-password style="width: 240px" />
        </el-form-item>
      </el-form>
    </div>
    <template #footer>
      <el-button size="small" @click="changePassword" :disabled="!canChangePassword()">비밀번호 변경</el-button>
      <el-button size="small" @click="data.visibleEdit = false">닫기</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch, watchEffect } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import router from '~/router'
import { util } from '~/global'
import { User } from '~/models'

const store = useStore()
const route = useRoute()

const isMemType10 = computed(() => store.getters['getUser']?.memType === '10')

const repairInsert = ref({})
const detailInsert = ref({})
const periodicInsert = ref({})

const data = reactive({
  id: 0,
  apt: {
    id: 0,
    tel: '',
  },
  repair: {
    reportdate: '',
  },
  menu: '',
  title: '',
  visibleEdit: false,
  edit: {
    memId: '',
    memName: '',
    memTel: '',
    memEmail: '',
    zipcode: '',
    memAddr: '',
    memAddrDtl: '',
  },
  pwd: {
    new: '',
    confirm: '',
  },
})

const apt = ref({})

watch(
  () => route.params.id,
  async () => {
    data.id = util.getInt(route.params.id)
  }
)

watch(
  () => route.path,
  async () => {
    var s = route.path.split('/')

    let menu = ''
    if (s[1] == 'management') {
      if (s.length == 3) {
        menu = s[1]
      } else {
        menu = `${s[1]}/${s[2]}`
      }
    } else {
      menu = s[2]
    }

    if (data.menu != menu) {
      data.menu = menu
    }

  }
)

watch(
  () => route.name,
  async () => {
    switch (route.name) {
      case 'ManagementDashboard':
        data.title = '대쉬보드'
        break
      case 'ManagementCustomercompany':
      case 'ManagementCustomer':
      case 'ManagementCustomerTotal':
        data.title = '고객관리'
        break
      case 'ManagementStatistics':
      case 'ManagementBilling':
      case 'ManagementTax':
        data.title = '매출 및 청구 관리'
        break
      case 'ManagementInspect':
      case 'ManagementBuilding':
      case 'ManagementInspectDefect':
        // data.title = '설비 & 점검 관리'
        data.title = '안전관리'
        break
      case 'ManagementFacility':
        data.title = '안전관리 > 설비현황'
        break
      case 'ManagementSlowCharger':
      case 'ManagementChargerFacility':
        data.title = '완속충전기 관리'
        break
      case 'ManagementCompanyinfo':
      case 'ManagementCompanylicene':
      case 'ManagementUser':
      case 'ManagementDepartment':
        data.title = '사업자 정보 및 관리'
        break
      default:
        ''
    }
  }
)

onMounted(async () => {})

async function clickLogout() {
  store.commit('setLogout')
  const res = await util.logout();
  if(util.checkResponse(res)) {
    router.push('/')
  }
}

function clickHome() {
  if (store.getters['getLevel'] == 'admin') {
    router.push('/management/sales')
  } else {
    router.push('/')
  }
}

// function clickBase(url) {
//   router.push(url)
// }

function openEditDialog() {
  const u = store.getters['getUser']
  data.edit = {
    memId: u.memId || '',
    memName: u.memName || '',
    memTel: formatTel(u.memTel || ''),
    memEmail: u.memEmail || '',
    zipcode: u.zipcode || '',
    memAddr: u.memAddr || '',
    memAddrDtl: u.memAddrDtl || '',
  }
  data.visibleEdit = true
}

function formatTel(val: string) {
  let s = (val || '').replace(/[^0-9]/g, '')
  if (s.startsWith('02')) {
    const f = s.replace(/^(\d{0,2})(\d{0,4})(\d{0,4})$/, (_, a, b, c) => [a, b, c].filter(Boolean).join('-'))
    return f.substring(0, 16)
  }
  const f = s.replace(/^(\d{0,3})(\d{0,4})(\d{0,4})$/, (_, a, b, c) => [a, b, c].filter(Boolean).join('-'))
  return f.substring(0, 16)
}

function onTelInput(val: string) {
  data.edit.memTel = formatTel(val)
}

async function saveEdit() {
  const payload = {
    memName: data.edit.memName,
    memTel: (data.edit.memTel || '').replace(/-/g, ''),
    memEmail: data.edit.memEmail,
    zipcode: data.edit.zipcode,
    memAddr: data.edit.memAddr,
    memAddrDtl: data.edit.memAddrDtl,
  }
  util.loading(true)
  const res = await User.update(payload)
  util.loading(false)
  if (util.checkResponse(res)) {
    const member = (res as any).loginMember
    store.commit('setLogin', { token: store.state.token, user: member })
    util.alert('저장되었습니다.')
    data.visibleEdit = false
  }
}

function canChangePassword() {
  return !!data.pwd.new && data.pwd.new === data.pwd.confirm
}

async function changePassword() {
  if (!canChangePassword()) {
    util.alert('비밀번호가 일치하지 않습니다')
    return
  }
  const payload = {
    newPwd: data.pwd.new,
  }
  if(!confirm("비밀번호를 변경하시겠습니까?")) {
    return
  }
  util.loading(true)
  const res = await User.updatePassword(payload)
  util.loading(false)
  if (util.checkResponse(res)) {
    util.alert('비밀번호가 변경되었습니다')
    data.pwd.new = ''
    data.pwd.confirm = ''
  }
}
</script>
