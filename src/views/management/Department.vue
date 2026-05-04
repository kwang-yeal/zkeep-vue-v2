<template>
  <Title title="조직 관리" />
  <div style="display: flex; width: 100%; height: 100%" class="wrapper">
    <div style="flex-grow: 0; margin-right: 10px; border: 1px solid #ddd; width: 300px">
      <el-tree
        ref="treeRef"
        style="max-width: 600px"
        class="filter-tree"
        :data="data.items"
        :props="defaultProps"
        default-expand-all
        :filter-node-method="filterNode"
        :expand-on-click-node="false"
        @node-click="handleNodeClick"
        :draggable="canWrite"
        node-key="deptSeq"
        :allow-drop="allowDrop"
        :allow-drag="allowDrag"
        @node-drag-start="handleDragStart"
        @node-drag-enter="handleDragEnter"
        @node-drag-leave="handleDragLeave"
        @node-drag-over="handleDragOver"
        @node-drag-end="handleDragEnd"
        @node-drop="handleDrop"
      />
    </div>

    <div style="flex-grow: 1" class="table-wrapper">
      <el-descriptions class="margin-top" :column="3" border>
        <el-descriptions-item>
          <template #label>
            <div style="text-align: center">조직 명</div>
          </template>
          <div style="display: flex; justify-content: space-between">
            <el-input v-model="name" style="width: 300px" placeholder="검색할 조직 명을 입력해 주세요" />
            <div style="flex: 1; display: flex; align-items: center; justify-content: right">
              <!-- <el-button size="small" type="info" @click="clickShareUrl">가입 URL 공유</el-button> -->
              <el-button v-if="canWrite" size="small" type="success" @click="showDeptDialog">조직이동</el-button>
              <el-button v-if="canWrite" size="small" type="primary" @click="clickInsert">등록</el-button>
              <el-button v-if="canWrite" size="small" type="primary" @click="clickUpdate">수정</el-button>
            </div>
          </div>
        </el-descriptions-item>
      </el-descriptions>

      <el-table :data="data.users" border style="width: 1150px;" :height="height(235)" ref="userListRef" @selection-change="changeList">
      <!-- <el-table :data="item.memberList" border style="width: 1150px" :height="height(235)" ref="listRef"> -->
        <el-table-column type="selection" width="40" align="center"/>
        <el-table-column prop="memSeq" label="회원번호" align="left" min-width="80"/>
        <el-table-column prop="memName" label="이름" align="left" min-width="80"/>
        <el-table-column prop="memCompType" label="구분" align="left" min-width="80"/>
        <el-table-column prop="memStatName" label="상태" align="left" min-width="80"/>
        <el-table-column prop="memTypeName" label="권한" align="left" min-width="80"/>
        <el-table-column prop="roleName" label="직급/직책" align="left" min-width="80"/>
        <el-table-column prop="deptName" label="조직명" align="left" min-width="100" />
          
        <el-table-column prop="memEmail" label="이메일" align="center" min-width="100" />
        <el-table-column prop="memTel" label="연락처" align="center" min-width="100" />
      </el-table>
    </div>
  </div>

  <el-dialog v-model="data.visible" width="800px">
    <y-table>
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.useFlag">
            <el-radio value="01">사용</el-radio>
            <el-radio value="02">미사용</el-radio>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>조직 명</y-th>
        <y-td>
          <el-input v-model="data.item.deptName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>조직 장</y-th>
        <y-td>
          <el-input v-model="data.item.headMemName" readonly @click="clickMaster" />
          <el-input v-model="data.item.headMemSeq" type="hidden" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상위 조직</y-th>
        <y-td>
          <el-select v-model.number="data.item.preDeptSeq" placeholder="팀" style="width: 150px">
            <el-option v-for="item in data.departments" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>순번</y-th>
        <y-td>
          <el-input v-model="data.item.dispOrd" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button v-if="data.item.deptSeq > 0" size="small" type="danger" @click="clickRemove">삭제</el-button>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button v-if="canWrite" size="small" type="primary" @click="clickSubmit"><span v-if="data.item.deptSeq > 0">수정</span> <span v-else>등록</span></el-button>
    </template>
  </el-dialog>

  <!-- 조직장 설정화면 -->
  <el-dialog v-model="data.visibleMaster" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
      <el-input v-model="data.searchMaster.memName" placeholder="회원명" style="width: 300px" @input="debouncedSearch" />
    </div>
    <el-table  :data="data.masters" border :height="'300px'" ref="masterListRef" @row-click="changeMasterList" v-infinite="getMasters">
      <el-table-column prop="memId" label="로그인아이디" align="left" />
      <el-table-column prop="memName" label="이름" align="left" width="80" />
      <el-table-column prop="deptName" label="조직명" align="left" width="100" />
      <el-table-column prop="memTypeName" label="권한" align="left" width="100"/>
      <el-table-column prop="memEmail" label="이메일" align="left" />
      <el-table-column prop="memTel" label="연락처" align="left" width="100" />
      <el-table-column prop="memStatName" label="상태" align="center" width="70" />
    </el-table>
    <template #footer>
      <el-button size="small" @click="clickCancelMaster">닫기</el-button>
      <el-button size="small" type="primary" @click="clickSubmitMaster">등록</el-button>
    </template>
  </el-dialog>

  <!-- 조직 이동 화면 -->
  <el-dialog v-model="data.visibleDept" width="800px">
    <Title title="회원 조직 이동" />
    <ul>
      <li>조직 이동시 승인대기/사용중지 회원들의 상태가 사용중으로 변경됩니다. (미승인 조직 제외)</li>
    </ul>
    <div></div>
    <y-table>
      <y-tr>
        <y-th>조직</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.deptSeq" placeholder="조직" style="width: 150px">
            <el-option v-for="item in data.deptList" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
          </el-select>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleDept = false">취소</el-button>
      <el-button size="small" type="primary" @click="moveMember">이동</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleView" width="600px">
    <el-card shadow="never">
      <p class="text item">URL: {{ data.sns.url }}</p>
    </el-card>
    <div style="margin: 10px">
      <el-button @click="clickCopyUrl"> URL 복사 </el-button>
    </div>
    <y-table>
      <y-tr>
        <y-th>휴대폰번호</y-th>
        <y-td>
          <el-input type="tel" v-model="data.sns.to" maxlength="11" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>발송내용</y-th>
        <y-td>
          <el-input v-model="data.sns.message" :rows="4" type="textarea" />
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <!-- <el-button size="small" type="primary" @click="clickSNS">등록</el-button> -->
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch, computed } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Department, Company, Userlist } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable, ElTree } from 'element-plus'
import Sns from '~/models/sns'
import Extra from '~/models/extra'
import type { DragEvents } from 'element-plus/es/components/tree/src/model/useDragNode'
import type { AllowDropType, NodeDropType } from 'element-plus/es/components/tree/src/tree.type'
import type Node from 'element-plus/es/components/tree/src/model/node'

