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
    <div class="header header-right-area">
      <div class="header-icon-group">
        <div class="notif-wrap" ref="notifWrapRef">
          <button class="header-icon-btn" title="알림" @click="toggleNotif">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span v-if="unreadCount > 0" class="notif-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
          </button>
          <div v-if="notifOpen" class="notif-dropdown">
            <div class="notif-hd">
              <span class="notif-hd-title">알림</span>
              <button v-if="notifications.length > 0" class="notif-read-all" @click="markAllRead">모두 읽음</button>
            </div>
            <div v-if="notifications.length === 0" class="notif-empty">새로운 알림이 없습니다.</div>
            <div v-for="n in notifications" :key="n.notifSeq"
              :class="['notif-item', { unread: n.readYn === 'N' }]"
              @click="readNotif(n)">
              <div class="notif-title">{{ n.title }}</div>
              <div class="notif-date">{{ formatNotifDate(n.regDtm) }}</div>
            </div>
          </div>
        </div>
      </div>

      <el-dropdown trigger="click" placement="bottom-end">
        <div class="header-profile-trigger">
          <div class="header-avatar">{{ avatarText }}</div>
          <div class="header-user-info">
            <span class="header-user-name">{{ store.getters['getUser']?.memName }}</span>
            <span class="header-company-name">{{ companyName }}</span>
          </div>
          <el-icon class="el-icon--right" style="color:#888; margin-left:4px"><arrow-down /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item style="font-size:13px" @click="openEditDialog">회원정보 수정</el-dropdown-item>
            <el-dropdown-item v-if="isAdminRole" style="font-size:13px" @click="goCompanyInfo">사업자 정보 관리</el-dropdown-item>
            <el-dropdown-item v-if="isAdminRole" style="font-size:13px" @click="goSubscription">구독관리</el-dropdown-item>
            <el-dropdown-item v-if="isAdminRole" style="font-size:13px" @click="goPayments">결제내역</el-dropdown-item>
            <el-dropdown-item style="font-size:13px" @click="goTerms">약관 및 정책</el-dropdown-item>
            <el-dropdown-item style="font-size:13px" divided @click="goGuide">지킴E 이용가이드</el-dropdown-item>
            <el-dropdown-item style="font-size:13px;color:#f26e52" @click="clickLogout">로그아웃</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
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
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import router from '~/router'
import { util } from '~/global'
import { User } from '~/models'

const store = useStore()
const route = useRoute()

const isMemType10 = computed(() => store.getters['getUser']?.memType === '10')
const isAdminRole = computed(() => ['09', '10'].includes(store.getters['getUser']?.memType ?? ''))

const notifOpen = ref(false)
const notifications = ref<any[]>([])
const unreadCount = ref(0)
const notifWrapRef = ref<HTMLElement | null>(null)

const toggleNotif = async () => {
  notifOpen.value = !notifOpen.value
  if (notifOpen.value) await loadNotifications()
}

const onDocClick = (e: MouseEvent) => {
  if (notifWrapRef.value && !notifWrapRef.value.contains(e.target as Node)) {
    notifOpen.value = false
  }
}

const loadNotifications = async () => {
  try {
    const res = await util.get('/api/v1/notification/list')
    notifications.value = res.list ?? []
  } catch (e) {}
}

const loadUnreadCount = async () => {
  try {
    const res = await util.get('/api/v1/notification/unread-count')
    unreadCount.value = res.unreadCnt ?? 0
  } catch (e) {}
}

const readNotif = async (n: any) => {
  if (n.readYn === 'N') {
    try {
      await util.post('/api/v1/notification/read', { notifSeq: n.notifSeq })
      n.readYn = 'Y'
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    } catch (e) {}
  }
  notifOpen.value = false
  if (n.refType === 'INNER_NOTICE' && n.refSeq) {
    router.push({ name: 'NoticeDetail', params: { noticeType: 'inner', noticeSeq: n.refSeq } })
  } else if (n.refType === 'BOARD_POST' && n.refSeq) {
    try {
      const res = await util.get(`/api/v1/comp/board/post/${n.refSeq}`)
      const boardSeq = res.item?.boardSeq
      if (boardSeq) {
        router.push({ name: 'BoardPostDetail', params: { boardSeq, postSeq: n.refSeq } })
      }
    } catch (e) {}
  }
}

