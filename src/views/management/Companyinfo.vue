<template>
  <!-- <el-tab-pane label="기본 정보" name="basic"> -->
  <h2 class="tab-title">기본 정보</h2>

  <y-table style="width: 100%">
    <y-tr>
      <y-th style="width: 120px">업체구분</y-th>
      <y-td>
        <span v-if="data.item.compType == '01'">점검회사</span>
        <span v-if="data.item.compType == '02'">고객사</span>
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>업체명</y-th>
      <y-td>
        <el-input v-model="data.item.compName" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>사업자번호</y-th>
      <y-td>
        <el-input v-model="data.item.bizNo"  @input="autoBizNoHyphen($event)" placeholder="0000000000" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>대표자</y-th>
      <y-td>
        <el-input v-model="data.item.ceoName" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>주소</y-th>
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
  </y-table>

  <!-- <div style="margin-top: 10px; display: flex; justify-content: space-between">
    <el-button size="small" type="primary" @click="clickSubmit">저장</el-button>    
  </div> -->

  <!-- <!-- </el-tab-pane>
    <el-tab-pane label="계좌/지로 정보" name="giro"> -->

  <h2 class="tab-title">계좌/지로 정보</h2>
  <div :style="{ height: data.height, overflow: 'auto' }">
    <y-table style="width: 100%">
      <y-tr>
        <y-th style="width: 120px">은행명</y-th>
        <y-td>
          <el-input v-model="data.item.bankName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>계좌번호</y-th>
        <y-td>
          <el-input v-model="data.item.bankAccntNo" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>지로번호</y-th>
        <y-td>
          <el-input v-model="data.item.giroNo" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>금융결제원승인번호</y-th>
        <y-td>
          <el-input v-model="data.item.giroSettleNo" maxlength="10" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
      <y-th>e지로 아이디</y-th>
      <y-td>
        <el-input v-model="data.item.egirologinid" />
      </y-td>
    </y-tr>
    <y-tr>
      <y-th>e지로 비밀번호</y-th>
      <y-td>
        <el-input v-model="data.item.egiropasswd" />
      </y-td>
    </y-tr> -->
    </y-table>

    <h2 class="tab-title">회계프로그램 정보</h2>
    <y-table style="width: 100%">
      <y-tr>
        <y-th style="width: 120px">회계프로그램 종류</y-th>
        <y-td>
          <el-select v-model="data.item.erpType" placeholder="프로그램종류" style="width:200px;">
            <el-option
              v-for="item in data.erps"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 120px">매출계정코드</y-th>
        <y-td>
          <el-input v-model="data.item.billAccntCd" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 120px">상주대행 매출계정코드</y-th>
        <y-td>
          <el-input v-model="data.item.billAccntCd2" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>적요명</y-th>
        <y-td>
          <el-input v-model="data.item.billRemark" maxlength="1000" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>적요코드</y-th>
        <y-td>
          <el-input v-model="data.item.remarkCd" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>부서코드</y-th>
        <y-td>
          <el-input v-model="data.item.deptCd" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>프로젝트코드</y-th>
        <y-td>
          <el-input v-model="data.item.prjCd" />
        </y-td>
      </y-tr>
    </y-table>

    <div
      style="margin-top: 10px; display: flex; justify-content: space-between"
    >
      <el-button size="small" type="primary" @click="clickSubmit"
        >저장</el-button
      >
    </div>
  </div>
  <!-- </el-tab-pane>
    <el-tab-pane label="일괄 데이터 등록" name="external"> -->

  <h2 class="tab-title">일괄 데이터 등록</h2>
  <div :style="{ height: data.height, overflow: 'auto' }">
    <div
      style="margin-top: 10px; display: flex; justify-content: space-between"
    >
      <div style="display: flex; gap: 5px">
        <el-button size="small" type="primary" @click="clickMultiView"
          >지킴e 일괄 데이터 등록</el-button
        >

        <el-button size="small" type="success" @click="clickData('/api/v1/company/contract/external')">외부 데이터 연동</el-button>
        <el-upload
          :action="external.upload"
          :headers="headers"
          :show-file-list="false"
          :on-success="handleFileSuccessUser"
          :auto-upload="true"
          :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
        >
          <!--<el-button size="small" type="success">외부 데이터 회원 연동</el-button>-->
        </el-upload>
      </div>
    </div>
  </div>
  <!-- </el-tab-pane> -->

  <el-dialog v-model="data.visible" width="800px">
    <y-table>
      <y-tr v-if="data.session.level == User.level.rootadmin">
        <y-th>업체</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.company"
            placeholder="업체"
            style="width: 150px"
            @change="changeCompany"
          >
            <el-option
              v-for="item in data.companys"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>팀</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.department"
            placeholder="팀"
            style="width: 150px"
          >
            <el-option
              v-for="item in data.departments"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          <el-input v-model="data.item.loginid" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호</y-th>
        <y-td>
          <el-input v-model="data.item.passwd" show-password />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.passwd2" show-password />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          <el-input v-model="data.item.name" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.email" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          <el-input v-model="data.item.tel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          <el-input v-model="data.item.address" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.addressetc" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>입사일</y-th>
        <y-td>
          <el-date-picker
            style="margin: 0px 0px; height: 24px; width: 150px"
            v-model="data.item.joindate"
          />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>경력</y-th>
        <y-td>
          <el-input v-model="data.item.careeryear" style="width: 50px" /> 년
          <el-input v-model="data.item.careermonth" style="width: 50px" /> 월
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>권한</y-th>
        <y-td>
          <el-select
            v-model.number="data.item.level"
            placeholder="권한"
            style="width: 150px"
          >
            <el-option
              v-for="item in data.levels"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model.number="data.item.status">
            <el-radio-button size="small" value="1">사용</el-radio-button>
            <el-radio-button size="small" value="2">사용중지</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>점수</y-th>
        <y-td>
          <el-input v-model="data.item.score" />
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickSubmit"
        >등록</el-button
      >
    </template>
  </el-dialog>

  <el-dialog v-model="external.visible" width="800px">
    <y-table>
      <!-- <y-tr>
        <y-th>구분</y-th>
        <y-td>
          <el-radio-group v-model.number="external.type">
            <el-radio-button size="small" value="1">계약업체</el-radio-button>
            <el-radio-button size="small" value="2">해지업체</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>파일</y-th>
        <y-td>
          <el-upload
            class="file-uploader"
            :action="external.upload"
            :headers="headers"
            :show-file-list="true"
            :on-success="handleFileSuccess"
            :auto-upload="false"
            :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
            v-model:file-list="external.files"
          >
            <el-icon v-if="external.filename" class="file-uploader-icon"
              ><Document
            /></el-icon>
            <el-icon v-else class="file-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <el-button size="small" @click="clickDataCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickDataSubmit"
        >등록</el-button
      >
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleMulti" width="520px">
    <y-table>
      <!-- <y-tr>
        <y-th style="width: 140px">고객현황 + 소속회원</y-th>
        <y-td>
          <div
            style="
              margin-top: 10px;
              flex: 1;
              justify-content: center;
              gap: 5;
              text-align: center;
            "
          >
            <el-upload
              class="upload"
              :action="external.upload"
              :headers="headers"
              :show-file-list="false"
              :on-success="handleFileSuccessTotal0"
              :auto-upload="true"
              :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
              v-model:file-list="external.files"
              :limit="1"
            >
              <template #trigger>
                <el-button type="success" style="margin-right: 10px"
                  >엑셀 등록</el-button
                >
              </template>
              <el-button type="primary" @click="clickDownloadExcel(0)"
                >데이터 다운로드</el-button
              >

              <el-button type="warning" @click="clickDownloadExcel(3)"
                >빈양식 다운로드</el-button
              >
            </el-upload>
          </div>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th style="width: 140px">고객현황</y-th>
        <y-td>
          <div
            style="
              margin-top: 10px;
              flex: 1;
              justify-content: center;
              gap: 5;
              text-align: center;
            "
          >
            <el-upload
              class="upload"
              :action="external.upload"
              :headers="headers"
              :show-file-list="false"
              :on-success="handleFileSuccessTotal1"
              :auto-upload="true"
              :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
              v-model:file-list="external.files"
              :limit="1"
            >
              <template #trigger>
                <el-button type="success" style="margin-right: 10px"
                  >엑셀 등록</el-button
                >
              </template>
              <el-button type="primary" @click="clickDownloadExcel(1)"
                >데이터 다운로드</el-button
              >

              <el-button type="warning" @click="clickDownloadExcel(4)"
                >빈양식 다운로드</el-button
              >
            </el-upload>
          </div>
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th style="width: 140px">소속회원</y-th>
        <y-td>
          <div style="margin-top:10px;flex: 1; justify-content:center; gap: 5; ">

              <el-button type="success"@click="clickData('/api/v1/member/excel/upload')">엑셀 등록</el-button>
              <el-button
                type="primary"
                @click="clickDownloadExcel({ type: 'member' })"
                >데이터 다운로드</el-button
              >

              <el-button
                type="warning"
                @click="
                  clickDownloadExcel({ type: 'member', downType: 'empty' })
                "
                >빈양식 다운로드</el-button
              >
          
            <!-- <el-upload
              class="upload"
              :action="external.upload"
              :headers="headers"
              :show-file-list="false"
              :on-success="handleFileSuccessTotal2"
              :auto-upload="false"
              :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
              v-model:file-list="external.files"
              :limit="1"
            >
              <template>
                <el-button type="success" style="margin-right: 10px"  @click="clickData('/api/v1/member/excel/upload')"
                  >엑셀 등록</el-button
                >
              </template>
              <el-button
                type="primary"
                @click="clickDownloadExcel({ type: 'member' })"
                >데이터 다운로드</el-button
              >

              <el-button
                type="warning"
                @click="
                  clickDownloadExcel({ type: 'member', downType: 'empty' })
                "
                >빈양식 다운로드</el-button
              >
            </el-upload> -->
          </div>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleMulti = false"
        >닫기</el-button
      >
      <!--<el-button size="small" type="primary" @click="clickMultiSubmit">등록</el-button>-->
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from "vue";
import router from "~/router";
import { util, size } from "~/global";
import { Company } from "~/models";
import Extra from "~/models/extra";
import { useStore } from "vuex";
import { useRoute } from "vue-router";
import { ElTable } from "element-plus";
import type { UploadProps } from "element-plus";
import moment from "moment";