interface Tree {
  [key: string]: any
}
interface DeptOption {
  deptSeq: number | string
  deptName: string
}
interface TreeNode {
  deptSeq: number
  compSeq: number
  label: string
  children: TreeNode[]
  useFlag: string
  status: number
  memberList: any[]
  preDeptSeq?: number
  headMemSeq?: number
  dispOrd?: number
  deptName?: string
}

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

const model = Department

const item = {
  // id: 0,
  // name: '',
  // master: 0,
  // status: 1,
  // order: 0,
  // parent: 0,
  // company: 0,
  // date: '',
  deptSeq: null,
  deptName: null,
  useFlag: '01',
  headMemSeq: null,
  dispOrd: 10,
  preDeptSeq: 0,
  memberList: [],
}

const user = {
  id: 0,
  loginid: '',
  passwd: '',
  name: '',
  email: '',
  tel: '',
  address: '',
  addressetc: '',
  joindate: '',
  careeryear: 0,
  careermonth: 0,
  level: 1,
  approval: 1,
  rejectreason: '',
  status: 1,
  company: 0,
  department: 0,
  date: '',
}

const sns = {
  to: '',
  message: `지킴E 가입 URL\n팀명: \nURL: https://app.zkeep.space/#/join/user`,
  url: 'https://app.zkeep.space/#/join/user',
}

