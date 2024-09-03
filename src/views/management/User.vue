<template>
  <Title title="소속회원 관리" />

  <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px">
    <!-- <el-select v-model.number="data.search.department" size="small" placeholder="" style="width: 150px">
      <el-option v-for="item in data.departments2" :key="item.id" :label="item.name" :value="item.id" />
    </el-select> -->

    <el-select v-model="data.search.memStat" size="small" placeholder="회원상태" style="width: 90px">
      <el-option v-for="item in data.statuss" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
    <el-select size="small" v-model="data.search.memType" placeholder="권한" style="width: 150px">
      <el-option v-for="item in data.levels" :key="item.id" :label="item.name" :value="item.id" />
    </el-select>
    <el-input v-model="data.search.deptName" placeholder="팀이름" style="width: 300px" @keyup.enter="clickSearch" />
    <el-input v-model="data.search.memName" placeholder="이름" style="width: 300px" @keyup.enter="clickSearch" />

    <el-button size="small" class="filter-item" type="primary" @click="clickSearch">검색</el-button>

    <div style="flex: 1; text-align: right; gap: 5">
      <el-button size="small" type="warning" @click="clickExcel" style="margin-right: -5px">엑셀</el-button>
      <el-button size="small" type="danger" @click="clickDeleteMulti" style="margin-right: -5px">삭제</el-button>
      <!-- <el-button size="small" type="success" @click="clickInsertSelect">등록</el-button> -->
      <el-button size="small" type="success" @click="clickInsert">등록</el-button>
      <!-- <el-button size="small" type="success" @click="clickApprovalManage">승인관리</el-button> -->
    </div>
  </div>

  <div style="margin-top: 10px; margin-bottom: 20px; display: flex; gap: 20px">
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">전체 회원수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.memCnt }}</p>
    </div>
    <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">재직 회원수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ data.status.useCnt }}</p>
    </div>
    <!-- <div style="float: left; width: 280px; padding: 10px; border: 1px solid">
      <p style="float: center; font-weight: 700; font-size: 16px">점수</p>
      <p style="float: center; font-weight: 700; font-size: 25px">{{ getTotalscore(data.status.totalscore) }} / {{ getTotalscore(data.status.score) }}</p>
    </div> -->
  </div>

  <!-- <el-table :data="data.items" border :height="height(340)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems"> -->
  <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @selection-change="changeList" v-infinite="getItems">
    <el-table-column type="selection" width="40" align="center" />
    <el-table-column prop="memSeq" label="회원번호" align="left" width="70" />
    <el-table-column prop="deptName" label="팀" align="left" width="100">
    </el-table-column>
    <el-table-column label="로그인아이디" align="left" >
      <template #default="scope"> {{ scope.row.memId == '' ? '미설정' : scope.row.memId }} </template>
    </el-table-column>
    <el-table-column prop="memName" label="이름" align="left" width="80" />
    <el-table-column prop="memEmail" label="이메일" align="left" />
    <el-table-column prop="memTel" label="연락처" align="left" width="100" />
    <!-- <el-table-column label="주소" align="left">
      <template #default="scope"> {{ scope.row.address }} {{ scope.row.addressetc }} </template>
    </el-table-column> -->
    <el-table-column prop="memTypeName" label="권한" align="center" width="70"></el-table-column>
    <el-table-column prop="memStatName" label="상태" align="center" width="70"></el-table-column>
    <el-table-column label="관리점수" align="center" width="70">
      <template #default="scope"> <span v-if="scope.row.certCnt > 0">{{ scope.row.curScore }} / {{ scope.row.score }}</span> </template>
    </el-table-column>
    <!-- <el-table-column label="자격증" align="center" width="70">
      <template #default="scope">
        <el-button size="small" type="primary" @click="clickViewLicense(scope.row)" style="margin-right: -5px">보기</el-button>
      </template>
    </el-table-column> -->
    <el-table-column label="등록일" align="center" width="140">
      <template #default="scope">
        {{ util.timestampToDate(scope.row.joinDtm) }}
      </template>
    </el-table-column>
    <!-- <el-table-column label="고객배치현황" align="center" width="80">
      <template #default="scope">
        <el-button size="small" type="primary" @click="clickView(scope.row)" style="margin-right: -5px">보기</el-button>
      </template>
    </el-table-column> -->
  </el-table>

  <el-dialog v-model="data.visible" width="800px">
    <Title title="회원 기본 정보" />
    <y-table>
      <y-tr>
        <y-th>팀</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.deptSeq" placeholder="팀" style="width: 150px">
            <el-option v-for="item in data.deptList" :key="item.deptSeq" :label="item.deptName" :value="item.deptSeq" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          <!-- <el-input v-model="data.item.memId" /> -->
           {{ data.item.memId == '' ? '미설정' : data.item.memId }}
        </y-td>
      </y-tr>
      <!-- <y-tr v-if="data.item.memSeq == 0">
        <y-th>비밀번호</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd" show-password />
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.memSeq == 0">
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd2" show-password />
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          <el-input v-model="data.item.memName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.memEmail" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          <el-input v-model="data.item.memTel" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편번호</y-th>
        <y-td>
          <el-input v-model="data.item.zipcode" style="width:150px" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          <el-input v-model="data.item.memAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.memAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>입사일</y-th>
        <y-td>
          <!-- <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.empDate" @change="changeJoindate" format="YYYY.MM.DD" value-format="YYYYMMDD" /> -->
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.empDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>경력</y-th>
        <y-td>
          {{ calculateDateDifference(data.item.joindate, data.item.careeryear, data.item.careermonth) }}
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>권한</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.memType" placeholder="권한" style="width: 150px">
            <el-option v-for="item in data.levels" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상태</y-th>
        <y-td>
          <el-radio-group v-model="data.item.memStat">
            <el-radio-button size="small" value="02">사용</el-radio-button>
            <el-radio-button size="small" value="03">사용중지</el-radio-button>
          </el-radio-group>
        </y-td>
      </y-tr>
      <y-tr v-if="data.item.certCnt > 0">
        <y-th>관리배정점수</y-th>
        <y-td>
          <el-input v-model.number="data.item.score" style="width: 120px" />
        </y-td>
      </y-tr>
    </y-table>
    
    <el-button size="small" style="float: right;" type="primary" @click="clickSubmit('member')"><span v-if="data.item.memSeq > 0">수정</span><span v-else>등록</span></el-button>
    <div v-if="data.item.memSeq > 0">
    <Title title="기술자격 정보" />
    <y-table>
      <y-tr>
        <y-th>기술자격등급</y-th>
        <y-td>
          <el-select size="small" v-model="data.item.certGrade" placeholder="등급" style="width: 150px">
            <el-option v-for="item in data.grades" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
      </y-tr>
    </y-table>
    <y-table>
      <y-tr>
        <y-th>자격명</y-th>
        <y-th>등록번호</y-th>
        <y-th>취득일</y-th>
      </y-tr>
      <y-tr v-for="(item, i) in data.item.memCertList">
        <y-td><el-input type="hidden"  v-model="item.certSeq"></el-input>
          {{ item.certName }}
        </y-td>
        <y-td>
          {{ item.certNo }}
        </y-td>
        <y-td>
          {{ item.certDate }}
        </y-td>
        <y-td>
          <el-button size="small" type="primary" @click="delMemCert(item.certSeq)">삭제</el-button>
        </y-td>
      </y-tr>
      <!-- <y-tr v-if="!data.item.memCertList || data.item.memCertList.length < 2"> -->
        <y-td>
          <!-- <el-select size="small" v-model="data.memCert.certName" placeholder="자격명" style="width: 150px">
            <el-option v-for="item in data.certTypes" :key="item.id" :label="item.name" :value="item.id" />
          </el-select> -->
          <el-input v-model="data.memCert.certName" placeholder="자격명"></el-input>
        </y-td>
        <y-td><el-input v-model="data.memCert.certNo"></el-input></y-td>
        <y-td>
          <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.memCert.certDate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
        </y-td>
        <y-td>
          <el-button size="small" type="primary" @click="addMemCert">추가</el-button>
        </y-td>
      <!-- </y-tr> -->
    </y-table>

    <!-- <Title title="비밀번호 변경" />
    <y-table>
      <y-tr>
        <y-th>비밀번호</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd" show-password />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>비밀번호 확인</y-th>
        <y-td>
          <el-input v-model="data.item.memPwd2" show-password />
        </y-td>
      </y-tr>
    </y-table>
    <el-button size="small" style="float: right;" type="primary" @click="clickSubmit('pwd')"><span v-if="data.item.memSeq > 0">수정</span><span v-else>등록</span></el-button> -->
  </div>
    

    <template #footer>
      <el-button size="small" style="margin-top: 20px;" @click="clickCancel">닫기</el-button>
      
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleViewLicense" width="800px">
    <Title title="자격정보" />
    <y-table v-for="item in data.license.items" :key="item.id" style="margin-bottom: 10px">
      <y-tr>
        <y-th rowspan="2" colspan="1">기술자격증명</y-th>
        <y-td> (자격명) </y-td>
        <y-td>
          {{ item.extra.licensecategory.name }}
        </y-td>
        <y-td> (등록번호) </y-td>
        <y-td>
          {{ item.number }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-td> (기술자격등급) </y-td>
        <y-td>
          {{ item.extra.licenselevel.name }}
        </y-td>
        <y-td> (취득일) </y-td>
        <y-td>
          {{ item.takingdate }}
        </y-td>
      </y-tr>
    </y-table>
    <!-- <y-table style="margin-top: 10px">
      <y-tr>
        <y-th>법정교육일자</y-th>
        <y-td>
          {{ data.item.educationdate }}
        </y-td>
        <y-th>법정교육기관</y-th>
        <y-td>
          {{ data.item.educationinstitution }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>특별교육일자</y-th>
        <y-td>
          {{ data.item.specialeducationdate }}
        </y-td>
        <y-th>특별교육기관</y-th>
        <y-td>
          {{ data.item.specialeducationinstitution }}
        </y-td>
      </y-tr>
    </y-table> -->
    <!-- <el-table :data="data.license.items" border :height="'500px'">
      <el-table-column prop="extra.building.name" label="건물명" align="left" width="100" />
      <el-table-column label="고객명" align="left" width="100">
        <template #default="scope">
          {{ getCompany(scope.row.extra.building.company) }}
        </template>
      </el-table-column>
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.extra.building.address }} {{ scope.row.extra.building.addressetc }} </template>
      </el-table-column>
      <el-table-column prop="extra.building.score" label="점수" align="right" width="70" />
    </el-table> -->
  </el-dialog>

  <el-dialog v-model="data.visibleView" width="800px">
    <el-table :data="data.customers" border :height="'500px'">
      <el-table-column prop="extra.building.name" label="건물명" align="left" width="100" />
      <el-table-column label="고객명" align="left" width="100">
        <template #default="scope">
          {{ getCompany(scope.row.extra.building.company) }}
        </template>
      </el-table-column>
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.extra.building.address }} {{ scope.row.extra.building.addressetc }} </template>
      </el-table-column>
      <el-table-column label="점수" align="right" width="70">
        <template #default="scope">
          {{ getTotalscore(scope.row.extra.building.score) }}
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>

  <el-dialog v-model="data.approval.visible" width="800px">
    <el-radio-group v-model.number="data.approval.status" style="display: flex; margin-bottom: 10px">
      <el-radio-button size="small" value="1" @click="getApproval(1)" label="거래처 신청" />
      <el-radio-button size="small" value="2" @click="getApproval(2)" label="거절" />
    </el-radio-group>
    <el-table v-if="data.approval.status == 1" :data="data.approval.items" border :height="'500px'" @row-click="clickApproval">
      <el-table-column prop="joindate" label="신청일시" align="left" width="100" />
      <el-table-column prop="loginid" label="ID" align="left" width="100" />
      <el-table-column prop="name" label="이름" align="left" />
      <el-table-column prop="tel" label="휴대폰번호" align="left" />
      <el-table-column prop="email" label="이메일" align="right" />
      <el-table-column label="승인" align="center" width="160">
        <template #default="scope">
          <el-button size="small" type="primary" @click="clickApprovalOk(scope.row)" style="margin-right: -5px">승인</el-button>
          <el-button size="small" type="danger" @click="clickApprovalCancle(scope.row)" style="margin-right: -5px">거절</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-table v-if="data.approval.status == 2" :data="data.approval.items" border :height="'500px'" @row-click="clickApproval">
      <el-table-column prop="joindate" label="신청일시" align="left" width="100" />
      <el-table-column prop="loginid" label="ID" align="left" width="100" />
      <el-table-column prop="name" label="이름" align="left" />
      <el-table-column prop="tel" label="휴대폰번호" align="left" />
      <el-table-column prop="email" label="이메일" align="right" />
      <el-table-column label="처리내역" align="center" width="160">
        <template #default="scope">
          <span v-if="scope.row.approval == 3">승인</span>
          <span v-if="scope.row.approval == 2">거절</span>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>

  <el-dialog v-model="data.approval.visibleView" width="800px">
    <Title title="기본정보" />
    <y-table>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          {{ data.item.loginid }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          {{ data.item.name }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          {{ data.item.email }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.tel }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          {{ data.item.address }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          {{ data.item.addressetc }}
        </y-td>
      </y-tr>
    </y-table>
    <Title title="자격정보" />
    <y-table v-for="item in data.license.items" :key="item.id" style="margin-bottom: 10px">
      <y-tr>
        <y-th rowspan="2" colspan="1">기술자격증명</y-th>
        <y-td> (자격명) </y-td>
        <y-td>
          {{ item.extra.licensecategory.name }}
        </y-td>
        <y-td> (등록번호) </y-td>
        <y-td>
          {{ item.number }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-td> (기술자격등급) </y-td>
        <y-td>
          {{ item.extra.licenselevel.name }}
        </y-td>
        <y-td> (취득일) </y-td>
        <y-td>
          {{ item.takingdate }}
        </y-td>
      </y-tr>
    </y-table>
    <y-table style="margin-top: 10px">
      <y-tr>
        <y-th>법정교육일자</y-th>
        <y-td>
          {{ data.item.educationdate }}
        </y-td>
        <y-th>법정교육기관</y-th>
        <y-td>
          {{ data.item.educationinstitution }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>특별교육일자</y-th>
        <y-td>
          {{ data.item.specialeducationdate }}
        </y-td>
        <y-th>특별교육기관</y-th>
        <y-td>
          {{ data.item.specialeducationinstitution }}
        </y-td>
      </y-tr>
    </y-table>

    <template #footer>
      <!-- <el-button size="small" @click="clickCancel">취소</el-button> -->
      <!-- <el-button size="small" type="primary" @click="clickSubmit">등록</el-button> -->
    </template>
  </el-dialog>

  <el-dialog v-model="data.approval.visibleOk" width="800px">
    <Title title="기본정보" />
    <y-table>
      <y-tr>
        <y-th>로그인아이디</y-th>
        <y-td>
          {{ data.item.loginid }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이름</y-th>
        <y-td>
          {{ data.item.name }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          {{ data.item.email }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.tel }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소</y-th>
        <y-td>
          {{ data.item.address }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          {{ data.item.addressetc }}
        </y-td>
      </y-tr>
    </y-table>
    <Title title="자격정보" />
    <y-table v-for="item in data.license.items" :key="item.id" style="margin-bottom: 10px">
      <y-tr>
        <y-th rowspan="2" colspan="1">기술자격증명</y-th>
        <y-td> (자격명) </y-td>
        <y-td>
          {{ item.extra.licensecategory.name }}
        </y-td>
        <y-td> (등록번호) </y-td>
        <y-td>
          {{ item.number }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-td> (기술자격등급) </y-td>
        <y-td>
          {{ item.extra.licenselevel.name }}
        </y-td>
        <y-td> (취득일) </y-td>
        <y-td>
          {{ item.takingdate }}
        </y-td>
      </y-tr>
    </y-table>
    <y-table style="margin-top: 10px">
      <y-tr>
        <y-th>법정교육일자</y-th>
        <y-td>
          {{ data.item.educationdate }}
        </y-td>
        <y-th>법정교육기관</y-th>
        <y-td>
          {{ data.item.educationinstitution }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>특별교육일자</y-th>
        <y-td>
          {{ data.item.specialeducationdate }}
        </y-td>
        <y-th>특별교육기관</y-th>
        <y-td>
          {{ data.item.specialeducationinstitution }}
        </y-td>
      </y-tr>
    </y-table>

    <Title title="처리정보" />
    <y-table>
      <y-tr>
        <y-th>팀</y-th>
        <y-td>
          <el-select v-model.number="data.item.department" placeholder="팀" style="width: 150px">
            <el-option v-for="item in data.departments" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>경력</y-th>
        <y-td> <el-input v-model="data.item.careeryear" style="width: 50px" /> 년 <el-input v-model="data.item.careermonth" style="width: 50px" /> 월 </y-td>
      </y-tr>
      <y-tr>
        <y-th>권한</y-th>
        <y-td>
          <el-select v-model.number="data.item.level" placeholder="권한" style="width: 150px">
            <el-option v-for="item in data.levels" :key="item.id" :label="item.name" :value="item.id" />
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
      <!-- <el-button size="small" @click="clickCancel">취소</el-button> -->
      <el-button size="small" type="primary" @click="clickApprovalRealOk">승인</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleSelect" width="400px">
    <div style="margin-top: 20px" />
    <el-button size="large" type="success" @click="clickInsert">단건 등록</el-button>
    <el-button size="large" type="success" @click="clickMulti">일괄 등록</el-button>

    <template #footer>
      <el-button size="small" @click="data.visibleSelect = false">취소</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleMulti" width="800px">
    <y-table>
      <y-tr>
        <y-th>*파일등록</y-th>
        <y-td>
          <el-row>
            <el-col :span="12">
              <el-text tag="b"> 설정대상 <br /><br /></el-text>
              <el-text style="font-size: 12px">
                A열 = 팀<br />
                B열 = 로그인아이디<br />
                C열 = 이름<br />
                D열 = 이메일<br />
                E열 = 연락처<br />
                F열 = 주소<br />
                G열 = 권한<br />
                H열 = 상태<br />
                I열 = 점수<br />
                J열 = 등록일<br />
              </el-text>
            </el-col>
            <el-col :span="12">
              <div style="flex: 1; text-align: right; gap: 5">
                <el-upload
                  class="upload"
                  :action="external.upload"
                  :headers="headers"
                  :show-file-list="true"
                  :on-success="handleFileSuccess"
                  :auto-upload="true"
                  :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
                  v-model:file-list="external.files"
                  :limit="1"
                >
                  <template #trigger>
                    <el-button type="success" style="margin-right: 10px"> 엑셀 등록 </el-button>
                  </template>
                  <el-button type="primary" @click="clickDownloadExcelExample"> 예제파일 다운로드 </el-button>
                </el-upload>
              </div>
            </el-col>
          </el-row>
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" @click="data.visibleMulti = false">취소</el-button>
      <el-button size="small" type="primary" @click="clickMultiSubmit">등록</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { User, Userlist, Company, Department, Customer, License } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import moment from 'moment'

const { width, height } = size()

const store = useStore()
const route = useRoute()

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = User

const item = {
  memSeq: 0,
  memId: null,
  memPwd: null,
  memName: null,
  memEmail: null,
  memTel: null,
  memAddr: null,
  memAddrDtl: null,
  memType: null,
  memStat: null,
  compSeq: null,
  compName: '',
  deptSeq: null,
  empDate: null,
  // joindate: '',
  // careeryear: 0,
  // careermonth: 0,
  // level: 1,
  // approval: 1,
  // rejectreason: '',
  // status: 1,
  // company: 0,
  // department: 0,
  regDtm: null,
  memCertList: [],
}

const memCert = {
    memSeq: null,
    certSeq: null,
    certName: null,
    certNo: null,
    certDate: null,
  }

const data = reactive({
  session: {
    level: 0,
    company: 0,
  },
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  // pagesize: 50,
  item: util.clone(item),
  visible: false,
  visibleView: false,
  visibleSelect: false,
  visibleMulti: false,
  visibleViewLicense: false,
  search: {
    memName: '',
    memStat: '02',
    memType: '',
    deptName: '',
    compName: '',
    page: {},
    // department: 0,
  },
  memCert: util.clone(memCert),
  company: {},
  companys: [],
  deptList: [],
  statuss: [
    { id: '', name: '전체' },
    { id: '02', name: '사용' },
    { id: '03', name: '사용 중지' },
  ],
  levels: [
    { id: '', name: '선택' },
    { id: '01', name: '일반' },
    { id: '02', name: '팀장' },
    { id: '03', name: '관리자' },
    { id: '04', name: '대표관리자' },
  ],
  grades: [
  { id: '', name: '선택' },
    {id: '01', name: '초급'},
    {id: '02', name: '중급'},
    {id: '03', name: '고급'},
    {id: '04', name: '특급'},
  ],
  certTypes: [
    {id: '전기산업기사', name: '전기산업기사'},
    {id: '전기기사', name: '전기기사'},
  ],
  customers: [],
  approval: {
    status: 1,
    page: 1,
    pagesize: 20,
    // item: util.clone(item),
    visible: false,
    visibleView: false,
    visibleOk: false,
    items: [],
    total: 0,
  },
  license: {
    items: [],
    total: 0,
  },
  status: {
    useCnt: 0,
    memCnt: 0,
    score: 0,
    totalscore: 0,
  },
})

async function clickSearch(num) {
  // console.log("clickSearch ->" + num)
  await getItems(true)
}

async function initData() {
  // let res = await Company.find({
  //   page: data.page,
  //   pagesize: data.pagesize,
  //   orderby: 'c_name',
  // })

  // data.companys = [{ id: 0, name: ' ' }, ...res.items]

  // res = await Company.get(data.session.company)
  // data.company = res.item

  // res = await Department.find({
  //   page: 0,
  //   pagesize: data.pagesize,
  //   company: data.session.company,
  //   orderby: 'de_order,de_name',
  // })
  let res = await Department.find({})
  let result = res.result
  if(util.checkResult(result)) {
    data.deptList = res.deptList
  }
  

  // data.departments = [{ id: 0, name: data.company.name }, ...res.items]
  // data.departments2 = [{ id: 0, name: '팀' }, ...res.items]

  // data.levels = [
  //   { id: '', name: ' ' },
  //   { id: '01', name: '일반' },
  //   { id: '02', name: '팀장' },
  //   { id: '03', name: '관리자' },
  // ]

  res = await Userlist.memSummary()
  result = res.result
  if(util.checkResult(result)) {
    console.log(res)
    data.status = res.summary
    console.log(data.status)
  }
  
}

async function getItems(reset) {
  if (reset == true) {
    data.page.pageNo = 1
    data.items = []
  }
  data.search.page = data.page
  let res = await Userlist.list(data.search)

  // if (res.items == null) {
  //   res.items = []
  // }
  const result = res.result
  if(util.checkResult(result)) {
    data.page = res.page
    // let items = []

    // for (let i = 0; i < res.items.length; i++) {
    //   let item = res.items[i]

    //   item.index = (data.page.pageNo - 1) * data.page.pagesize + i
    //   items.push(item)
    // }
    let items = res.memberList
    // console.log(items)

    data.total = data.page.totalCnt

    if(reset === true) {
      data.items = items;
    } else {
      data.items.push(...items)
    }
    

    data.page.pageNo++
  }
  
}

const delMemCert = async(certSeq:number) => {
  data.memCert.memSeq = data.item.memSeq;
  util.confirm("자격정보를 삭제하시겠습니까?", async function() {
    const param = {
      memSeq: data.item.memSeq,
      certSeq,
    }
    const res = await model.deleteMemCert(param);
    console.log(res);
    // const result = res.result;
    if(util.checkResponse(res)) {
      // if(util.isEmpty(data.item.memCertList)) {
      //   data.item.memCertList = [];
      // }
      // console.log("data.item.memCertList::")
      // console.log(data.item.memCertList)
      // data.item.memCertList.push(res.memCert);
      // data.memCert = util.clone(memCert);
      data.item.memCertList = res.memCertList;

      getItems(true);

      console.log("처리 후 data.item.memCertList::")
      console.log(data.item.memCertList)
    }
  });
}

/**
 * 자격증 추가
 */
const addMemCert = async () => {
  console.log(data.memCert);
  console.log("처리전 data.item.memCertList::")
  console.log(data.item.memCertList)
  data.memCert.memSeq = data.item.memSeq;
  if(util.isEmpty(data.memCert.certName)) {
    // util.alert("자격증을 선택하세요.");
    util.alert("자격증명을 입력하세요.");
    return;
  }
  if(util.isEmpty(data.memCert.certNo)) {
    util.alert("등록번호를 입력하세요.");
    return;
  }
  if(util.isEmpty(data.memCert.certDate)) {
    util.alert("취득일을 선택하세요.");
    return;
  }
  const res = await model.addMemCert(data.memCert);
  console.log(res);
  // const result = res.result;
  if(util.checkResponse(res)) {
    data.item.memCertList = res.memCertList;
    // if(util.isEmpty(data.item.memCertList)) {
    //   data.item.memCertList = [];
    // }
    // console.log("data.item.memCertList::")
    // console.log(data.item.memCertList)
    // data.item.memCertList.push(res.memCert);
    data.memCert = util.clone(memCert);

    getItems(true);

    console.log("처리 후 data.item.memCertList::")
    console.log(data.item.memCertList)
  }

}

async function getApproval(id) {
  let res = await User.find({
    page: data.approval.page,
    pagesize: data.approval.pagesize,
    company: data.search.company,
    approval: id,
    orderby: 'u_id',
  })

  if (res.items == null) {
    res.items = []
  }

  let items = []

  for (let i = 0; i < res.items.length; i++) {
    let item = res.items[i]

    item.index = i + 1
    items.push(item)
  }

  data.approval.total = res.total
  data.approval.items = items
}

async function getLicense(id) {
  let res = await License.find({
    // page: data.approval.page,
    // pagesize: data.approval.pagesize,
    user: id,
  })

  if (res.items == null) {
    res.items = []
  }

  let items = []

  for (let i = 0; i < res.items.length; i++) {
    let item = res.items[i]

    item.index = i + 1
    items.push(item)
  }

  data.license.total = res.total
  data.license.items = items
}

function licenseText(item) {
  let text = ''
  for (let i = 0; i < data.license.items.length; i++) {
    if (item == 'category') {
      text += data.license.items[i].extra.licensecategory.name + ', '
    }
    if (item == 'level') {
      text += data.license.items[i].extra.licenselevel.name + ', '
    }
    if (item == 'number') {
      text += data.license.items[i].number + ', '
    }
    if (item == 'takingdate') {
      text += data.license.items[i].takingdate + ', '
    }
  }

  return text
}

function clickApproval(item, index) {
  // if (index.no == 0) {
  //   return
  // }

  if (data.approval.status == 2 && index.no == 5) {
    util.messagebox('거절사유', item.rejectreason, function () {})
    return
  }

  if (index.no == 5) {
    return
  }

  getLicense(item.id)

  data.item = util.clone(item)
  data.approval.visibleView = true
}

function clickInsert() {
  data.visibleSelect = false

  // if (data.session.level == User.level.rootadmin) {
  //   data.departments = []
  // }

  data.item = util.clone(item)
  // data.item.passwd2 = data.item.passwd
  // data.item.joindate = moment().format('YYYY.MM.DD')
  data.visible = true
}

function clickApprovalManage() {
  data.approval.status = 1
  getApproval(1)
  data.approval.visible = true
}

async function clickApprovalOk(item) {
  data.item = util.clone(item)
  data.approval.visibleOk = true
}

async function clickApprovalRealOk() {
  let item = data.item
  util.confirm('승인하시겠습니까?', async function () {
    util.loading(true)
    item.approval = 3
    item.company = util.getInt(item.company)
    item.department = util.getInt(item.department)
    item.careeryear = util.getInt(item.careeryear)
    item.careermonth = util.getInt(item.careermonth)
    item.joindate = util.convertDBDate(item.joindate)
    item.level = util.getInt(item.level)
    item.status = util.getInt(item.status)
    item.score = util.getFloat(item.score)

    await model.update(data.item)
    await getApproval(1)
    util.loading(false)
  })
}

async function clickApprovalCancle(item) {
  util.prompt('거절하시겠습니까?', async function (value) {
    console.log(value)
    util.loading(true)
    let item1 = util.clone(item)
    item1.approval = 2
    item1.rejectreason = value
    await model.update(item1)
    await getApproval(1)
    util.loading(false)
  })
}

function clickUpdate(item, index) {
  console.log(item)
  console.log(item.memType)
  if(item.memType === "10") {
    alert("대표계정 정보는 변경할 수 없습니다.");
    return
  }
  if (index.no == 0) {
    return
  }

  if (index.no == 10) {
    return
  }

  if (index.no == 12) {
    return
  }

  data.item = util.clone(item)
  data.item.passwd2 = data.item.passwd
  data.visible = true
}

onMounted(async () => {
  data.session = store.getters['getUser']

  util.loading(true)

  await initData()
  await getItems()

  data.visible = false
  util.loading(false)
})

function clickCancel() {
  data.visible = false
}

const listRef = ref<InstanceType<typeof ElTable>>()
const listSelection = ref([])
const toggleListSelection = rows => {
  if (rows) {
    rows.forEach(row => {
      listRef.value!.toggleRowSelection(row, undefined)
    })
  } else {
    listRef.value!.clearSelection()
  }
}
const changeList = val => {
  listSelection.value = val
  // let list = []
  // for (let i = 0; i < val.length; i++) {
  //   if (val[i].id == data.session.id || val[i].level == 3) {
  //     listRef.value!.toggleRowSelection(val[i], undefined)
  //     continue
  //   }
  //   list.push(val[i])
  // }
  // listSelection.value = list
}

function clickDeleteMulti() {
  let seqs = "";
  for(const mem of listSelection.value) {
    seqs += mem.memSeq + ",";
  }
  seqs = seqs.substring(0, seqs.length - 1);
  console.log(seqs);
  console.log(listSelection.value)
  util.confirm('소속회원을 삭제 하시겠습니까', async function () {
    util.loading(true)
    await model.removeMulti({seqs});
    // for (let i = 0; i < listSelection.value.length; i++) {
    //   let value = listSelection.value[i]

    //   let item = {
    //     memSeq: value.memSeq,
    //   }

    //   await model.remove(item)
    // }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

/**
 * 회원 등록/수정
 * @param type : 회원정보 또는 비번변경
 */
async function clickSubmit(type: string) {
  let item = util.clone(data.item)
  console.log(item)
  const memSeq = item.memSeq
  item.compSeq = data.session.company

  // if (item.status == 1) {
    // if (item.department == 0) {
    //   util.alert('팀을 선택하세요')
    //   return
    // }

    if(type === "member") {
      // if (util.isEmpty(item.memId)) {
      //   util.alert('로그인아이디를 입력하세요')
      //   return
      // }
      
      // const res = await User.find({ memId: item.memId })
      // //console.log(res)
      // const result = res.result
      // if(!util.checkResult(result)) {
      //   return
      // }
      // if(memSeq === 0) {
      //   //최초 등록시 비번 필수
      //   if(util.isEmpty(item.memPwd)) {
      //     util.alert("비밀번호를 입력하세요.")
      //     return
      //   }
      //   if (item.memPwd2 != item.memPwd) {
      //     util.alert('비밀번호가 일치하지 않습니다.')
      //     return
      //   }
      // }
      if(memSeq === 0) {
        if (util.isEmpty(item.memName)) {
          util.alert('이름을 입력하세요')
          return
        }
        if(util.isEmpty(item.memTel)) {
          util.alert("연락처를 입력하세요.")
          return
        }

        if(util.isEmpty(item.memType)) {
          util.alert("권한을 선택하세요")
          return
        }

        if (util.isEmpty(item.memStat) || item.memStat == '01') {
          util.alert('상태를 선택하세요')
          return
        }
      }
    } else {
      console.log("비번 변경")

      if(util.isEmpty(item.memPwd)) {
        util.alert("비밀번호를 입력하세요.")
        return
      }
      if (item.memPwd2 != item.memPwd) {
        util.alert('비밀번호가 일치하지 않습니다.')
        return
      }
      item = {
        memSeq: item.memSeq,
        memPwd: item.memPwd,
      }
    }
    
  // }

  

  util.loading(true)

  // item.company = util.getInt(item.company)
  // item.department = util.getInt(item.department)
  // item.careeryear = util.getInt(item.careeryear)
  // item.careermonth = util.getInt(item.careermonth)
  // item.joindate = util.convertDBDate(item.joindate)
  // item.level = util.getInt(item.level)
  // item.status = util.getInt(item.status)

  delete item['regDtm']
  delete item['memPwd2']
  let res;
  if (memSeq > 0) {
    // if(util.isEmpty(item.memPwd)) {
    //   item.memPwd = null
    // }
    res = await model.update(item)
  } else {
    console.log(item)
    res = await model.insert(item)
  }
  const result = res.result
  if(util.checkResult(result)) {
    util.alert("저장되었습니다.")
  }

  //util.info('등록되었습니다')
  await getItems(true)
  util.loading(false)
  if(memSeq > 0) {
    data.visible = false
  }
}

function getCompany(id) {
  let items = data.companys.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getDepartment(id) {
  let items = data.departments.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getLevel(id) {
  let items = data.levels.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

async function changeCompany(item) {
  let res = await Department.find({
    company: item,
    page: data.page,
    pagesize: data.pagesize,
    orderby: 'de_order,de_name',
  })

  data.departments = [{ id: 0, name: data.company.name }, ...res.items]

  data.item.department = 0
}

async function clickView(item) {
  let res = await Customer.find({
    user: item.id,
    status: 1,
    orderby: 'b_name',
  })

  data.customers = res.items

  data.visibleView = true
}

function clickCancelView() {
  data.visibleView = false
}

async function clickViewLicense(item) {
  getLicense(item.id)

  data.visibleViewLicense = true
}

function clickCancelViewLicense() {
  data.license.items = []
  data.license.total = 0
  data.visibleViewLicense = false
}

function changeJoindate() {
  let joindate = moment(data.item.joindate)
  let now = moment()
  let diff = moment.duration(now.diff(joindate))
  let year = parseInt(diff.asYears())
  let month = parseInt(diff.asMonths() - year * 12)

  data.item.careeryear = year
  data.item.careermonth = month
}

function getTotalscore(value) {
  value = Number(value)
  if (value == 0) {
    return 0
  }

  return value.toFixed(1)
}

function clickExcel() {
  let url = '/api/v1/download/member/excel'
  let filename = `소속회원-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}

function clickInsertSelect() {
  data.visibleSelect = true
}

function clickMulti() {
  data.visibleSelect = false
  data.visibleMulti = true
}

async function clickMultiSubmit() {
  util.loading(true)

  let filename = external.files[0].response.filename
  await Extra.user(filename)

  data.visibleSelect = false
  data.visibleMulti = false

  util.alert('저장되었습니다')

  await getItems(true)

  util.loading(false)
}

function clickDownloadExcelExample() {
  let url = '/api/download/userexample'
  let filename = `소속회원.xlsx`
  util.download(store, url, filename)
}

const external = reactive({
  type: 1,
  filename: '',
  originalfilename: '',
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [],
})

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)

  console.log(response)
  console.log(response.filename)
  console.log(response.originalfilename)
  external.filename = response.filename
  external.originalfilename = response.originalfilename
}

function calculateDateDifference(dateString: string, careeryear: string, careermonth: string): string {
  let date1
  if (dateString == '') {
    date1 = new Date()
  } else {
    date1 = new Date(dateString)
  }
  const date2 = new Date()

  let years = date2.getFullYear() - date1.getFullYear()
  let months = date2.getMonth() - date1.getMonth()

  // Adjust years and months if necessary
  if (months < 0) {
    years -= 1
    months += 12
  }

  // if (careeryear == '') {
  //   career
  // }

  return `${years + Number(careeryear)}년 ${months + Number(careermonth)}개월`
}
</script>