const { width, height } = size();

const store = useStore();
const route = useRoute();

const headers = {
  Authorization: "Bearer " + store.state.token,
};

const model = Company;

const item = {
  compSeq: 0,
  compName: "",
  bizNo: "",
  ceoName: "",
  compAddr: "",
  compAddrDtl: "",
  compType: "01",
  regDtm: "",
};

//소속회원 일괄등록
const external = reactive({
  type: 1,
  filename: "",
  originalfilename: "",
  // upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  upload: `${import.meta.env.VITE_REPORT_URL}/api/v1/member/excel/upload`,
  files: undefined,
  url: '',
});

const data = reactive({
  session: {
    level: 0,
    compSeq: 0,
  },
  id: 0,
  mode: "normal",
  items: [],
  total: 0,
  page: 1,
  pagesize: 0,
  item: util.clone(item),
  visible: false,
  visibleMulti: false,
  search: {
    text: "",
    type: 0,
  },
  types: [
    { id: 0, name: " " },
    { id: 1, name: "점검회사" },
    { id: 2, name: "건물" },
  ],
  erps: [
    {id: '', name: ' '},
    {id: '01', name: '이카운트'},
    {id: '02', name: '더존'},
    {id: '03', name: '홈택스'},
  ],
  menu: "basic",
});