const data = reactive({
  session: {
    level: 0,
    company: 0,
    compSeq: 0,
  },
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  page: 1,
  pagesize: 0,
  users: [] as any[],
  userTotal: 0,
  userpage: 1,
  userpagesize: 20,
  master: util.clone(user),
  dummyMaster: util.clone(user),
  masters: [],
  masterTotal: 0,
  masterpage: 1,
  masterpagesize: 20,
  departmentItem: util.clone(item),
  departments: [] as Array<{ deptSeq: number; deptName: string }>,
  item: util.clone(item),
  visible: false,
  visibleMaster: false,
  visibleView: false,
  visibleDept: false,
  search: {
    text: '',
    company: 0,
  },
  searchMaster: {
    memName: '',
  },
  sns: util.clone(sns),
  companys: [],
  company: { compSeq: 0, compName: '' },
  userList: [],
  deptList: [] as DeptOption[],
  itemMap: {} as Record<number, { item: any }>,
})

const name = ref('')

const treeRef = ref<InstanceType<typeof ElTree>>()

const defaultProps = {
  children: 'children',
  label: 'label',
}

watch(name, val => {
  treeRef.value!.filter(val)
})

const filterNode = (value: string, data: Tree) => {
  if (!value) return true
  return data.label.includes(value)
}

/**
 * 특정 부서 클릭시 해당 직원목록 가져오기
 * 
 * @param tree 
 */
const handleNodeClick = async (tree: Tree) => {
  // console.log("domain::" + import.meta.env.VITE_APP_DOMAIN);
  // console.log(import.meta.env);
  

  data.departmentItem = tree
  // data.sns.url = `https://app.zkeep.space/#/join/user?company=${data.departmentItem.company}&department=${data.departmentItem.id}`
  data.sns.url = `${import.meta.env.VITE_APP_DOMAIN}/#/join/user?company=${data.departmentItem.company}&department=${data.departmentItem.id}`
  data.sns.message = `지킴E 가입 URL\n팀명: ${data.departmentItem.name}\nURL: ${data.sns.url}`
  if (data.departmentItem.deptSeq == 0) {
    // return
  }
  console.log(tree)
  getDepartmentUsers(tree)
}

const handleDragStart = (node: Node, ev: DragEvents) => {
  // console.log('drag start', node)
}
const handleDragEnter = (draggingNode: Node, dropNode: Node, ev: DragEvents) => {
  // console.log('tree drag enter:', dropNode.label)
}
const handleDragLeave = (draggingNode: Node, dropNode: Node, ev: DragEvents) => {
  // console.log('tree drag leave:', dropNode.label)
}
const handleDragOver = (draggingNode: Node, dropNode: Node, ev: DragEvents) => {
  // console.log('tree drag over:', dropNode.label)
}
const handleDragEnd = async (draggingNode: Node, dropNode: Node, dropType: NodeDropType, ev: DragEvents) => {
  // console.log('tree drag end:', dropNode && dropNode.label, dropType)
  // console.log('tree drag end:', dropNode)
  // console.log(draggingNode.data)
  // console.log(dropNode.data)
  let item = draggingNode.data

  // const param = {
  //   deptSeq: item.deptSeq,
  //   preDeptSeq: item.preDeptSeq,
  //   deptName: item.deptName,
  //   headMemSeq: item.headMemSeq,
  //   useFlag: item.useFlag,
  //   dispOrd,
  // }
  console.log(dropType)
  // console.log(data.items);
  // console.log(dropNode.parent.data.children);
  if (dropType == 'before' || dropType == 'after') {
    item.preDeptSeq = dropNode.data.preDeptSeq
    for (let i = 0; i < dropNode.parent.data.children.length; i++) {
      dropNode.parent.data.children[i].dispOrd = i + 1
      console.log(dropNode.parent.data.children[i]);
      item = dropNode.parent.data.children[i];
      const param = {
        deptSeq: item.deptSeq,
        preDeptSeq: item.preDeptSeq,
        deptName: item.deptName,
        headMemSeq: item.headMemSeq,
        useFlag: item.useFlag,
        dispOrd: item.dispOrd,
      }
      // await model.update(dropNode.parent.data.children[i]);
      await model.update(param);
    }
  } else {
    item.preDeptSeq = dropNode.data.deptSeq
    item.dispOrd = dropNode.data.children.length
    console.log(item);
    const param = {
      deptSeq: item.deptSeq,
      preDeptSeq: item.preDeptSeq,
      deptName: item.deptName,
      headMemSeq: item.headMemSeq,
      useFlag: item.useFlag,
      dispOrd: item.dispOrd,
    }
    // await model.update(dropNode.parent.data.children[i]);
    await model.update(param);
    // await model.update(item)
  }
  data.deptList = [];
  setDeptList(data.items[0]);
}
const handleDrop = (draggingNode: Node, dropNode: Node, dropType: NodeDropType, ev: DragEvents) => {
  // console.log('tree drop:', dropNode.label, dropType)
}
const allowDrop = (draggingNode: Node, dropNode: Node, type: AllowDropType) => {
  if (draggingNode.data.status !== dropNode.data.status) {
    return false
  } else {
    return true
  }
}
const allowDrag = (draggingNode: Node) => {
  if (draggingNode.data.id == 0) {
    return false
  } else {
    return true
  }
}