const markAllRead = async () => {
  await util.post('/api/v1/notification/read-all', {})
  notifications.value.forEach(n => n.readYn = 'Y')
  unreadCount.value = 0
}

const formatNotifDate = (d: any) => d ? new Date(d).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''

let notifTimer: ReturnType<typeof setInterval> | null = null

const companyName = computed(() => store.getters['getCompany']?.compName ?? '')
const avatarText = computed(() => {
  const name = store.getters['getUser']?.memName ?? ''
  return name.length > 0 ? name.charAt(0) : '?'
})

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
        // 관리주체(02)는 '내 시설' 관점
        data.title = store.getters['getCompany']?.compType === '02' ? '내 시설' : '고객관리'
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
      case 'MypageSubscription':
        data.title = '구독관리'
        break
      case 'MypagePayments':
        data.title = '결제내역'
        break
      case 'MypageTerms':
        data.title = '약관 및 정책'
        break
      case 'ManagementNotice':
      case 'NoticeDetail':
      case 'NoticeAdd':
        data.title = '공지사항'
        break
      case 'ManagementBoardManage':
      case 'BoardPost':
      case 'BoardPostDetail':
      case 'BoardPostAdd':
        data.title = '게시판'
        break
      case 'ManagementInquiry':
        data.title = '문의관리'
        break
      case 'Equipment':
      case 'EquipmentDetail':
      case 'EquipmentAdd':
        data.title = '장비관리'
        break
      default:
        ''
    }
  }
)

onMounted(async () => {
  await loadUnreadCount()
  notifTimer = setInterval(loadUnreadCount, 60000)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => {
  if (notifTimer) clearInterval(notifTimer)
  document.removeEventListener('click', onDocClick)
})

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

function goCompanyInfo() {
  router.push({ name: 'ManagementCompanyinfo' })
}

function goSubscription() {
  router.push({ name: 'MypageSubscription' })
}

function goPayments() {
  router.push({ name: 'MypagePayments' })
}

function goTerms() {
  router.push({ name: 'MypageTerms' })
}

function goGuide() {
  window.open('https://guide.zkeep.space')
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

<style scoped>
.notif-wrap { position: relative; }
.notif-badge { position: absolute; top: 2px; right: 2px; background: #ff4d4f; color: #fff; font-size: 10px; font-weight: 700; padding: 1px 4px; border-radius: 8px; min-width: 16px; text-align: center; line-height: 1.4; }
.notif-dropdown { position: absolute; top: calc(100% + 8px); right: 0; width: 300px; background: #fff; border: 1px solid #e8e8e8; border-radius: 8px; box-shadow: 0 4px 16px rgba(0,0,0,0.12); z-index: 999; max-height: 400px; overflow-y: auto; }
.notif-hd { display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; border-bottom: 1px solid #f0f0f0; }
.notif-hd-title { font-size: 14px; font-weight: 600; }
.notif-read-all { background: none; border: none; font-size: 12px; color: #1890ff; cursor: pointer; }
.notif-empty { padding: 24px; text-align: center; font-size: 13px; color: #999; }
.notif-item { padding: 12px 16px; cursor: pointer; border-bottom: 1px solid #f5f5f5; transition: background 0.1s; }
.notif-item:hover { background: #f5f5f5; }
.notif-item.unread { background: #e6f7ff; }
.notif-item.unread:hover { background: #bae7ff; }
.notif-title { font-size: 13px; line-height: 1.4; margin-bottom: 4px; }
.notif-date { font-size: 11px; color: #999; }
</style>