async function clickSearch() {
  await getItems(true);
}

async function initData() {}

async function getItems() {
  // console.log(data.session)
  let res = await model.get(data.session.compSeq);
  const result = res.result;
  if (util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;
  } else if (result.code != 1) {
    util.alert(result.msg);
    return;
  }
  data.item = res.company;
}

function clickInsert() {
  data.item = util.clone(item);
  data.visible = true;
}

function clickUpdate(item, index) {
  if (index.no == 0) {
    return;
  }

  data.item = util.clone(item);
  data.visible = true;
}

onMounted(async () => {
  data.session = store.getters["getUser"];

  util.loading(true);

  await initData();
  await getItems();

  data.visible = false;
  util.loading(false);
});

function clickCancel() {
  data.visible = false;
}

const listRef = ref<InstanceType<typeof ElTable>>();
const listSelection = ref([]);
const toggleListSelection = (rows) => {
  if (rows) {
    rows.forEach((row) => {
      listRef.value!.toggleRowSelection(row, undefined);
    });
  } else {
    listRef.value!.clearSelection();
  }
};
const changeList = (val) => {
  listSelection.value = val;
};

function clickDeleteMulti() {
  util.confirm("삭제하시겠습니까", async function () {
    util.loading(true);

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i];

      let item = {
        id: value.id,
      };

      await model.remove(item);
    }

    //util.info('삭제되었습니다')
    await getItems();

    util.loading(false);
  });
}

async function clickSubmit() {
  let item = util.clone(data.item);
  item.bizNo = item.bizNo.replace(/[^0-9]/g, '');
  console.log(item.bizNo)
  if (
    /^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) ==
    false
  ) {
    alert("사업자번호 형식이 맞지 않습니다");
    return;
  }

  util.loading(true);

  // item.type = util.getInt(item.type)

  await model.update(item);

  util.alert("저장되었습니다");

  await getItems();

  util.loading(false);
}