function getDepartmentUsers(tree: any) {
  data.userTotal = 0
  data.users = []
  dfs(tree)
  masterFirst(tree)
}

function dfs(tree: any): void {
  // data.users = tree.memberList == null ? [] : tree.memberList;
  // data.users = (tree.preDeptSeq === 0) ? [] : [...new Set(data.usears.concat(tree.memberList))];
  // data.users = tree.memberList == null ? [] : [...new Set(data.users.concat(tree.memberList))];
  console.log("@dfs");
  // console.log(tree.memberList);
  // if(tree.memberList === undefined) {
  //   console.log(!util.isEmpty(tree.memberList));
  // }
  if(!util.isEmpty(tree.memberList)) {
    console.log("회원추가");
    data.users = [...new Set(data.users.concat(tree.memberList))];
  }
  
  console.log(data.users);
  // await getUsers(tree.deptSeq, tree.useFlag)
  // getUsers(tree.deptSeq, tree.useFlag)
  for (const child of tree.children || []) {
    // if(!util.isEmpty(child.memberList)) {
    //   data.users = data.users.concat(child.memberList);
    // }
    dfs(child)
  }
  // console.log(data.users);
}

function getUsers(deptSeq: any, status: any) {
  // let res = await User.find({
  //   page: data.userpage,
  //   pagesize: data.userpagesize,
  //   company: data.session.company,
  //   department: departmentId,
  //   approval: 3,
  //   status: status,
  //   orderby: 'u_id desc',
  // })

  console.log(`deptSeq:: ${deptSeq}, status:: ${status}`);
  // data.items.
  // let res = await Userlist.list({
  //   page: {
  //     pageSize: -1,
  //   }
  // })

  // if (res.items == null) {
  //   res.items = []
  // }

  // let items = []

  // for (let i = 0; i < res.items.length; i++) {
  //   let item = res.items[i]
  //   item.index = data.users.length + i + 1
  //   items.push(item)
  // }

  // data.userTotal += res.total
  // data.users = data.users.concat(items)
}

function masterFirst(tree: any) {
  console.log("@@masterFirst -> ");
  console.log(tree);
  if (!util.isEmpty(tree.headMemSeq)) {
    let targetItem
    for (let i = 0; i < data.users.length; i++) {
      if (data.users[i]['memSeq'] == tree.headMemSeq) {
        targetItem = data.users.splice(i, 1)[0]
        break
      }
    }

    if (targetItem != null) {
      data.users.unshift(targetItem)
    }

    // for (let i = 0; i < data.users.length; i++) {
    //   data.users[i].index = i + 1
    // }
  }
}

/**
 * 조직이동 다이얼로그 화면표시
 */
const showDeptDialog = () => {
  const ungroup = data.deptList.filter(item => item.deptSeq == '');
  const header = data.deptList.filter(item => item.deptSeq == 0);
  if(util.isEmpty(ungroup)) {
    data.deptList.push({deptSeq: '', deptName: '미승인'});
  }
  if(util.isEmpty(header)) {
    data.deptList = [{deptSeq: 0, deptName: data.company.compName}, ...data.deptList];
    // data.deptList.push({deptSeq: 0, deptName: '미승인'});
  }
  console.log(data.deptList);
  if(listSelection.value.length === 0) {
    util.alert("대상을 선택하세요.");
    return;
  }
  
  data.visibleDept = true;
}

/**
 * 회원 조직 이동. 가입승인과 동일한 api사용
 */
const moveMember = async () => {
  console.log(listSelection.value)
  console.log(data.item.deptSeq)
  if (listSelection.value.length === 0) {
    util.alert('대상을 선택하세요.')
    return
  }
  const deptSeq = data.item.deptSeq
  if (util.isEmpty(deptSeq)) {
    util.alert('이동시킬 조직을 선택하세요.')
    return
  }

  const internalSeqs: number[] = []
  const externalSeqs: number[] = []
  for (const mem of listSelection.value) {
    if (mem.memCompType === '사내' || mem.memCompType === '본사') {
      internalSeqs.push(mem.memSeq)
    } else {
      externalSeqs.push(mem.memSeq)
    }
  }

  util.confirm('회원의 조직을 변경합니다.', async function () {
    const param = {
      seqs: internalSeqs.join(','),
      tfMemSeqs: externalSeqs.join(','),
      deptSeq,
    }
    console.log(param)
    util.loading(true)
    const res = await User.acceptJoin(param)
    if (util.checkResponse(res)) {
      util.alert('처리되었습니다.')
      await getItems()
      data.visibleDept = false

      util.loading(false)
    }
  })
}

/**
 * 기본정보 가져오기 -> 업체정보와 업체 직원목록
 */
async function initData() {
  // console.log(data.session);
  let res = await Company.get(data.session.compSeq)
  console.log(res)
  if(util.checkResponse(res)) {
    data.company = res.company;
  }
  // res = await Userlist.list({
  //   page: {
  //     pageSize: -1,
  //   }
  // })
  // if(util.checkResponse(res)) {
  //   data.users = res.memberList;
  // }
}

async function getItems() {
  data.users = [];
  console.log("getItems")
  const itemMap = data.itemMap;

  const res = await model.find({})
  // console.log("getItems.response::");
  // console.log(res)
  if(!util.checkResponse(res)) {
    return
  }
  const deptList = res.deptList;
  const ungroupList = res.ungroupList;

  let items = []
  let notApprovedItems = []

  let allMemList = [];
  for (let i = 0; i < deptList.length; i++) {
    let item = deptList[i];
    item.label = item.deptName;
    item.children = [];
    itemMap[item.deptSeq] = {item: item};
    // console.log(item)
    if(item.useFlag === '01') {
      if(item.preDeptSeq === 0) {
        items.push(itemMap[item.deptSeq].item);
      } else {
        console.log("preDeptSeq::" + item.preDeptSeq);
        console.log(itemMap[item.preDeptSeq]);
        if(!itemMap[item.preDeptSeq]) {
          console.error("aaaa");
        } else {
          itemMap[item.preDeptSeq].item.children.push(itemMap[item.deptSeq].item);
        }
      }
      if(!util.isEmpty(item.memberList)) {
        allMemList = allMemList.concat(item.memberList);
      }
      
    } else {
      notApprovedItems.push(itemMap[item.deptSeq].item)
    }
  }

  let item = { label: '', children: [] }
  // console.log(data.company);
  item.deptSeq = 0
  item.compSeq = data.company.compSeq;
  item.label = data.company.compName;
  item.children = items.filter((i) => i.deptSeq != 0);
  // item.children = items;
  item.useFlag = "01";
  item.status = 1;
  item.memberList = allMemList;
  // let item = itemMap[0];

  
  console.log(item.memberList);
  // item.company = data.company.id
  // item.name = data.company.name
  // item.label = data.company.name
  // item.children = items
  // item.status = 1

  let notApprovedItem = { label: '미승인', children: [], useFlag: "02" }
  notApprovedItem.deptSeq = 0
  notApprovedItem.children = notApprovedItems
  notApprovedItem.memberList = ungroupList;

  // data.total = res.total
  // data.items = [item, notApprovedItem]
  data.items = [item, notApprovedItem]

  console.log(data.items);

  // let reverseItem = res.items.reverse()
  // data.departments = [{ id: 0, name: data.company.name, status: 1 }, ...reverseItem]
  // console.log("before reverse::");
  // console.log(deptList);
  let reverseItem = deptList.reverse();
  //data.departments = [{deptSeq: 0, deptName: data.company.compName, useFlag: '01'}, ...reverseItem];
  data.departments = reverseItem;
  // data.departments = reverseItem;
  // console.log("reverseItem::");
  // console.log(data.departments)

  data.departmentItem = util.clone(item)
  // 재생성 전에 초기화하여 중복/잔존 항목을 방지
  data.deptList = []
  setDeptList(data.items[0]);
}