/**
 * 사업자번호 하이픈 자동삽입
 * @param val 
 */
const autoBizNoHyphen = (val) => {
  data.item.bizNo = util.autoBizNoHyphen(val)
}

/**
 * 외부 데이터 연동 클릭시 파일 업로드 창 보이기
 */
function clickData(url: string) {
  console.log("@@ clickData => url:" + url);
  external.url = url
  external.filename = "";
  external.originalfilename = "";
  external.visible = true;
}

const handleFileSuccess: UploadProps["onSuccess"] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response);
  console.log(response.filename);
  console.log(response.originalfilename);
  external.filename = response.filename;
  external.originalfilename = response.originalfilename;
};

const beforeFileUpload: UploadProps["beforeUpload"] = (rawFile) => {
  return true;
  /*
     if (rawFile.type !== "image/jpeg") {
     return false;
     } else if (rawFile.size / 1024 / 1024 > 2) {
     return false;
     }
     return true;
   */
};

function clickDataCancel() {
  external.visible = false;
}

/**
 * 외부 데이터 연동 파일 업로드 처리
 */
async function clickDataSubmit() {
  console.log(external)
  if(util.isEmpty(external.files)) {
    util.alert("파일을 선택해주세요.");
    return;
  }
  util.loading(true);

  //let filenames = external.files.map(item => item.response.filename)
  // await Extra.external(external.type, filenames)
  
  const res = await Extra.externalUpload(external);
  const result = res.result;
  util.loading(false);
  if (util.isEmpty(res)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;
  } else if (result.code != 1) {
    util.alert(result.msg);
    return;
  } else {
    let msg = "저장되었습니다."
    if(res.successCnt) {
      msg = `저장되었습니다. 성공 건수: ${res.successCnt}, 실패 건수: ${res.failCnt}`
    } else if(res.insCnt) {
      msg = `저장되었습니다. 신규 건수: ${res.insCnt}, 갱신 건수: ${res.updCnt}`
    }
    util.alert(
      msg
    );
  }

  external.visible = false;

  external.files = [];

  
}

//const uploadFile()

/**
 * 외부 데이터 연동 결과 처리
 * @param response successCnt: 성공 건수, failCnt: 실패 건수
 * @param uploadFile
 */
const handleFileSuccessUser: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)
  console.log(response);
  util.loading(true);
  await Extra.externaluser(response.filename);
  util.alert("저장되었습니다");

  util.loading(false);
};

const handleFileSuccessTotal0: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(0, response);
};

const handleFileSuccessTotal1: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(1, response);
};

const handleFileSuccessTotal2: UploadProps["onSuccess"] = async (
  response,
  uploadFile
) => {
  uploadProcess(2, response);
};

async function uploadProcess(category, response) {
  external.filename = response.filename;
  external.originalfilename = response.originalfilename;

  if (response.filename == "") {
    external.filename = "";
    external.originalfilename = "";
    external.files = [];
    return;
  }

  util.loading(true);
  await Extra.externalall(category, external.filename);
  //util.alert('저장되었습니다')

  util.loading(false);
  data.visibleMulti = false;

  setTimeout(function () {
    util.alert("저장되었습니다");
  }, 100);

  external.filename = "";
  external.originalfilename = "";
  external.files = [];
}

async function clickDownloadExcel(param: any) {
  // let url = `/api/download/all/${type}`;
  // let types = [
  //   "일괄데이터",
  //   "고객현황",
  //   "소속회원",
  //   "일괄데이터",
  //   "고객현황",
  //   "소속회원",
  // ];
  // let filename = `${types[type]}-${moment().format("YYYY-MM-DD")}.xlsx`;

  let url = "/api/v1/download/";
  let header;
  switch (param.type) {
    case "member":
      url +=
        "member/excel?" +
        (util.isEmpty(param.downType) ? "" : "downType=" + param.downType);
      header = "소속회원";
      break;
  }
  // if(!util.isEmpty(param.downType)) {
  //   url += "?downType=" + param.downType
  // }

  console.log(url);

  const filename = `${header}-${moment().format("YYYY-MM-DD")}.xlsx`;

  util.download(store, url, filename);
}

async function clickMultiSubmit() {
  util.loading(true);
  await Extra.externalall(external.filename);
  util.alert("저장되었습니다");

  util.loading(false);
}

function clickMultiView() {
  external.filename = "";
  external.originalfilename = "";
  external.files = [];

  data.visibleMulti = true;
}

function clickTab(pos) {
  console.log(pos.props.name);
}
</script>