const setDeptList = (obj: any) => {
  for(const dept of obj.children) {
    data.deptList.push({deptSeq: dept.deptSeq, deptName: dept.deptName});
    setDeptList(dept);
  }
}


async function getMasters(reset?: boolean) {
  if (isFetchingMasters.value) {
    return
  }

  if (reset !== true) {
    if (data.masterTotal > 0 && data.masters.length >= data.masterTotal) {
      return
    }

    const wrapEl = getMasterTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      const atBottom = scrollHeight <= Math.ceil(scrollTop + clientHeight)
      if (atBottom) {
        if (lastMasterInfiniteTriggerScrollTop.value === scrollTop) {
          return
        }
        lastMasterInfiniteTriggerScrollTop.value = scrollTop
      }
    }
  } else {
    lastMasterInfiniteTriggerScrollTop.value = null
  }

  isFetchingMasters.value = true
  try {
  if (reset == true) {
    data.masterpage = 1
    // data.masters = []
  }

  let res = await Extra.usersearch({
    memName: data.searchMaster.memName,
    memStat: '02',
    page: {
      pageNo: data.masterpage,
      pageSize: data.masterpagesize,
    },
  })
  console.log(res);
  if(util.checkResponse(res)) {
    const memberList = res.memberList;
    console.log(memberList);
    if(reset === true || data.masterpage === 1) {
      data.masters = memberList;
    } else {
      data.masters = data.masters.concat(memberList);
    }
    
    const page = res.page;
    data.masterTotal = page.totalCnt;
    data.masterpage++;
  }
  } finally {
    isFetchingMasters.value = false
  }
}
/**
 * 조직 등록 폼
 */
function clickInsert() {
  console.log("@@ 조직 등록");
  // console.log(data.departmentItem);
  data.item = util.clone(item)
  data.master = util.clone(user)
  data.item.preDeptSeq = data.departmentItem.deptSeq;
  data.item.order = data.departmentItem.children.length + 1
  data.visible = true
}

async function clickUpdate() {
  console.log(`@@clickUpdate -> ${JSON.stringify(data.departmentItem)}`);
  if (data.departmentItem.deptSeq == 0) {
    return
  }
  data.item = util.clone(data.departmentItem)
  // if (data.item.master == 0) {
  //   data.master = util.clone(user)
  // } else {
  //   util.loading(true)
  //   let res = await User.get(data.item.master)
  //   data.master = res.item
  //   util.loading(false)
  // }
  data.visible = true
}

function clickMaster() {
  console.log("@clickMaster");
  data.searchMaster.memName = ''
  getMasters(true)
  data.visibleMaster = true
}

function clickShareUrl() {
  data.visibleView = true
}

onMounted(async () => {
  // console.log("onMounted")
  data.session = store.getters['getUser']

  util.loading(true)

  await initData()
  await getItems()
  // console.log("onMounted done");
  data.visible = false
  util.loading(false)
})

const handleEnterKey = async (event: any) => {
  if(event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}

const debounce = (fn: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>
  return (...args: any[]) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

const debouncedSearch = debounce(() => {
  clickSearch()
}, 300)

function clickSearch() {
  getMasters(true)
}

function clickCancel() {
  data.visible = false
  data.visibleView = false
  data.master = util.clone(user)
}

function clickCancelMaster() {
  data.visibleMaster = false
}

const userListRef = ref<InstanceType<typeof ElTable>>()
const masterListRef = ref<InstanceType<typeof ElTable>>()
const isFetchingMasters = ref(false)
const lastMasterInfiniteTriggerScrollTop = ref<number | null>(null)
const getMasterTableWrapEl = (): HTMLElement | null => {
  const el = (masterListRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref<any[]>([])
const toggleListSelection = (rows?: any[]) => {
  if (rows) {
    rows.forEach((row: any) => {
      userListRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    userListRef.value!.clearSelection()
  }
}
const changeList = (val: any[]) => {
  listSelection.value = val
}

/**
 * 팀장 교체
 * @param val 
 */
const changeMasterList = (val: any) => {
  console.log(val)
  data.item.headMemName = val.memName;
  data.item.headMemSeq = val.memSeq;
  //data.dummyMaster = val;
  // clickSubmitMaster()
  data.visibleMaster = false;
}

/**
 * 팀 등록
 */
async function clickSubmit() {
  let item = util.clone(data.item)
  let tree = data.departmentItem

  console.log(item);

  if (item.deptName == '') {
    util.alert('조직명을 입력하세요')
    return
  }

  if (util.isEmpty(data.headMemSeq) || data.headMemSeq == 0) {
    //util.alert('팀/그룹 장을 선택하세요')
    //return
  }

  // if (item.dispOrd == '') {
  //   // util.alert('순번을 입력하세요')
  //   // return
  //   item.dispOrd
  // }

  util.loading(true)

  const dispOrd = util.getInt(item.dispOrd)

  const param = {
    deptSeq: item.deptSeq,
    preDeptSeq: item.preDeptSeq,
    deptName: item.deptName,
    headMemSeq: item.headMemSeq,
    useFlag: item.useFlag,
    dispOrd,
  }

  if (item.deptSeq > 0) {
    //부서 정보 수정
    await model.update(param)
    // if (item.master != 0) {
    //   data.master.department = item.id
    //   await User.update(data.master)
    // }
  } else {
    //부서 등록
    let res = await model.insert(param)
    console.log(res);
    // if (item.master != 0) {
    //   data.master.department = res.id
    //   //회원정보 수정? ㅁ
    //   await User.update(data.master)
    // }
  }

  // let result = data.departments.filter(depart => depart.parent == item.parent)
  // result = result.filter(depart => depart.status == item.status)
  // result = result.filter(re => re.id != item.id)
  // result.reverse()
  // console.log(result)

  // for (let i = 0; i < result.length; i++) {
  //   if (i + 1 >= item.order) {
  //     result[i].order = i + 2
  //     await model.update(result[i])
  //   } else if (i + 1 < item.order) {
  //     result[i].order = i + 1
  //     await model.update(result[i])
  //   }
  // }

  //util.info('등록되었습니다')
  data.visible = false
  
  await getItems();
  util.loading(false);
  
  
  // data.departmentItem = tree
  // data.userTotal = 0
  // data.users = []
  // getUsers(data.departmentItem.id, data.departmentItem.status)
  // util.loading(false)
  // data.master = util.clone(user)
}

// async function clickRemove() {
//   util.loading(true)
//   let res = await User.find({ department: data.item.id })
//   util.loading(false)
//   if (res.total > 0) {
//     util.alert('팀원을 이동시킨후 삭제해 주세요.')
//   } else {
//     util.loading(true)
//     await model.remove(data.item)
//     await getItems()
//     data.visible = false
//     util.loading(false)
//   }
// }

/**
 * 부서/조직 삭제
 */
async function clickRemove() {
  util.confirm("조직을 삭제하시겠습니까?", async function() {
    util.loading(true)
    // await model.remove(data.item)
    await model.remove({deptSeq: data.item.deptSeq});
    await getItems();
    util.alert("삭제했습니다.");
    data.visible = false
    util.loading(false)
  });
}

function clickSubmitMaster() {
  if (data.dummyMaster == null) {
    return
  }
  console.log(data.dummyMaster);
  data.master = data.dummyMaster
  data.visibleMaster = false
  data.dummyMaster = util.clone(user)
  getDepartmentUsers(data.departmentItem)
}

function clickCopyUrl() {
  var textarea = document.createElement('textarea')

  document.body.appendChild(textarea)
  textarea.value = data.sns.url
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)

  util.alert('URL이 복사되었습니다.')
}

async function clickSNS() {
  let result = /^(01[016789]{1})-[0-9]{3,4}-[0-9]{4}$/
  let phoneNum = data.sns.to.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  if (!result.test(phoneNum)) {
    util.alert('휴대폰 번호를 정확하게 입력하세요.')
    return
  }
  util.loading(true)
  await Sns.sms(data.sns)
  data.visibleView = false
  data.sns = util.clone(sns)
  util.loading(false)
}

function getLevel(id) {
  if (id > 5) {
    return ''
  }

  return User.levels[id]
}

function getDepartment(id) {
  let items = data.departments.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}
</script>
