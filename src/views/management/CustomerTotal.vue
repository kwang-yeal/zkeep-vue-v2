<template>
  <!-- 필터바 -->
  <div style="background:white;border-bottom:1px solid #E9ECEF;padding:14px 20px;flex-shrink:0;">
    <div class="flt-card" :class="{ collapsed: filterCollapsed }" style="background:white;border:1px solid #E9ECEF;border-radius:10px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;">
      <!-- 조회필터 접기/펼치기 (데스크탑 포함) -->
      <div class="flt-collapse-bar" @click="toggleFilter">
        <span class="material-symbols-outlined" style="font-size:18px;line-height:1;">{{ filterCollapsed ? 'chevron_right' : 'expand_more' }}</span>
        <span class="flt-collapse-tit">검색조건</span>
        <span class="flt-collapse-hint">{{ filterCollapsed ? '펼치기' : '접기' }}</span>
      </div>
      <div v-show="!filterCollapsed" style="display:flex;flex-direction:column;gap:12px;">
      <!-- Row 1: 고객명 / 건물명 / 업체코드 / 점검자 -->
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">고객명</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.custCompany.compName" placeholder="고객명 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">건물명</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.building.bdName" placeholder="건물명 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">업체코드</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.compCntrNo" placeholder="업체코드 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">점검자</label>
          <el-autocomplete class="flt-autocomplete" v-model="data.search.checkMemName"
            :fetch-suggestions="fetchCheckMem" placeholder="성명 입력" :trigger-on-focus="true"
            @select="(item: any) => { data.search.checkMemName = item.value }"
            @keyup.enter="handleEnterKey" style="width:100%;">
            <template #suffix>
              <span class="material-symbols-outlined" style="font-size:15px;color:#9CA3AF;line-height:1;cursor:pointer;">expand_more</span>
            </template>
          </el-autocomplete>
        </div>
      </div>

      <!-- 태블릿 토글 버튼 (≤1024px에서만 표시) -->
      <div class="filter-toggle-bar" @click="filterOpen = !filterOpen">
        <span class="material-symbols-outlined" style="font-size:16px;">{{ filterOpen ? 'expand_less' : 'expand_more' }}</span>상세조회
      </div>

      <!-- filterRows: 상태 필터 -->
      <div class="filter-rows" :class="{ open: filterOpen }" style="display:flex;flex-direction:column;gap:10px;">
        <!-- 청구방법(중복선택 multi-on) + 과세유형(중복선택 multi-on) -->
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;row-gap:10px;overflow-x:auto;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label class="flt-label" style="white-space:nowrap;">청구방법</label>
            <div class="sg-wrap" data-multi>
              <button class="sg" :class="{ 'multi-on': billSet.has('') }" @click="toggleBillType('')">전체</button>
              <button class="sg" :class="{ 'multi-on': billSet.has('01') }" @click="toggleBillType('01')">지로</button>
              <button class="sg" :class="{ 'multi-on': billSet.has('02') }" @click="toggleBillType('02')">계산서</button>
              <button class="sg" :class="{ 'multi-on': billSet.has('03') }" @click="toggleBillType('03')">카드</button>
              <button class="sg" :class="{ 'multi-on': billSet.has('04') }" @click="toggleBillType('04')">CMS</button>
              <button class="sg" :class="{ 'multi-on': billSet.has('05') }" @click="toggleBillType('05')">현금</button>
            </div>
          </div>
          <div class="flt-divider"></div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <label class="flt-label" style="white-space:nowrap;">과세유형</label>
            <div class="sg-wrap" data-multi>
              <button class="sg" :class="{ 'multi-on': vatSet.has('') }" @click="toggleVatFlag('')">전체</button>
              <button class="sg" :class="{ 'multi-on': vatSet.has('01') }" @click="toggleVatFlag('01')">과세</button>
              <button class="sg" :class="{ 'multi-on': vatSet.has('02') }" @click="toggleVatFlag('02')">비과세</button>
              <button class="sg" :class="{ 'multi-on': vatSet.has('03') }" @click="toggleVatFlag('03')">소매매출</button>
            </div>
          </div>
        </div>
        <!-- 영업자 + 계약상태(단독선택 active) -->
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;row-gap:10px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <label class="flt-label" style="white-space:nowrap;">영업자</label>
            <el-autocomplete class="flt-autocomplete" v-model="data.search.salesMemName"
              :fetch-suggestions="fetchSalesMem" placeholder="성명 입력" :trigger-on-focus="true"
              @select="(item: any) => { data.search.salesMemName = item.value }"
              @keyup.enter="handleEnterKey" style="width:140px;">
              <template #suffix>
                <span class="material-symbols-outlined" style="font-size:15px;color:#9CA3AF;line-height:1;cursor:pointer;">expand_more</span>
              </template>
            </el-autocomplete>
          </div>
          <div class="flt-divider"></div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label class="flt-label" style="white-space:nowrap;">계약상태</label>
            <div class="sg-wrap">
              <button class="sg" :class="{ active: data.search.cntrStat === '' }" @click="data.search.cntrStat = ''">전체</button>
              <button class="sg" :class="{ active: data.search.cntrStat === '01' }" @click="data.search.cntrStat = '01'">진행</button>
              <button class="sg" :class="{ active: data.search.cntrStat === '02' }" @click="data.search.cntrStat = '02'">종료</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 검색/초기화 항상 표시 -->
      <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:10px;border-top:1px solid #F1F3F5;">
        <button style="height:34px;padding:0 20px;background:#ED5C43;color:white;border:none;border-radius:7px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;" @click="clickSearch">
          <span class="material-symbols-outlined" style="font-size:15px;line-height:1;">search</span>검색
        </button>
        <button style="height:34px;padding:0 14px;background:white;border:1px solid #D1D5DB;color:#4B5563;border-radius:7px;font-size:12.5px;cursor:pointer;" @click="resetSearch">초기화</button>
      </div>
      </div><!-- /접이식 래퍼 -->
    </div>
  </div>


  <div class="wrapper-left">
    <div class="table-wrapper left-pane" ref="leftPaneRef" v-show="!(listCollapsed && data.detail)">
      <div class="ct-table-action-bar">
        <span class="ct-result-count">전체 <strong>{{ data.total }}</strong>건</span>
        <div style="display:flex;gap:6px;">
          <button v-if="canWrite" class="ct-btn-outline" @click="clickExcel"><span class="material-symbols-outlined" style="font-size:12px;">download</span>엑셀다운로드</button>
          <button v-if="canWrite" class="ct-btn-new" @click="clickSingle"><span class="material-symbols-outlined" style="font-size:12px;">add</span>신규</button>
        </div>
      </div>
      <el-table :data="data.items" border :height="height(337)" @row-click="clickUpdate" ref="listRef" @sort-change="handleSortChange"
        @selection-change="changeList" v-infinite="getItems" :infinite-scroll-delay="500"
        class="page-table"
        :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
        :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'34px', padding:'0 8px', boxSizing:'border-box', overflow:'hidden', verticalAlign:'middle' }">
        <el-table-column type="selection" v-model="data.item.cntrSeq" width="40" align="center" />
        <el-table-column prop="compCntrNo" min-width="110" align="right" header-align="center" label="업체관리코드" sortable="custom"/>
        <el-table-column prop="building.bdName" label="건물명" min-width="160" align="left" header-align="center" sortable="custom">
          <template #default="scope">
            <span style="font-weight:600;">{{ scope.row.building?.bdName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="custCompany.compName" label="고객명" min-width="160" align="left" header-align="center" sortable="custom"/>
        <el-table-column label="계약종료일" min-width="110" align="center" header-align="center">
          <template #default="scope">
            <span :style="isExpiringSoon(scope.row.cntrEdate) ? 'color:#DC2626;font-weight:600;' : ''">
              {{ util.viewDate(scope.row.cntrEdate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="상태" align="center" header-align="center" min-width="75" sortable="custom" prop="cntrStatName">
          <template #default="scope">
            <span v-if="scope.row.cntrStat === '01'" class="badge-green"><span class="dot dot-green"></span>진행</span>
            <span v-else-if="scope.row.cntrStat === '02'" class="badge-gray"><span class="dot dot-gray"></span>종료</span>
            <span v-else>{{ scope.row.cntrStatName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="계약금액" align="right" header-align="center" min-width="90">
          <template #default="scope"> {{ util.money(scope.row.totalPrice) }} 원 </template>
        </el-table-column>
        <el-table-column prop="taxFlagName" label="계산서발행" align="center" header-align="center" min-width="95" sortable="custom" />
        <el-table-column prop="billType" label="청구방법" align="center" header-align="center" min-width="90" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.billType === '01'" class="bill-gray">지로</span>
            <span v-else-if="scope.row.billType === '02'" class="bill-blue">계산서</span>
            <span v-else-if="scope.row.billType === '03'" class="bill-purple">카드</span>
            <span v-else-if="scope.row.billType === '04'" class="bill-orange">CMS</span>
            <span v-else-if="scope.row.billType === '05'" class="bill-gray">현금</span>
            <span v-else>{{ scope.row.billTypeName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="billDate" label="청구일" align="center" header-align="center" min-width="75" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.billDate > 0">{{ scope.row.billDate }} 일</span>
          </template>
        </el-table-column>
        <el-table-column prop="dueDate" label="납부기한" align="center" header-align="center" min-width="90" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.dueDate > 0">
              {{ scope.row.dueMonthName }} {{ scope.row.dueDate }}일
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="salesMemName" label="영업자명" align="center" header-align="center" min-width="85" sortable="custom" />
        <el-table-column prop="checkMemName" label="점검자명" align="center" header-align="center" min-width="85" sortable="custom" />

        <el-table-column label="점검자연락처" align="center" header-align="center" min-width="110">
          <template #default="scope">
            {{ scope.row.checkMember?.memTel }}
          </template>
        </el-table-column>
      </el-table>
      <!-- 항상 보이는 가로 스크롤바 미러 -->
      <div class="hscroll-mirror" ref="hScrollRef" @scroll.passive="onHScroll">
        <div ref="hScrollInnerRef" style="height:1px;"></div>
      </div>
    </div>
    <!-- 좌우 드래그 리사이즈 영역 -->
    <div class="resizer" @mousedown="initResize" v-show="!(listCollapsed && data.detail)"></div>
    <div class="fixed-content-area right-pane" ref="rightPaneRef">
      <div v-if="data.detail">
        <div class="detail-hd">
          <div class="detail-meta">
            <span v-if="data.item.cntrSeq > 0" class="detail-seq-no">계약번호: {{ data.item.cntrSeq }}</span>
            <el-input type="hidden" v-model="data.item.cntrSeq" />
            <span class="cfilter-label">업체관리코드</span>
            <el-input v-model="data.item.compCntrNo" style="width:200px" @change="checkCompCntrNo" />
          </div>
          <div class="detail-hd-actions">
            <button class="ct-btn-listtoggle" @click="toggleList">
              <span class="material-symbols-outlined" style="font-size:16px;line-height:1;">{{ listCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
              {{ listCollapsed ? '리스트 펼치기' : '리스트 접기' }}
            </button>
            <button class="ct-btn-cancel" @click="clickCancel">닫기</button>
            <button v-if="canWrite" class="ct-btn-save" @click="clickSave">저장</button>
          </div>
        </div>
        <el-tabs v-model="detailTab" class="detail-tabs">
          <el-tab-pane label="기본관리" name="building">
            <div v-if="data.item.building && data.item.building.bdSeq" class="svc-status-box">
              <span class="svc-status-label">안전관리 사용여부</span>
              <div class="svc-status-toggle">
                <button type="button" class="svc-btn" :class="{ on: (data.item.building.serviceStatus || '01') === '01' }" @click="changeServiceStatus('01')">사용</button>
                <button type="button" class="svc-btn" :class="{ off: (data.item.building.serviceStatus || '01') === '02' }" @click="changeServiceStatus('02')">중지</button>
              </div>
              <span v-if="(data.item.building.serviceStatus || '01') === '02'" class="svc-status-hint">중지 시 점검대상·설비·점검·결함·점검자앱에서 제외됩니다</span>
            </div>
            <div class="ct-grid2">
            <div class="ct-card">
            <div class="ct-section-label">건물정보 (점검대상)</div>
            <y-table>
              <colgroup>
                <col width="15%"><col width="35%"><col width="15%"><col width="35%">
              </colgroup>
              <y-tr>
                <y-th>건물명 <span class="req">*</span></y-th>
                <y-td colspan="3">
                  <el-input type="hidden" v-model="data.item.building.bdSeq" />
                  <div style="display:flex;gap:4px;align-items:center;">
                    <el-input v-model="data.item.building.bdName" style="flex:1;" />
                    <button v-if="data.item.cntrSeq === 0" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="showBuildingList">찾기</button>
                    <button v-if="canWrite && data.item.cntrSeq === 0" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="reset('building')">신규</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>건물주소</y-th>
                <y-td colspan="3">
                  <table class="center">
                    <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                    <tbody>
                      <tr>
                        <th>우편번호</th>
                        <td style="text-align: left;"><el-input v-model="data.item.building.bdZipcode" style="width: 100px" /></td>
                      </tr>
                      <tr>
                        <th>주소</th>
                        <td><el-input v-model="data.item.building.bdAddr" /></td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.bdAddrDtl" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>건물관리자</y-th>
                <y-td colspan="3">
                  <table class="center">
                    <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                    <tbody>
                      <tr>
                        <th>관리자명</th>
                        <td><el-input v-model="data.item.building.bdManager" /></td>
                      </tr>
                      <tr>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.building.bdManagerTel" /></td>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.building.bdManagerEmail" /></td>
                      </tr>
                    </tbody>
                  </table>
                  <!-- 제2관리자 -->
                  <div v-if="mgrCount >= 2" class="mgr-extra">
                    <div class="mgr-extra-head"><span>제2관리자</span>
                      <button v-if="mgrCount === 2" class="mgr-del-btn" @click="removeLastMgr">삭제</button>
                    </div>
                    <table class="center">
                      <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                      <tbody>
                        <tr><th>관리자명</th><td><el-input v-model="data.item.building.bdManager2" /></td></tr>
                        <tr><th>연락처</th><td><el-input v-model="data.item.building.bdManager2Tel" /></td>
                            <th>이메일</th><td><el-input v-model="data.item.building.bdManager2Email" /></td></tr>
                      </tbody>
                    </table>
                  </div>
                  <!-- 제3관리자 -->
                  <div v-if="mgrCount >= 3" class="mgr-extra">
                    <div class="mgr-extra-head"><span>제3관리자</span>
                      <button class="mgr-del-btn" @click="removeLastMgr">삭제</button>
                    </div>
                    <table class="center">
                      <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                      <tbody>
                        <tr><th>관리자명</th><td><el-input v-model="data.item.building.bdManager3" /></td></tr>
                        <tr><th>연락처</th><td><el-input v-model="data.item.building.bdManager3Tel" /></td>
                            <th>이메일</th><td><el-input v-model="data.item.building.bdManager3Email" /></td></tr>
                      </tbody>
                    </table>
                  </div>
                  <button v-if="mgrCount < 3" class="mgr-add-btn" @click="addMgr">＋ 관리자 추가</button>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>관리형태 <span class="req">*</span></y-th>
                <y-td colspan="3">
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button class="mgmt-btn" :class="{ active: data.item.cntrType === '01' }" @click="data.item.cntrType = '01'">안전관리</button>
                    <button class="mgmt-btn" :class="{ active: data.item.cntrType === '02' }" @click="data.item.cntrType = '02'">상주대행</button>
                    <button class="mgmt-btn" :class="{ active: data.item.cntrType === '10' }" @click="data.item.cntrType = '10'">유지보수</button>
                    <button class="mgmt-btn" :class="{ active: data.item.cntrType === '99', 'mgmt-btn-disabled': !isPro }"
                      :title="isPro ? '점검관리는 하지 않고 계약/청구관리만 사용하는 거래처 (공사·물품·일반거래)' : '기타는 PRO 플랜부터 선택할 수 있습니다.'"
                      @click="isPro ? (data.item.cntrType = '99') : util.alert('기타 관리형태는 PRO 플랜부터 선택할 수 있습니다.')">기타</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>점검 담당자</y-th>
                <y-td>
                  <div style="display:flex;gap:3px;align-items:center;">
                    <el-input type="hidden" v-if="data.item.checkMember" v-model="data.item.checkMember.memSeq" />
                    <input v-if="data.item.checkMember" class="finput" style="width:70px;" :value="data.item.checkMember.memName" readonly />
                    <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('check', true)">변경</button>
                    <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="reset('check')">삭제</button>
                  </div>
                </y-td>
                <y-th>2nd 담당자</y-th>
                <y-td>
                  <div style="display:flex;gap:3px;align-items:center;">
                    <el-input type="hidden" v-if="data.item.subMember" v-model="data.item.subMember.memSeq" />
                    <input v-if="data.item.subMember" class="finput" style="width:70px;" :value="data.item.subMember.memName" readonly />
                    <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('sub', true)">2nd변경</button>
                    <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="reset('sub')">삭제</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>영업 담당자</y-th>
                <y-td colspan="3">
                  <div style="display:flex;gap:4px;align-items:center;">
                    <el-input type="hidden" v-model="data.item.salesMemSeq" />
                    <input class="finput" style="width:90px;" :value="data.item.salesMemName" readonly />
                    <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('sales', true)">변경</button>
                    <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="reset('sales')">삭제</button>
                  </div>
                </y-td>
              </y-tr>
            </y-table>
            </div>
            <div class="ct-card">
            <div class="ct-section-label">고객 정보</div>
            <y-table cols>
              <y-tr>
                <y-th>고객명</y-th>
                <y-td colspan="3">
                  <el-input type="hidden" v-model="data.item.custCompany.compSeq" />
                  <div style="display:flex;gap:4px;align-items:center;">
                    <el-input v-model="data.item.custCompany.compName" style="flex:1;" />
                    <button style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="showCustomerList">찾기</button>
                    <button v-if="canWrite" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="reset('custCompany')">신규</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>사업자번호</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizNo" /></y-td>
                <y-th>대표자명</y-th>
                <y-td><el-input v-model="data.item.custCompany.ceoName" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>주소</y-th>
                <y-td><el-input v-model="data.item.custCompany.compAddr" /></y-td>
                <y-th>상세주소</y-th>
                <y-td><el-input v-model="data.item.custCompany.compAddrDtl" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>업태</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizType" /></y-td>
                <y-th>종목</y-th>
                <y-td><el-input v-model="data.item.custCompany.bizItem" /></y-td>
              </y-tr>
              <y-tr>
                <y-th>연락처</y-th>
                <y-td><el-input v-model="data.item.custCompany.compTel" /></y-td>
                <y-th>이메일</y-th>
                <y-td><el-input v-model="data.item.custCompany.compEmail" /></y-td>
              </y-tr>
            </y-table>
            </div>
            </div><!-- /ct-grid2 (기본관리) -->
          </el-tab-pane>

          <el-tab-pane v-if="!tabHidden('contract')" name="contract">
            <template #label>
              계약·청구 <span v-if="tabLocked('contract')" class="tab-pro-badge">PRO</span>
            </template>
            <div class="contract-tab">
            <!-- BASIC 등 PRO 미만: 업그레이드 안내 (계약/청구 기능 잠금) -->
            <div v-if="tabLocked('contract')" class="ct-upgrade-notice">
              <div class="ct-upgrade-icon">🔒</div>
              <div class="ct-upgrade-title">PRO 플랜부터 사용할 수 있는 기능입니다.</div>
              <div class="ct-upgrade-desc">계약 · 청구 · 정산 · 계산서 · 수신처 · 지로 · CMS 관리는 PRO 이상 플랜에서 제공됩니다.</div>
            </div>
            <div class="ct-grid2" v-if="!tabLocked('contract')">
            <!-- 좌측: 계약정보 → 계산서정보 -->
            <div class="ct-col">
            <div class="ct-card">
            <div class="ct-section-label">계약 정보</div>
            <y-table :style="{ tableLayout: 'fixed' }">
              <colgroup><col style="width:100px" /><col /><col /><col /></colgroup>
              <y-tr>
                <y-th>계악기간</y-th>
                <y-td colspan="3">
                  <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrSdate"
                    format="YYYY.MM.DD" value-format="YYYYMMDD" /> ~
                  <el-date-picker style="margin: 0px 0px; height: 24px; width: 150px" v-model="data.item.cntrEdate"
                    format="YYYY.MM.DD" value-format="YYYYMMDD" />
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약금액</y-th>
                <y-td colspan="3">
                  <div style="margin-bottom:4px;"><el-checkbox v-model="data.item.amountDirectInput" label="직접입력" @change="amountDirectInputChanged" /></div>
                  <div class="ct-amount-row">
                    <span class="ct-amount-item">공급가 <el-input v-model.number="data.item.supplyPrice" @change="changeSupplyPrice" /> 원</span>
                    <span class="ct-amount-item">부가세 <el-input v-model.number="data.item.vat" :disabled="!data.item.amountDirectInput" /> 원</span>
                    <span class="ct-amount-item">총액 <el-input v-model.number="data.item.totalPrice" :disabled="!data.item.amountDirectInput" /> 원</span>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약상태</y-th>
                <y-td colspan="3">
                  <div style="display:flex;gap:4px;">
                    <button class="mgmt-btn" :class="{ active: data.item.cntrStat === '01' }" @click="data.item.cntrStat = '01'">진행</button>
                    <button class="mgmt-btn" :class="{ active: data.item.cntrStat === '02' }" @click="data.item.cntrStat = '02'">종료</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약/회계담당자</y-th>
                <y-td colspan="3">
                  <el-checkbox v-model="data.item.taxMemSync" label="건물관리자와 동일" @change="clickTaxMemSync" />
                  <table class="center ct-detail-table">
                    <colgroup><col width="15%" /><col width="35%" /><col width="15%" /><col width="35%" /></colgroup>
                    <tbody>
                      <tr>
                        <th>계약담당자명</th>
                        <td><el-input v-bind:disabled="data.item.taxMemSync" v-model="data.item.taxMemName" /></td>
                      </tr>
                      <tr>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.taxMemTel" v-bind:disabled="data.item.taxMemSync" /></td>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.taxMemEmail" v-bind:disabled="data.item.taxMemSync" /></td>
                      </tr>
                    </tbody>
                  </table>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>계약 특이사항</y-th>
                <y-td colspan="3"><el-input v-model="data.item.remark" :rows="5" type="textarea" /></y-td>
              </y-tr>
            </y-table>
            </div><!-- /card 계약정보 -->
            <div class="ct-card" v-if="!tabHidden('tax') && showTaxCard">
            <div class="ct-section-label">계산서 정보</div>
            <div v-if="tabLocked('tax')" class="tab-lock-banner">
              <span class="tab-lock-badge">PRO</span> 계산서/수신처는 <b>PRO 플랜</b>부터 편집할 수 있습니다. (현재 읽기 전용)
            </div>
            <el-checkbox v-model="data.item.custBdSync" label="고객정보와 동일" @change="clickCustBdSyc" />
            <table class="center ct-detail-table">
                    <colgroup><col width="15%" /><col width="35%" /><col width="15%" /><col width="35%" /></colgroup>
                    <tbody>
                      <tr>
                        <th>건물사업자명</th>
                        <td style="text-align: left;"><el-input v-model="data.item.building.bdBizName" /></td>
                        <th>대표자명 <span v-if="reqTaxIssue" class="req">*</span></th>
                        <td><el-input v-model="data.item.building.bdCeoName" v-bind:disabled="data.item.custBdSync" /></td>
                      </tr>
                      <tr>
                        <th>사업자번호 <span v-if="reqTaxIssue" class="req">*</span></th>
                        <td><el-input v-model="data.item.building.bdBizNo" v-bind:disabled="data.item.custBdSync" /></td>
                        <th>종사업장</th>
                        <td><el-input v-model="data.item.building.bdBizBranch" maxlength="4"
                            @input="data.item.building.bdBizBranch = String(data.item.building.bdBizBranch || '').replace(/[^0-9]/g, '').slice(0, 4)" /></td>
                      </tr>
                      <tr>
                        <th>업태</th>
                        <td><el-input v-model="data.item.building.bdBizType" v-bind:disabled="data.item.custBdSync" /></td>
                        <th>종목</th>
                        <td><el-input v-model="data.item.building.bdBizItem" v-bind:disabled="data.item.custBdSync" /></td>
                      </tr>
                      <tr>
                        <th>주소</th>
                        <td><el-input v-model="data.item.building.bdBizAddr" v-bind:disabled="data.item.custBdSync" /></td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.bdBizAddrDtl" v-bind:disabled="data.item.custBdSync" /></td>
                      </tr>
                      <tr>
                        <th>계산서 품목명</th>
                        <td>
                          <div style="display:flex;flex-direction:column;gap:6px;">
                            <div style="display:flex;gap:4px;">
                              <button class="mgmt-btn" :class="{ active: (data.item.building.taxItemType || '01') === '01' }" @click="data.item.building.taxItemType = '01'">적요명</button>
                              <button class="mgmt-btn" :class="{ active: data.item.building.taxItemType === '02' }" @click="data.item.building.taxItemType = '02'">직접입력</button>
                            </div>
                            <el-input v-model="data.item.building.taxItemName"
                              :disabled="(data.item.building.taxItemType || '01') === '01'" />
                          </div>
                        </td>
                        <th>품목 비고</th>
                        <td><el-input v-model="data.item.building.taxItemRemark" /></td>
                      </tr>
                    </tbody>
            </table>
            </div><!-- /card 계산서정보 -->
            </div><!-- /ct-col 좌측 -->
            <!-- 우측: 청구설정 → 청구내역 → 수신처 정보 -->
            <div class="ct-col">
            <div class="ct-card">
            <div class="ct-section-label">청구 설정</div>
            <y-table :style="{ tableLayout: 'fixed' }">
              <colgroup><col style="width:100px" /><col /><col style="width:100px" /><col /></colgroup>
              <y-tr>
                <y-th>청구형태</y-th>
                <y-td colspan="3">
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button class="mgmt-btn" :class="{ active: data.item.billType === '01' }" @click="data.item.billType = '01'">지로</button>
                    <button class="mgmt-btn" :class="{ active: data.item.billType === '02' }" @click="data.item.billType = '02'">계산서</button>
                    <button class="mgmt-btn" :class="{ active: data.item.billType === '03' }" @click="data.item.billType = '03'">카드</button>
                    <button class="mgmt-btn" :class="{ active: data.item.billType === '04' }" @click="data.item.billType = '04'">CMS</button>
                    <button class="mgmt-btn" :class="{ active: data.item.billType === '05' }" @click="data.item.billType = '05'">현금</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>과세유형 <span v-if="reqBilling" class="req">*</span></y-th>
                <y-td>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;">
                    <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '01' }" @click="data.item.vatFlag = '01'; vatFlagChanged()">과세</button>
                    <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '02' }" @click="data.item.vatFlag = '02'; vatFlagChanged()">비과세</button>
                    <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '03' }" @click="data.item.vatFlag = '03'; vatFlagChanged()">소매매출</button>
                  </div>
                </y-td>
                <y-th>계산서발행 <span v-if="reqBilling" class="req">*</span></y-th>
                <y-td>
                  <div style="display:flex;gap:4px;">
                    <button class="mgmt-btn" :class="{ active: data.item.taxFlag === '01' }" @click="data.item.taxFlag = '01'">발행</button>
                    <button class="mgmt-btn" :class="{ active: data.item.taxFlag === '02' }" @click="data.item.taxFlag = '02'">미발행</button>
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>청구(작성)일</y-th>
                <y-td>매월 <el-input v-model="data.item.billDate" style="width: 50px" /> 일</y-td>
                <y-th>납부기한</y-th>
                <y-td>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <button class="mgmt-btn" :class="{ active: data.item.dueMonth === '01' }" @click="data.item.dueMonth = '01'">당월</button>
                    <button class="mgmt-btn" :class="{ active: data.item.dueMonth === '02' }" @click="data.item.dueMonth = '02'">차월</button>
                    <select class="fselect" v-model="data.item.dueDate" style="width:60px;margin-left:4px;">
                      <option v-for="item in data.dueDates" :key="item.id" :value="item.id">{{ item.name }}</option>
                    </select>일
                  </div>
                </y-td>
              </y-tr>
              <y-tr>
                <y-th>세금계산서 비고</y-th>
                <y-td colspan="3"><el-input v-model="data.item.taxRemark" /></y-td>
              </y-tr>
              <y-tr v-if="data.item.billType === '04'">
                <y-th>CMS 설정</y-th>
                <y-td colspan="3">
                  <y-table>
                    <colgroup><col width="15%"><col width="35%"><col width="15%"><col width="35%"></colgroup>
                    <y-tr>
                      <y-th>CMS 상태</y-th>
                      <y-td colspan="3">
                        <div style="display:flex;gap:4px;">
                          <button class="mgmt-btn" :class="{ active: data.item.custCompany.cmsStat === '01' }" @click="data.item.custCompany.cmsStat = '01'">신규</button>
                          <button class="mgmt-btn" :class="{ active: data.item.custCompany.cmsStat === '02' }" @click="data.item.custCompany.cmsStat = '02'">유지</button>
                          <button class="mgmt-btn" :class="{ active: data.item.custCompany.cmsStat === '03' }" @click="data.item.custCompany.cmsStat = '03'">해지</button>
                        </div>
                      </y-td>
                    </y-tr>
                    <y-tr>
                      <y-th>출금은행 <span v-if="reqCms" class="req">*</span></y-th>
                      <y-td>
                        <el-select v-model="data.item.custCompany.cmsBank" placeholder="은행 선택">
                          <el-option v-for="bank in data.bankList" :key="bank.codeValue" :label="bank.codeName" :value="bank.codeValue" />
                        </el-select>
                      </y-td>
                      <y-th>출금계좌 <span v-if="reqCms" class="req">*</span></y-th>
                      <y-td>
                        <el-input v-model="data.item.custCompany.cmsAccnt" placeholder="숫자만 입력"
                          @input="data.item.custCompany.cmsAccnt = data.item.custCompany.cmsAccnt.replace(/[^0-9]/g, '')" />
                      </y-td>
                    </y-tr>
                    <y-tr>
                      <y-th>이용동의문서</y-th>
                      <y-td colspan="3">CMS 상태가 신규일 경우 동의자료 업로드 필수 (jpg, gif, png 파일만 업로드 가능합니다.)
                        <el-upload ref="cmsUploadRef" class="upload" :multiple="false" :headers="headers"
                          :show-file-list="true" :auto-upload="false" accept=".gif, .jpg, .jpeg, .png"
                          v-model:file-list="data.item.cmsFile">
                          <template #trigger>
                            <el-button type="primary">파일 선택</el-button>
                          </template>
                        </el-upload>
                        <img v-if="data.item.custCompany.cmsFileName" :src="data.item.custCompany.cmsFileName" width='100'/>
                      </y-td>
                    </y-tr>
                  </y-table>
                </y-td>
              </y-tr>
            </y-table>
            </div><!-- /card 청구설정 -->
            <div class="ct-card">
            <div class="ct-section-label">청구내역 (월별)</div>
            <div class="ct-billtl">
              <div v-if="!billMonths.length" class="ct-billhist-empty">청구 이력이 없습니다.</div>
              <div v-else class="bt-list">
                <div class="bt-row bt-head">
                  <span>청구월</span><span>청구</span><span>수금상태</span>
                  <span class="bt-r">청구금액</span><span class="bt-r">수금금액</span><span class="bt-r">수금일</span>
                </div>
                <div v-for="(m, i) in billMonths" :key="i" class="bt-row" :class="{ 'bt-row-unpaid': m.unpaid }">
                  <span class="bt-month">{{ util.viewDate(m.month) }}</span>
                  <span><span class="bt-tag bt-tag-bill">청구</span></span>
                  <span><span class="bt-tag" :class="m.full ? 'bt-tag-paid' : (m.part ? 'bt-tag-part' : 'bt-tag-unpaid')">{{ m.full ? '수금완료' : (m.part ? '부분수금' : '미수') }}</span></span>
                  <span class="bt-r">{{ util.money(m.total) }}</span>
                  <span class="bt-r">{{ m.paid ? util.money(m.paid) : '-' }}</span>
                  <span class="bt-r bt-date">{{ m.payDate ? util.viewDate(m.payDate) : '-' }}</span>
                </div>
              </div>
              <button class="ct-billhist-btn" @click="showBillHistory">청구내역 상세보기</button>
            </div>
            </div><!-- /card 청구내역 -->
            <div class="ct-card" v-if="!tabHidden('tax') && showRcvCard">
            <div class="ct-section-label">수신처 정보</div>
            <el-checkbox v-model="data.item.rcvSync" label="건물주소와 동일" @change="clickRcvSyc" />
            <table class="center ct-detail-table">
                    <colgroup><col width="15%" /><col width="35%" /><col width="15%" /><col width="35%" /></colgroup>
                    <tbody>
                      <tr>
                        <th>우편번호</th>
                        <td style="text-align: left;"><el-input v-model="data.item.building.rcvZipcode" v-bind:disabled="data.item.rcvSync" style="width: 100px" /></td>
                      </tr>
                      <tr>
                        <th>주소 <span v-if="reqGiro" class="req">*</span></th>
                        <td><el-input v-model="data.item.building.rcvAddr" v-bind:disabled="data.item.rcvSync" /></td>
                        <th>상세주소</th>
                        <td><el-input v-model="data.item.building.rcvAddrDtl" v-bind:disabled="data.item.rcvSync" /></td>
                      </tr>
                      <tr>
                        <th>수신자명 <span v-if="reqGiro" class="req">*</span></th>
                        <td><el-input v-model="data.item.building.rcvName" /></td>
                        <th>연락처</th>
                        <td><el-input v-model="data.item.building.rcvTel" /></td>
                      </tr>
                      <tr>
                        <th>이메일</th>
                        <td><el-input v-model="data.item.building.rcvEmail" /></td>
                        <th>팩스번호</th>
                        <td><el-input v-model="data.item.building.rcvFax" /></td>
                      </tr>
                    </tbody>
            </table>
            </div><!-- /card 계산서수신처 -->
            </div><!-- /ct-col 우측 -->
            </div><!-- /ct-grid2 (계약청구) -->
            </div><!-- /contract-tab -->
          </el-tab-pane>
        </el-tabs>

        <!-- 첨부 (탭 분리, 하단 독립 영역) -->
        <div class="ct-attach-area">
          <div class="ct-attach-tit">📎 첨부파일 · 계약서 · 견적서</div>

          <!-- 상단: 고정 슬롯 (계약서/선임필증/견적서 — 슬롯당 1파일, 항상 고객공유) -->
          <div class="ct-slot-grid">
            <div v-for="s in fixedSlots" :key="s.cate" class="ct-slot">
              <span class="ct-slot-tag">{{ s.label }}</span>
              <template v-if="slotFile(s.cate)">
                <button class="ct-slot-dl" :title="slotFile(s.cate).orgName" @click="download(slotFile(s.cate).fileSeq)">⬇ {{ slotFile(s.cate).orgName }}</button>
                <button v-if="canWrite" class="ct-slot-del" @click="deleteOneFile(slotFile(s.cate).fileSeq)">삭제</button>
              </template>
              <template v-else>
                <span class="ct-slot-empty">등록된 파일 없음</span>
                <button v-if="canWrite && !util.isEmpty(data.item.cntrSeq)" class="ct-slot-add" @click="openFileModal(s.cate)">＋ 등록</button>
              </template>
            </div>
          </div>

          <!-- 하단: 기타 문서 목록 -->
          <div class="ct-etc-hd"><span class="ct-etc-tit">기타 문서</span></div>
          <div style="border:1px solid #F1F5F9;border-radius:6px;overflow:hidden;">
            <table class="tbl" style="width:100%;border-collapse:collapse;">
              <thead>
                <tr>
                  <th style="width:32px;"><input type="checkbox" style="accent-color:#ED5C43;" :checked="etcFiles.length > 0 && selectedFiles.length === etcFiles.length" @change="toggleAllFiles($event)" /></th>
                  <th>등록일</th>
                  <th>문서명</th>
                  <th>파일명</th>
                  <th style="width:70px;text-align:center;">공유</th>
                  <th style="width:90px;text-align:center;">다운로드</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!etcFiles.length">
                  <td colspan="6" style="padding:0;">
                    <div :style="canWrite && !util.isEmpty(data.item.cntrSeq) ? 'cursor:pointer;' : ''" @click="canWrite && !util.isEmpty(data.item.cntrSeq) && openFileModal('SITE')" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:36px 0;color:#9CA3AF;">
                      <span style="font-size:13px;">등록된 문서가 없습니다</span>
                      <button v-if="canWrite && !util.isEmpty(data.item.cntrSeq)" class="ct-add-btn" @click.stop="openFileModal('SITE')">＋ 기타 문서 등록</button>
                    </div>
                  </td>
                </tr>
                <tr v-for="file in etcFiles" :key="file.fileSeq">
                  <td style="text-align:center;"><input type="checkbox" style="accent-color:#ED5C43;" :checked="selectedFiles.includes(file.fileSeq)" @change="toggleOneFile(file.fileSeq)" /></td>
                  <td>{{ util.timestampToDate(file.regDtm) }}</td>
                  <td>{{ file.docName || '-' }}</td>
                  <td>{{ file.orgName }}</td>
                  <td style="text-align:center;">
                    <span v-if="file.custShare === 'Y'" style="font-size:11px;color:#16A34A;font-weight:600;">공유</span>
                    <span v-else style="font-size:11px;color:#94A3B8;">비공유</span>
                  </td>
                  <td style="text-align:center;">
                    <button style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;cursor:pointer;" @click="download(file.fileSeq)">다운로드</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="canWrite && selectedFiles.length" style="text-align:right;margin-top:6px;">
            <button style="padding:3px 10px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:4px;font-size:12px;cursor:pointer;" @click="deleteSelectedFiles">선택삭제 ({{ selectedFiles.length }})</button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 파일 등록 모달 -->
  <el-dialog v-model="fileModal.open" :title="fileModalTitle" width="460px">
    <div style="display:flex;flex-direction:column;gap:14px;padding:4px 2px;">
      <div v-if="fileModal.cate === 'SITE'" style="display:flex;align-items:center;gap:10px;">
        <label style="width:70px;font-size:13px;color:#475569;font-weight:600;">문서명</label>
        <el-input v-model="fileModal.docName" placeholder="문서명을 입력하세요" style="flex:1;" />
      </div>
      <div style="display:flex;align-items:flex-start;gap:10px;">
        <label style="width:70px;font-size:13px;color:#475569;font-weight:600;padding-top:4px;">파일</label>
        <el-upload :headers="headers" :multiple="false" :limit="1" :show-file-list="true" :auto-upload="false" v-model:file-list="fileModal.files" style="flex:1;">
          <button style="height:30px;padding:0 12px;background:#F0FDF4;color:#16A34A;border:1px solid #86EFAC;border-radius:4px;font-size:13px;cursor:pointer;">파일 선택</button>
        </el-upload>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <label style="width:70px;font-size:13px;color:#475569;font-weight:600;">고객공유</label>
        <template v-if="fileModal.cate === 'SITE'">
          <el-checkbox v-model="fileModal.share" label="관리주체에게 공유" />
        </template>
        <span v-else style="font-size:12px;color:#16A34A;font-weight:600;">계약서·선임필증·견적서는 항상 공유됩니다</span>
      </div>
    </div>
    <template #footer>
      <el-button @click="fileModal.open = false">취소</el-button>
      <el-button type="primary" @click="registerFile">등록</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.multi" width="800px">
    <y-table>
      <y-tr>
        <y-th>*파일등록</y-th>
        <y-td>
          <el-row>
            <el-col :span="12">
              <el-text tag="b"> 설정대상 <br /><br /></el-text>
              <el-text style="font-size: 12px">
                <br />
                <!-- A열 = 건물명<br />
                B열 = 대표자<br />
                C열 = 사업자번호<br />
                D열 = 주소<br />
                E열 = 상세주소 -->
              </el-text>
            </el-col>
            <el-col :span="12">
              <div style="flex: 1; text-align: right; gap: 5">
                <el-upload class="upload" :action="external.upload" :headers="headers" :show-file-list="true"
                  :on-success="handleFileSuccess" :auto-upload="true"
                  :accept="'application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'"
                  v-model:file-list="external.files" :limit="1">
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
      <el-button size="small" @click="clickCancel">취소</el-button>
      <el-button size="small" type="primary" @click="clickDataSubmit">등록</el-button>
    </template>
  </el-dialog>


  <!-- 고객업체 및 건물 등록화면 시작 -->
  <el-dialog v-model="data.dialog_company" width="800px">
    <!-- <CompanyFormDialog ref="companyFormDialog" />  -->

    <Title title="고객 기본 정보" />
    <y-table>
      <y-tr>
        <y-th style="width: 110px">고객 사업자명<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>사업자번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.bizNo" @change="checkCustBizNo" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.ceoName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compAddrDtl" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compTel" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>이메일</y-th>
        <y-td>
          <el-input v-model="data.item.custCompany.compEmail" />
        </y-td>
      </y-tr>
    </y-table>

    <div style="display: flex; justify-content: space-between; gap: 5px" v-if="data.item.custCompany.compSeq > 0">
      <Title title="건물 정보" />

      <div style="flex: 1; text-align: right; gap: 5; margin-top: 15px">
        <el-button size="small" type="success" @click="clickInsertBuilding">건물 추가</el-button>
      </div>
    </div>

    <el-table :data="data.buildingList" border height="200" @row-click="clickUpdateBuilding" ref="buildingRef"
      @selection-change="changeListBuilding" v-if="data.item.custCompany.compSeq > 0">
      <el-table-column type="selection" width="40" align="center" />
      <el-table-column prop="bdName" label="건물명" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" align="left" width="70" />
      <el-table-column prop="bdCeoName" label="대표자" align="left" width="80" />
      <el-table-column prop="bdBizNo" label="사업자번호" align="left" width="120" :formatter="bizFmt" />
      <el-table-column label="주소" align="left">
        <template #default="scope"> {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }} </template>
      </el-table-column>
    </el-table>

    <template #footer>
      <el-button size="small" @click="closeCustCompDialog">닫기</el-button>
      <el-button size="small" type="primary" @click="saveCompany">저장</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="building.visible" width="800px">
    <y-table>
      <y-tr>
        <y-th style="width: 150px">건물명(점검대상)<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>사업자번호<span style="color: red">*</span></y-th>
        <y-td>
          <el-checkbox v-model="building.check" label="고객정보와 동일" @click="clickCheck" />
          <el-input v-model="building.bdBizNo" v-bind:disabled="building.check" placeholder="숫자만 입력" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>건물대표자<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdCeoName" v-bind:disabled="building.check" />
        </y-td>
      </y-tr>
      <!-- <y-tr>
        <y-th>건물관리자 연락처<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdManagerTel" placeholder="숫자만 입력" />
        </y-td>
      </y-tr> -->
      <y-tr>
        <y-th>우편번호</y-th>
        <y-td>
          <el-input v-model="building.bdZipcode" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>주소<span style="color: red">*</span></y-th>
        <y-td>
          <el-input v-model="building.bdAddr" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>상세주소</y-th>
        <y-td>
          <el-input v-model="building.bdAddrDtl" />
        </y-td>
      </y-tr>

      <y-tr>
        <y-th>우편수령지 우편번호</y-th>
        <y-td>
          <el-checkbox v-model="building.checkpost" label="건물정보와 동일" @click="clickCheckPost" />
          <el-input v-model="building.rcvZipcode" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 주소</y-th>
        <y-td>
          <el-input v-model="building.rcvAddr" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 상세주소</y-th>
        <y-td>
          <el-input v-model="building.rcvAddrDtl" v-bind:disabled="building.checkpost" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편 수신자</y-th>
        <y-td>
          <el-input v-model="building.rcvName" />
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>우편수령지 전화번호</y-th>
        <y-td>
          <el-input v-model="building.rcvTel" />
        </y-td>
      </y-tr>

    </y-table>

    <template #footer>
      <el-button size="small" @click="clickCancelBuilding">닫기</el-button>
      <el-button size="small" type="primary" @click="clickSubmitBuilding">저장</el-button>
    </template>
  </el-dialog>
  <!-- 고객업체 및 건물 등록화면 끝 -->

  <!-- 설비 관리 화면 시작 -->
  <el-dialog v-model="data.visibleFacility" :width="width(100)">
    <FacilityInsert />
  </el-dialog>

  <el-dialog v-model="data.visibleBusiness" width="800px">
    <!-- <el-table :data="data.business.items" border @row-click="clickUpdate" ref="listRef" v-infinite="getItems" height="500"> -->
    <el-table :data="data.business.items" border @row-click="clickUpdate" ref="businessListRef" height="500">
      <el-table-column prop="building.bdName" label="건물명" align="left" />
      <el-table-column label="계약기간" align="center" width="160">
        <template #default="scope"> {{ scope.row.cntrSdate }} ~ {{ scope.row.cntrEdate }} </template>
      </el-table-column>
      <el-table-column label="계약금액" align="right" width="80">
        <template #default="scope"> {{ util.money(scope.row.supplyPrice + scope.row.vat) }} 원 </template>
      </el-table-column>
      <el-table-column prop="cntrStatName" label="상태" align="center" width="50" />
    </el-table>

    <template #footer>
      <el-button size="small" @click="data.visibleBusiness = false">취소</el-button>
    </template>
  </el-dialog>

  <!-- 점검자 정보 -->
  <el-dialog v-model="data.visibleInspector" width="800px">
    <y-table style="margin: 10px 0px">
      <y-tr>
        <y-th style="width: 80px">이름</y-th>
        <y-td>
          {{ data.item.checkMember.memName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>소속</y-th>
        <y-td>
          {{ data.item.checkMember.deptName }}
        </y-td>
      </y-tr>
      <y-tr>
        <y-th>연락처</y-th>
        <y-td>
          {{ data.item.checkMember.memTel }}
        </y-td>
      </y-tr>
    </y-table>
    <template #footer>
      <el-button size="small" type="primary" @click="clickInspector">담당자 변경</el-button>
      <el-button size="small" type="success" v-if="data.inspectorchange" @click="clickInspectorSave">저장</el-button>
      <el-button size="small" @click="clickCancelInspector">닫기</el-button>
    </template>
  </el-dialog>

  <!-- 직원목록 -->
  <el-dialog v-model="data.visibleInspectors" width="680px" :show-close="false" :close-on-click-modal="true">
    <template #header>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:0 4px;">
        <span style="font-size:14px;font-weight:700;color:#212529;">담당자 검색</span>
        <button style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;line-height:1;" @click="data.visibleInspectors = false">✕</button>
      </div>
    </template>
    <div style="padding:0 4px;">
      <div style="display:flex;gap:6px;margin-bottom:12px;">
        <input class="flt-input" v-model="data.member.memName" placeholder="직원명을 입력하세요." style="flex:1;"
          @keyup.enter="searchMember(true)" />
        <el-input type="hidden" v-model="data.memRoleType" />
        <button style="height:32px;padding:0 16px;background:#ED5C43;color:white;border:none;border-radius:7px;font-size:12.5px;font-weight:600;cursor:pointer;" @click="searchMember(true)">검색</button>
      </div>
      <div style="border:1px solid #F1F5F9;border-radius:6px;overflow:hidden;">
        <table class="tbl" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              <th>로그인아이디</th>
              <th>이름</th>
              <th>팀</th>
              <th>이메일</th>
              <th>연락처</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!data.memberList?.length">
              <td colspan="5" style="text-align:center;color:#9CA3AF;padding:30px 0;">검색 결과 없음</td>
            </tr>
            <tr v-for="mem in data.memberList" :key="mem.memSeq"
              style="cursor:pointer;"
              @click="clickSubmitInspector(mem)"
              @mouseenter="$event.currentTarget.style.background='#FFF7F2'"
              @mouseleave="$event.currentTarget.style.background=''">
              <td>{{ mem.memId }}</td>
              <td>{{ mem.memName }}</td>
              <td>{{ mem.deptName }}</td>
              <td>{{ mem.memEmail }}</td>
              <td>{{ mem.memTel }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <template #footer>
      <div style="padding:0 4px;">
        <button style="height:32px;padding:0 16px;border:1px solid #D1D5DB;border-radius:6px;font-size:12.5px;color:#6B7280;background:white;cursor:pointer;" @click="data.visibleInspectors = false">닫기</button>
      </div>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleBuilding" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-autocomplete v-model="data.popBdName" :fetch-suggestions="buildingSearch" clearable class="inline-input w-50"
        value-key="bdName" placeholder="업체명/건물명" @clear="clearBuilding" @select="handleBuildingSelect"
        style="width: 300px" />
    </div>
    <el-table :data="data.buildingList" highlight-current-row border :height="height(170)" ref="listRef"
      style="height: 600px">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button v-if="scope.row.cntrStatName != '진행'" size="small" class="filter-item" type="success"
            @click="selBuilding(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="bdName" label="건물명" header-align="center" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" header-align="center" align="left" width="80" />
      <el-table-column label="주소" header-align="center" align="left">
        <template #default="scope">
          {{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }}
        </template>
      </el-table-column>
      <el-table-column prop="custCompany.compName" label="고객명" header-align="center" align="left" width="120" />
      <el-table-column prop="custCompany.bizNo" label="사업자번호" header-align="center" align="left" width="100" :formatter="bizFmt" />
      <el-table-column prop="custCompany.ceoName" label="대표자명" header-align="center" align="left" width="80" />
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleBuilding = false">닫기</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="data.visibleComp" width="800px">
    <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
      <el-autocomplete v-model="data.popCompName" :fetch-suggestions="compSearch" clearable class="inline-input w-50"
        value-key="compName" placeholder="업체명/건물명" @clear="clearCompany" @select="handleCustCompSelect"
        style="width: 300px" />
    </div>
    <el-table :data="data.customerList" highlight-current-row border :height="height(170)" ref="listRef"
      style="height: 600px">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button size="small" class="filter-item" type="success" @click="selCustCompany(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="compName" label="고객명" header-align="center" align="left" width="180" />
      <el-table-column prop="bizNo" label="사업자번호" header-align="center" align="left" width="120" :formatter="bizFmt" />
      <el-table-column prop="ceoName" label="대표자명" header-align="center" align="left" width="80" />
      <el-table-column label="소속건물" align="left" header-align="center" min-width="200">
        <template #default="scope">
          <div v-for="bd in scope.row.buildingList">{{ bd.bdName }}</div>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleComp = false">닫기</el-button>
    </template>
  </el-dialog>

</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, computed, watch, nextTick } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { canShowWriteControls, resolveTabState, isPlanLocked, type TabCtx } from '~/access/menuRules'
import { User, Customer, Building, Company, Customercompanylist, Companylist, Department, Billinglist } from '~/models'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import type { UploadProps } from 'element-plus'
import Extra from '~/models/extra'
import moment from 'moment'

const bizFmt = (_r: any, _c: any, v: any) => util.formatBizNo(v)
const telFmt = (_r: any, _c: any, v: any) => util.formatTel(v)

const { width, height } = size()

const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))

// 점검대상관리 내부 탭 권한 (compType + planType + billing_enabled)
const tabCtx = computed<TabCtx>(() => ({
  memType: store.getters['getUser']?.memType,
  headFlag: store.getters['getUser']?.headFlag,
  salesFlag: store.getters['getUser']?.salesFlag,
  compType: store.getters['getCompany']?.compType,
  planType: store.getters['getCompany']?.planType,
  billingEnabled: data?.item?.custCompany?.billingEnabled,  // 고객사 청구사용 여부
}))
const tabState  = (tab: string) => resolveTabState(tabCtx.value, tab)
const tabHidden = (tab: string) => tabState(tab) === 'hidden'
const tabLocked = (tab: string) => tabState(tab) === 'locked'
// PRO 이상 여부 (계약/청구관리 기능 = PRO. 관리형태 '기타'는 PRO 전용)
const isPro = computed(() => !isPlanLocked(tabCtx.value.planType, 'ManagementCustomer'))

// 건물관리자 복수등록 (A안, 최대 3명) — 표시 인원수
const mgrCount = ref(1)
const initMgrCount = () => {
  const b: any = data.item?.building || {}
  if (b.bdManager3 || b.bdManager3Tel || b.bdManager3Email) return 3
  if (b.bdManager2 || b.bdManager2Tel || b.bdManager2Email) return 2
  return 1
}
const addMgr = () => { if (mgrCount.value < 3) mgrCount.value++ }
const removeLastMgr = () => {
  const b: any = data.item?.building
  if (!b) return
  if (mgrCount.value === 3) { b.bdManager3 = ''; b.bdManager3Tel = ''; b.bdManager3Email = '' }
  else if (mgrCount.value === 2) { b.bdManager2 = ''; b.bdManager2Tel = ''; b.bdManager2Email = '' }
  if (mgrCount.value > 1) mgrCount.value--
}
// 다른 건물 선택 시 표시 인원수 재계산
watch(() => data.item?.building?.bdSeq, () => { mgrCount.value = initMgrCount() }, { immediate: true })

// 안전관리 사용여부(service_status) 변경
// 안전관리 사용여부: 건물 기본정보의 일부 → 화면(폼) 상태만 변경하고
// 실제 반영은 [저장] 버튼 클릭 시 다른 정보와 함께 처리한다. (즉시저장/팝업 없음)
const changeServiceStatus = (v: string) => {
  const bd: any = data.item?.building
  if (!bd) return
  bd.serviceStatus = v
}

const headers = {
  Authorization: 'Bearer ' + store.state.token,
}

const model = Customer;

const item = {
  cntrSeq: 0,
  number: 0,
  // type: Customer.type.outsourcing,
  // checkdate: 1,  //점검일 사용 안함. 
  // checkMemSeq: 0,
  // checkMemName: '',
  // checkMemTel: '',
  // checkMemEmail: '',
  preCompCntrNo: '',
  cntrSdate: null,
  cntrEdate: null,
  supplyPrice: null,
  vat: null,
  totalPrice: 0,
  amountDirectInput: false,
  cntrType: '',
  billDate: 1,
  taxMemSync: false,
  custBdSync: false,  //건물정보가 고객정보와 동일 여부. 
  rcvSync: false,
  taxMemSyncFlag: '02',
  taxMemName: '',
  taxMemTel: '',
  taxMemEmail: '',
  billType: '02',
  cntrStat: '01',
  compSeq: 0,
  bdSeq: 0,
  user: 0,
  vatFlag: '01',
  oldVatFlag: '',
  dueMonth: '01',
  dueDate: null,
  custCompany: {
    compSeq: 0,
    compName: '',
  },
  checkMember: {
    memSeq: 0,
    memName: '',
    memTel: '',
    memEmail: '',
  },
  subMember: {
    memSeq: 0,
    memName: '',
    memTel: '',
    memEmail: '',
  },
  building: {
    bdSeq: null,
    bdName: '',
    bdBizAddr: '',
    bdBizAddrDtl: '',
    kepcoNo: '',
    kescoNo: '',
    taxItemType: '01',
    taxItemName: '',
    taxItemRemark: '',
  },
  files: [],
  fileList: [],
  // extra: {
  //   building: {
  //     id: null,
  //   },
  //   company: {
  //     id: 0,
  //   },
  // },
}

interface companyModel {
  compSeq: number,
  compName: string,
}

const user = {
  memSeq: 0,
  memId: '',
  memPwd: '',
  memName: '',
  memEmail: '',
  memTel: '',
  level: 1,
  approval: 1,
  rejectreason: '',
  // status: 1,
  memStat: '01',
  compSeq: 0,
  department: 0,
  date: '',
  page: {
    pageNo: 1,
    pageSize: 50,
    totalCnt: 0,
  },
}

const company = {
  compSeq: 0,
  compName: '',
  bizNo: '',
  ceoName: '',
  compZipcode: '',
  compAddr: '',
  compAddrDtl: '',
  compType: '02',
  compTel: '',
  compEmail: ''
}

const building = reactive({
  visible: false,
  check: false,
  checkpost: false,
  bdSeq: 0,
  bdName: '',
  bdBizNo: '',
  bdCeoName: '',
  bdManager: '',
  bdManagerTel: '',
  bdManagerEmail: '',
  bdAddr: '',
  bdAddrDtl: '',
  bdZipcode: '',
  rcvZipcode: '',
  rcvAddr: '',
  rcvAddrDtl: '',
  rcvName: '',
  rcvTel: '',
  items: [],
})

const external = reactive({
  type: 1,
  filename: '',
  originalfilename: '',
  upload: `${import.meta.env.VITE_REPORT_URL}/api/upload/index`,
  files: [],
})

const detailTab = ref('building')
let suppressAutoOpen = false   // 저장 후 첫 행 자동오픈 억제 (현재 계약/탭 유지용)

const data = reactive({
  session: {
    level: 0,
    company: 0,
  },
  page: {
    pageNo: 1,
    pageSize: 50,
  },
  company: {},
  id: 0,
  mode: 'normal',
  items: [],
  total: 0,
  popCompName: '',
  popBdName: '',
  // page: 1,
  // pagesize: 50,
  item: util.clone(item),
  visible: false, //
  single: false,  //계약 단건 등록 창
  detail: false,  //계약 종합관리 창
  dialog_company: false, //
  multi: false,
  visibleFacility: false,
  visibleBusiness: false,
  visibleInspector: false,
  visibleInspectors: false,
  visibleComp: false,
  visibleBuilding: false,
  search: {
    name: '',
    compCntrNo: null,
    company: {},
    building: {
      bdName: null,
    },
    custCompany: {
      compName: null,
      compSeq: null,
    },
    billType: '',
    cntrType: null,
    cntrStat: '',
    vatFlag: '',
    checkMemName: '',
    salesMemName: '',
    type: 0,
    startdate: '',
    status: 1,
    enddate: '',
    page: {}
  },
  summary: {
    useCnt: 0,
    cancelCnt: 0,
    totalPrice: 0,
    totalWeight: 0,
  },
  customerList: [],
  // companys: [],
  // users: [],
  contractList: [],
  memberList: [],
  buildingList: [],
  allBuildingList: [],
  allCustomerList: [],
  business: {
    items: [],
    total: 0,
  },
  departments: [],
  inspector: 0,
  dummyInspector: util.clone(user),
  member: util.clone(user),
  inspectors: [],
  inspectorTotal: 0,
  inspectorpage: 1,
  inspectorpagesize: 20,
  memRoleType: null,
  // member: {
  //   memName: '',
  //   memId: '',
  //   page: {
  //     pageNo: 1,
  //     pageSize: 20,
  //     totSize: 0,
  //   }
  // },
  types: [
    { id: 0, name: ' ' },
    { id: 1, name: '직영' },
    { id: 2, name: '위탁관리' },
  ],
  statuss: [
    { id: '', name: '계약상태' },
    { id: '01', name: '진행' },
    { id: '02', name: '종료' },
  ],
  billingtypes: [
    { id: '', name: '청구방법' },
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  vatFlags: [
    { id: '', name: '과세유형' },
    { id: '01', name: '과세' },
    { id: '02', name: '비과세' },
    { id: '03', name: '소매매출' },
  ],
  dueMonths: [
    { id: '', name: '선택' },
    { id: '01', name: '당월' },
    { id: '02', name: '차월' },
  ],
  dueDates: [
    { id: '', name: '선택' },
    { id: '1', name: '1' },
    { id: '2', name: '2' },
    { id: '3', name: '3' },
    { id: '4', name: '4' },
    { id: '5', name: '5' },
    { id: '6', name: '6' },
    { id: '7', name: '7' },
    { id: '8', name: '8' },
    { id: '9', name: '9' },
    { id: '10', name: '10' },
    { id: '11', name: '11' },
    { id: '12', name: '12' },
    { id: '13', name: '13' },
    { id: '14', name: '14' },
    { id: '15', name: '15' },
    { id: '16', name: '16' },
    { id: '17', name: '17' },
    { id: '18', name: '18' },
    { id: '19', name: '19' },
    { id: '20', name: '20' },
    { id: '21', name: '21' },
    { id: '22', name: '22' },
    { id: '23', name: '23' },
    { id: '24', name: '24' },
    { id: '25', name: '25' },
    { id: '26', name: '26' },
    { id: '27', name: '27' },
    { id: '28', name: '28' },
    { id: '29', name: '29' },
    { id: '30', name: '30' },
    { id: '31', name: '31' },
  ],
  building: {
    bdBizNo: '',
  },
  inspectorchange: false,
  isDragging: false,
})

const ensureTaxItemType = (target: any) => {
  if (!target) {
    return
  }
  if (util.isEmpty(target.taxItemType)) {
    target.taxItemType = util.isEmpty(target.taxItemName) ? '01' : '02'
  }
}

watch(
  () => data.item.building,
  (building) => {
    ensureTaxItemType(building)
  },
  { immediate: true }
)

watch(
  () => data.item.building?.taxItemType,
  (type) => {
    if ((type || '01') === '01' && data.item.building) {
      data.item.building.taxItemName = ''
    }
  },
  { immediate: true }
)

watch(
  () => data.item.building?.taxItemName,
  (name) => {
    if ((data.item.building?.taxItemType || '01') === '01' && !util.isEmpty(name) && data.item.building) {
      data.item.building.taxItemName = ''
    }
  }
)

const handleEnterKey = async (event) => {
  if (event.target) {
    // console.log("## blue 후 검색");
    event.target.blur();
    await clickSearch();
  }
}

async function clickSearch() {
  await getItems(true)
}

function resetSearch() {
  data.search.custCompany = { compName: '' }
  data.search.building = { bdName: '' }
  data.search.compCntrNo = ''
  data.search.checkMemName = ''
  data.search.salesMemName = ''
  data.search.billType = ''
  data.search.billTypes = ''
  data.search.cntrStat = ''
  data.search.vatFlag = ''
  data.search.vatFlags = ''
  data.search.billFlag = ''
  billSet.clear(); billSet.add('')
  vatSet.clear();  vatSet.add('')
  clickSearch()
}

function clickInspectorSearch() {
  searchMember(true)
}

async function initData() {
  let res = await Customer.init()
  // console.log(res)
  let result = res.result;
  if (result.code === 1) {
    data.company = res.company;
    data.summary = res.summary;
    data.memberList = res.memberList;

    data.memberList = [{ memSeq: 0, memName: '' }, ...res.memberList]

    const customerList = res.customerList;

    //고객목록 생성 및 가나다순 정렬 -> 동일 고객을 그루핑하고 하위에 buildingList를 담음
    data.allCustomerList = customerList.reduce((result, company) => {
      const compSeq = company.compSeq;
      if (!result[compSeq]) {
        result[compSeq] = { company, buildingList: [] };
      }
      result[compSeq] = { ...company, buildingList: result[compSeq].buildingList };

      result[compSeq].buildingList.push(company.building);

      return result;
    }, {});

    data.allCustomerList = Object.values(data.allCustomerList);
    data.allCustomerList = data.allCustomerList.sort((a, b) => a.compName.localeCompare(b.compName));
    //리스트를 건물 중심으로 재설정, 가나다순 정렬
    // data.buildingList = customerList.filter(company => !util.isEmpty(company.building)).sort((a, b) => a.building.bdName?.localeCompare(b.building.bdName));
    data.allBuildingList = customerList.map(({ building, ...companyRest }) => ({
      ...building,
      custCompany: { ...companyRest }
    })).sort((a, b) => a.bdName?.localeCompare(b.bdName));

    data.customerList = util.clone(data.allCustomerList);
    data.buildingList = util.clone(data.allBuildingList);
    //console.log(data.item.buildingList)
    // console.log(data.customerList)
    // console.log(data.buildingList)

  }
}

//계약목록 가져오기
async function getItems(reset: boolean) {
  console.log("###### dddd");
  if (isFetchingItems.value) {
    return
  }

  if (reset !== true) {
    if (data.total > 0 && data.items.length >= data.total) {
      return
    }

    const wrapEl = getTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      const atBottom = scrollHeight <= Math.ceil(scrollTop + clientHeight)
      if (!atBottom) {
        return
      }
      if (lastInfiniteTriggerScrollTop.value === scrollTop) {
        return
      }
      lastInfiniteTriggerScrollTop.value = scrollTop
    }
  } else {
    lastInfiniteTriggerScrollTop.value = null
  }

  isFetchingItems.value = true
  try {
    if (reset == true) {
      data.page.pageNo = 1
      data.items = []
      initData();
    } else {
      if (data.total < data.page.pageSize) {
        // console.log("total < pageSize")
        return;
      }
    }

    data.search.page = data.page
    let res = await model.listContractAndBuilding(data.search)
    // console.log(res);
    let result = res.result;
    if (result.code != 1) {
      util.alert(result.msg)
      return;
    }

    const contractList = res.contractList;
    let items = []
    const page = res.page;
    data.page = page;


    for (let i = 0; i < contractList.length; i++) {
      let item = contractList[i]

      item.index = (data.page.pageNo - 1) * data.page.pageSize + i
      items.push(item)

      // data.items.push(item)
    }

    // data.total = res.total
    // data.items = data.items.concat(items)
    if (reset === true || data.page.pageNo === 1) {
      data.items = items
    } else {
      data.items.push(...items)
    }
    // console.log(data.items);

    if(page.totalCnt > 0 && !suppressAutoOpen) {
      clickUpdate(data.items[0], 0);
    }

    if (page.pageNo === 1 || page.totalCnt > 0) {
      // console.log(`${page.pageNo} ${page.totalCnt}`);
      data.total = page.totalCnt;
    }

    data.page.pageNo++
  } finally {
    isFetchingItems.value = false
  }
}

/**
 * 계약관련 업무파일 업로드
 */
async function clickFileUpload() {
  console.log(data.item.files)
  if (util.isEmpty(data.item.files)) {
    util.alert("파일을 선택해주세요.");
    return;
  }
  util.loading(true);

  //let filenames = external.files.map(item => item.response.filename)
  // await Extra.external(external.type, filenames)
  const uploadParam = {
    fileList: data.item.files,
    cntrSeq: data.item.cntrSeq,
    bdSeq: data.item.bdSeq,
    fileCate: uploadCate.value,
    custShare: uploadShare.value ? 'Y' : 'N',
  };
  console.log(uploadParam);
  const res = await Extra.fileUpload(uploadParam);
  const result = res.result;
  util.loading(false);
  if (util.isEmpty(res)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.");
    return;
  } else if (result.code != 1) {
    util.alert(result.msg);
    return;
  } else {
    util.alert("저장되었습니다.");
    await listCompFile();
  }

  data.item.files = [];
}

//파일 다운로드
async function download(fileSeq: number) {
  // location.href= import.meta.env.VITE_API_URL + "/api/v1/download/file/" + fileSeq;
  window.open(import.meta.env.VITE_API_URL + "/api/v1/download/file/" + fileSeq, "_blank");
}

async function deleteCompFile() {
  const seqs = delRef.value.map(item => item.fileSeq);
  if (util.isEmpty(seqs)) {
    util.alert("선택된 파일이 없습니다.");
    return;
  }
  if (confirm("삭제하시겠습니까?")) {
    util.loading(true);
    const res = await Extra.deleteCompFile(seqs.join(','));
    const result = res.result;
    util.loading(false);
    if (util.checkResponse(res)) {
      //화면 목록에서 빼기
      const fileList = data.item.fileList.filter(item => !seqs.includes(item.fileSeq));
      data.item.fileList = fileList;

      util.alert("삭제되었습니다.");
    }
  }

  // util.loading(true);
  // const res = await Extra.deleteCompFile(seqs.join(','));
  // const result = res.result;
  // util.loading(false);
  // if(util.checkResponse(res)) {
  //   //화면 목록에서 빼기

  //   util.alert("삭제되었습니다.");
  // }
}

/**
 * 업체 목록 다이얼로그 보이기
 */
function showCustomerList() {
  // console.log(data.customerList);
  data.customerList = util.clone(data.allCustomerList);
  data.popCompName = '';
  data.visibleComp = true;
}
function showBuildingList() {
  data.buildingList = util.clone(data.allBuildingList);
  data.popBdName = '';
  data.visibleBuilding = true;
}

async function searchCompany(reset: boolean) {

}

/**
 * 선택된 건물정보 반영
 * @param bdSeq 
 */
async function selBuilding(building: any) {
  //console.log(bdSeq);
  // const res = await Building.get(bdSeq);
  // console.log(res)
  // if(util.checkResponse(res)) {
  //     data.item.building = util.clone(res.building);
  // }
  data.item.building = util.clone(building);
  data.visibleBuilding = false;
}

/**
 * 계약 다이얼로그에 선택된 고객업체정보 반영
 */
async function selCustCompany(company: any) {
  // const res = await Company.get(compSeq);
  // console.log(res)
  // if(util.checkResponse(res)) {
  //     data.item.custCompany = util.clone(res.company);
  //     console.log(data.item.custCompany);
  // }
  // console.log(company)
  data.item.custCompany = util.clone(company);
  data.visibleComp = false;
}

/**
 * 점검자/2nd/영업자 삭제
 * @param type 
 */
async function reset(type: string) {
  switch (type) {
    case "check":
      data.item.checkMember.memSeq = '';
      data.item.checkMember.memName = '';
      break;
    case "sub":
      data.item.subMember.memSeq = '';
      data.item.subMember.memName = '';
      break;
    case "sales":
      data.item.salesMemSeq = '';
      data.item.salesMemName = '';
      break;
    case "custCompany":
      data.item.custCompany = {};
      break;
    case "building":
      data.item.building = {};
      data.item.taxMemName = '';
      data.item.taxMemTel = '';
      data.item.taxMemEmail = '';
      break;
  }
}


const clickExcel = () => {
  let url = `/api/v1/download/contract/excel?${util.objectToQueryString(data.search)}`
  let filename = `건물계약목록-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}

async function checkCompCntrNo() {
  // console.log(data.item.preCompCntrNo);
  const res = await model.selectContractByCompCntrNo(data.item.compCntrNo);
  if (util.checkResponse(res)) {
    if (!util.isEmpty(res.contract)) {
      util.alert("이미 존재하는 고객번호입니다.");
      data.item.compCntrNo = data.item.preCompCntrNo;
      return;
    }
  }
}

async function selectCustomer() {
  const res = await Customercompanylist.selectCustomer({
    compSeq: data.item.custCompany.compSeq
  })
  // console.log(res)
  const result = res.result
  if (result.code != 1) {
    alert(result.msg)
    return
  }
  const customer = res.customer
  data.item.custCompany = customer
  // console.log(customer.buildingList)
  // data.item.building.items = customer.buildingList
  // data.buildingList = customer.buildingList.filter((b) => {return b.cntrStat === '00'})
  data.buildingList = customer.buildingList

}

/**
 * 사업자번호 중복체크
 */
const checkCustBizNo = async () => {
  const bizNo = data.item.custCompany.bizNo
  if (util.isEmpty(bizNo) || util.isEmpty(bizNo.trim().replaceAll("-", ""))) {
    util.alert("사업자번호를 입력하세요.")
    return
  }
  const res = await Customercompanylist.listCustomer({ bizNo });
  // console.log(res)
  const result = res.result
  if (util.checkResult(result)) {
    if (res.customerList.length > 0) {
      util.alert("중복된 사업자번호입니다.")
      data.item.custCompany.bizNo = ""
      return
    }
  }

}

/**
 * 고객목록에서 고객명 또는 건물명으로 검색
 */
const compSearch = (str: string, callback: any) => {
  const result = str ? data.allCustomerList.filter(compSearchFilter(str)) : data.allCustomerList
  // console.log(callback);
  callback(result)
}
const compSearchFilter = (queryString: string) => {
  return (comp: any) => {
    let isOk = comp.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    if (!isOk) {
      comp.buildingList.forEach((b) => {
        if (b.bdName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0) {
          isOk = true;
        }
      })
    }
    return isOk;
  }
}
//등록창에서 검색된 업체 선택 이벤트 발생시 처리
const handleCustCompSelect = (company: any) => {
  // console.log("@@handleCustCompSelect::" + company)
  data.customerList = util.clone(data.allCustomerList.filter((b) => b.compSeq === company.compSeq));
  //selectCustomer()
}

const buildingSearch = (str: string, callback: any) => {
  const result = str ? data.allBuildingList.filter(buildingSearchFilter(str)) : data.allBuildingList
  callback(result)
}
const buildingSearchFilter = (queryString: string) => {
  return (bd: any) => {
    // console.log(bd);
    let isOk = bd.bdName?.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    if (!isOk) {
      isOk = bd.custCompany.compName.toLowerCase().indexOf(queryString.toLowerCase()) >= 0;
    }
    return isOk;
  }
}
//등록창에서 검색된 업체 선택 이벤트 발생시 처리
const handleBuildingSelect = (bd: any) => {
  console.log(bd);
  data.buildingList = util.clone(data.allBuildingList.filter((b) => b.bdSeq === bd.bdSeq));

  //console.log(data.item.buildingList);
  // data.item.custCompany = company
  //selectCustomer()
}


//등록창 검색에서 업체 삭제시 이벤트
const clearCompany = () => {
  data.item.custCompany = util.clone(item.custCompany);
}
const clearBuilding = () => {
  data.item.building = util.clone(item.building);
}

/**
 * 영업자별 건물 계약 목록
 * @param salesMemSeq 
 */
async function getBusiness(salesMemSeq: number) {
  console.log("영업자 클릭 => " + salesMemSeq)
  if (salesMemSeq > 0) {
    const res = await model.getContractList({
      salesMemSeq,
      page: {
        pageSize: -1,
      }
    })
    // let res = await model.find({
    //   company: data.search.company,
    //   // building: data.search.building,
    //   salesuser: salesuser,
    //   orderby: 'cu_id desc',
    // })
    // console.log(res)

    data.business.total = res.page.totalCnt
    data.business.items = res.contractList
  }

}

/**
 * 직원 검색 팝업
 * type -> check: 선임자, sub: 점검자(2nd), sales: 영업자
 * @param reset 
 */
const showMemSearch = async (type: string, reset: boolean) => {
  searchMember(reset)
  data.memRoleType = type;
  data.visibleInspectors = true
}

const searchMember = async (reset: boolean) => {
  if (reset === true) {
    data.member.page = {
      pageNo: 1,
      pageSize: 50,
    }
  }

  const res = await Extra.usersearch({
    memName: data.member.memName,
    memStat: '02',
    page: data.member.page
  })
  console.log(res)
  const result = res.result
  if (util.checkResult(result)) {
    const page = res.page
    const memList = res.memberList

    if (reset === true || page.pageNo === 1) {
      data.memberList = memList;
    } else {
      data.memberList.push(...memList);
    }

    data.member.page.pageNo++
    data.member.page.totalCnt = page.totalCnt
  }
  // data.member.page = {
  //   totCou
  // }
}

async function clickSingle() {
  console.log("@@clickSingle")
  console.log(item)
  data.item = util.clone(item)

  // data.buildings = [{ bdSeq: 0, bdName: ' ' }]
  detailTab.value = 'building'
  data.detail = true
  // data.detail = true;
  // data.visible= false
  data.visible = false
  // data.dialog_company = false
}

/**
 * 테이블 row 클릭시 계약상세 또는 담당자 레이어 팝업
 * @param item 계약데이터
 * @param index row정보
 */
async function clickUpdate(item: any, index: any) {
  console.log(item)
  // console.log(index.no)
  if (index == null) {
    return
  }
  const no = index.no
  const label = index.label
  console.log(no + ", " + label)

  if (no == 0 || label === "설비현황") {
    return
  }

  if (label == "영업자명") {
    util.loading(true)
    getBusiness(item.salesMemSeq)
    util.loading(false)
    data.visibleBusiness = true
    return
  }

  if (label == "점검자명") {
    data.item = util.clone(item)

    data.inspectorchange = false
    data.inspector = item.checkMember
    data.visibleInspector = true
    return
  }
  if (listRef.value && item) {
    listRef.value.setCurrentRow(item);
  }
  selectedRowIndex.value = item.id;
  console.log("##clickupdate.index::", index);
  // 계약 상세정보 조회
  let res = await model.selectContract(item.cntrSeq, item.bdSeq);

  if (util.checkResponse(res)) {
    let contract = res.contract;
    console.log(contract);
    if(util.isEmpty(contract.custCompany)) {
      contract.custCompany = {};
    }
    if(util.isEmpty(contract.checkMember)) {
      contract.checkMember = {};
    }
    // 표시 표준화: 사업자번호/전화 포맷 — 반응성 타이밍 회피 위해 할당 전에 plain object에 적용
    if (contract.custCompany) {
      if (contract.custCompany.bizNo) contract.custCompany.bizNo = util.formatBizNo(contract.custCompany.bizNo)
      if (contract.custCompany.compTel) contract.custCompany.compTel = util.formatTel(contract.custCompany.compTel)
    }
    if (contract.building) {
      if (contract.building.bdBizNo) contract.building.bdBizNo = util.formatBizNo(contract.building.bdBizNo)
      if (contract.building.bdManagerTel) contract.building.bdManagerTel = util.formatTel(contract.building.bdManagerTel)
      if (contract.building.rcvTel) contract.building.rcvTel = util.formatTel(contract.building.rcvTel)
    }
    if (contract.taxMemTel) contract.taxMemTel = util.formatTel(contract.taxMemTel)
    data.item = contract;
    // 건물관리자 복수: 상세 로드 시 표시 인원수 재계산 (제2/제3 값 있으면 펼침)
    mgrCount.value = initMgrCount()
    // 목록 행의 안전관리 사용여부(service_status)를 상세로 전달 (토글 초기값)
    if (data.item.building && item) {
      data.item.building.serviceStatus = item.serviceStatus ?? item.building?.serviceStatus ?? data.item.building.serviceStatus ?? '01'
    }
    console.log(data.item);
  }
  if(!util.isEmpty(item.cntrSeq)) {
    await listCompFile();
  }

  data.item.preCompCntrNo = data.item.compCntrNo;
  if(!util.isEmpty(item.checkMemSeq)) {
    res = await User.get(item.checkMemSeq)
    const result = res.result
    if (util.isEmpty(result)) {
      util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
      return
    } else if (result.code != 1) {
      util.alert(result.msg)
      return
    }
    const member = res.member
    if (member != null) {
      data.inspect = member
    } else {
      data.inspect = util.clone(user)
    }
  } else {
    data.inspect = util.clone(user);
  }
  
  if (data.item.taxMemSyncFlag === "01") {
    data.item.taxMemSync = true;
  } else {
    data.item.taxMemSync = false;
  }
  console.log(res)

  // data.single = true
  detailTab.value = 'building'
  data.detail = true
}

const getRowClassName = ({ row }) => {
  console.log("getRowClassName.row.id::", row.id);
  // return util.isEmpty(row) ? '' : row.id == selectedRowIndex.value ? 'selected-row' : ''
}

//클릭시 정렬
const handleSortChange = ({ prop, order }) => {
  console.log("@@handleSortChange::", prop, order);
  console.log(util.toSnakeCase(prop));
  // let orderType = util.toSnakeCase(prop);
  let orderType = prop;
  switch(orderType) {
    case "compCntrNo":
      orderType = "ct.comp_cntr_no";
      break;
    case "custCompany.compName":
      orderType = "cu.comp_name";
      break;
    case "building.bdName":
      orderType = "b.bd_name";
      break;
    case "cntrStatName":
      orderType = "ct.cntr_stat";
      break;
    case "billType":
      orderType = "ct.bill_type";
      break;
    case "billDate":
      orderType = "ct.bill_date";
      break;
    case "dueDate":
      orderType = "ct.due_month||ct.due_date";
      break;
    case "checkMemName":
      orderType = "cm.mem_name";
      break;
    case "salesMemName":
      orderType = "ct.sales_mem_name";
      break;
  }
  let orderBy = order === 'ascending' ? 'asc' : 'desc';
  data.page.orderType = orderType;
  data.page.orderBy = orderBy;

  console.log(orderType, orderBy);
  if(util.isEmpty(orderType)) {
    util.alert("정렬할 컬럼을 선택하세요.");
    return;
  }
  getItems(true);
};

//계약 관련 파일목록 조회
async function listCompFile() {
  const res = await Extra.listCompFile({
    cntrSeq: data.item.cntrSeq,
    page: {
      pageSize: -1,
    }
  });
  console.log(res)
  if (util.checkResponse(res)) {
    data.item.fileList = res.fileList;
  }
}


function clickInspector() {
  searchMember(true)
  data.visibleInspectors = true
}

//화면 로딩시 계약 요약정보와 건물계약 리스트 불러옴
onMounted(async () => {
  data.session = store.getters['getUser']
  if (leftPaneRef.value) {
    leftPaneRef.value.style.flexBasis = '440px'  // 좌측 리스트 기본폭 축소 → 우측 상세를 넓게(2열 카드 확보)
    leftPaneRef.value.style.flexGrow = '0'
    leftPaneRef.value.style.flexShrink = '1'  // 창 좁아지면 좌측 리스트가 먼저 줄어들도록(우측 상세 최소너비 보장)
  }

  util.loading(true)
  await getItems(true)
  data.visible = false
  util.loading(false)

  nextTick(() => { initHScroll() })
});
onUnmounted(() => {
  document.removeEventListener('mousemove', doDrag)
  document.removeEventListener('mouseup', stopDrag)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
})

function clickCancel() {
  data.detail = false;
  data.single = false
  data.multi = false
  data.visible = false
  data.dialog_company = false
}

function closeCustCompDialog() {
  data.dialog_company = false
}

function clickCancelInspector() {
  data.member = util.clone(user)
  data.visibleInspector = false
}

const listRef = ref<InstanceType<typeof ElTable>>()
const businessListRef = ref<InstanceType<typeof ElTable>>()

// ─── 미러 가로 스크롤바 ───
const hScrollRef = ref<HTMLElement | null>(null)
const hScrollInnerRef = ref<HTMLElement | null>(null)
let tableBodyEl: HTMLElement | null = null
let hScrollSyncing = false

function initHScroll() {
  const el = (listRef.value as any)?.$el as HTMLElement
  if (!el || !hScrollRef.value || !hScrollInnerRef.value) return
  tableBodyEl = el.querySelector('.el-scrollbar__wrap') as HTMLElement
  if (!tableBodyEl) return
  const inner = el.querySelector('.el-table__body') as HTMLElement
  if (inner) hScrollInnerRef.value.style.width = inner.scrollWidth + 'px'
  tableBodyEl.addEventListener('scroll', () => {
    if (!hScrollSyncing && hScrollRef.value) {
      hScrollSyncing = true
      hScrollRef.value.scrollLeft = tableBodyEl!.scrollLeft
      hScrollSyncing = false
    }
  })
}

function onHScroll() {
  if (!hScrollSyncing && tableBodyEl && hScrollRef.value) {
    hScrollSyncing = true
    tableBodyEl.scrollLeft = hScrollRef.value.scrollLeft
    hScrollSyncing = false
  }
}

// ─── 점검자/영업자 autocomplete ───
async function fetchCheckMem(query: string, callback: (results: any[]) => void) {
  try {
    const res = await Extra.usersearch({ memName: query?.trim() ?? '', memStat: '02', page: { pageNo: 1, pageSize: 50 } })
    callback((res?.memberList ?? []).map((m: any) => ({ value: m.memName, mem: m })))
  } catch { callback([]) }
}

async function fetchSalesMem(query: string, callback: (results: any[]) => void) {
  try {
    const res = await Extra.usersearch({ memName: query?.trim() ?? '', memStat: '02', page: { pageNo: 1, pageSize: 50 } })
    callback((res?.memberList ?? []).map((m: any) => ({ value: m.memName, mem: m })))
  } catch { callback([]) }
}

function isExpiringSoon(dateStr: string): boolean {
  if (!dateStr || dateStr === '' || dateStr === '0000-00-00' || dateStr === '1000-01-01') return false
  let normalized = dateStr
  if (dateStr.length === 8 && !dateStr.includes('-')) {
    normalized = `${dateStr.substring(0,4)}-${dateStr.substring(4,6)}-${dateStr.substring(6,8)}`
  } else if (dateStr.includes('.')) {
    normalized = dateStr.replaceAll('.', '-')
  }
  const end = new Date(normalized)
  if (isNaN(end.getTime())) return false
  const twoMonthsLater = new Date()
  twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2)
  return end <= twoMonthsLater
}
const isFetchingItems = ref(false)
const filterOpen = ref(false)
// 조회필터 접기/펼치기 (데스크탑 포함) — localStorage로 상태 유지
const filterCollapsed = ref(localStorage.getItem('ct_filter_collapsed') === '1')
const toggleFilter = () => {
  filterCollapsed.value = !filterCollapsed.value
  localStorage.setItem('ct_filter_collapsed', filterCollapsed.value ? '1' : '0')
}
// 리스트 접기 (상세 작업 시 좌측 숨겨 상세를 넓게) — localStorage 유지
const listCollapsed = ref(localStorage.getItem('ct_list_collapsed') === '1')
const toggleList = () => {
  listCollapsed.value = !listCollapsed.value
  localStorage.setItem('ct_list_collapsed', listCollapsed.value ? '1' : '0')
}

// 계산서/수신처 카드 노출 조건 (청구형태 = billType: 01지로 02계산서 03카드 04CMS 05현금)
// 계산서 정보: 청구형태=계산서(02) 또는 계산서발행=발행(taxFlag 01) 일 때만
const showTaxCard = computed(() => data.item.billType === '02' || data.item.taxFlag === '01')
// 수신처 정보(지로 발행용): 청구형태=지로(01) 일 때만
const showRcvCard = computed(() => data.item.billType === '01')

// 기능별 필수표시(*) 조건 — 저장 검증 조건과 동일하게 (신규 계약 등록 + 금액 입력 시에만 계약/청구 필수)
const reqBilling = computed(() => (!data.item.cntrSeq || data.item.cntrSeq === 0) && !util.isEmpty(data.item.supplyPrice))
const reqTaxIssue = computed(() => reqBilling.value && showTaxCard.value)   // 계산서 정보 노출 시(계산서/발행)
const reqGiro = computed(() => reqBilling.value && showRcvCard.value)        // 수신처 정보 노출 시(지로)
const reqCms = computed(() => reqBilling.value && data.item.billType === '04')        // CMS 청구 시

// ─── 청구내역: 월별 청구·수금 이력 (읽기 전용, 기존 bill/list 재사용) ───
const billMonths = ref<any[]>([])
const billLoaded = ref(false)

const fetchBillHistory = async (cntrSeq: any) => {
  billMonths.value = []; billLoaded.value = false
  if (util.isEmpty(cntrSeq) || cntrSeq === 0) return
  try {
    const res: any = await Billinglist.find({ targetSeq: cntrSeq, billTarget: '01' })
    if (!util.checkResponse(res)) return
    const rows: any[] = res.billList || []
    const arr = rows.map((r: any) => {
      const total = (r.supplyPrice || 0) + (r.vat || 0)
      const paid = (typeof r.curPayMny === 'number') ? r.curPayMny : (r.billPay?.payMny || 0)
      return {
        month: r.billSmonth || '', emonth: r.billEmonth || '',
        billStat: r.billStat, total, paid,
        payDate: r.billPay?.payDate || '',
        full: r.billStat === '10',       // 완납
        part: r.billStat === '02',       // 부분수금
        unpaid: r.billStat === '01',     // 미수
      }
    })
    arr.sort((a, b) => String(b.month).localeCompare(String(a.month)))
    billMonths.value = arr
    billLoaded.value = true
  } catch (e) { /* 읽기 전용 — 실패 시 조용히 무시 */ }
}

// 계약 선택 시 청구이력 갱신
watch(() => data.item?.cntrSeq, (v) => { fetchBillHistory(v) }, { immediate: true })

// 청구내역 상세 — 안내 팝업 (매출현황 이동 안 함)
const showBillHistory = () => {
  util.alert('청구내역 상세는 매출현황 연동 후 제공됩니다.')
}
// ─── 중복선택 필터 버튼 (디자인 시스템 sgToggle 동일 로직) ───
const ALL_BILL = ['01', '02', '03', '04', '05']
const ALL_VAT  = ['01', '02', '03']

// '' = 전체 버튼. 초기에 '' 만 포함 = 전체만 active
const billSet = reactive(new Set<string>(['']))
const vatSet  = reactive(new Set<string>(['']))

function toggleBillType(val: string) {
  const allKeys = ['', ...ALL_BILL]
  if (val === '') {
    const everyOn = allKeys.every(k => billSet.has(k))
    allKeys.forEach(k => billSet.delete(k))
    if (!everyOn) allKeys.forEach(k => billSet.add(k))
  } else {
    if (billSet.has(val)) billSet.delete(val); else billSet.add(val)
    ALL_BILL.every(v => billSet.has(v)) ? billSet.add('') : billSet.delete('')
  }
  const partial = ALL_BILL.filter(v => billSet.has(v))
  data.search.billTypes = (billSet.has('') || partial.length === 0) ? '' : partial.map(v => `'${v}'`).join(',')
  data.search.billType = ''
}

function toggleVatFlag(val: string) {
  const allKeys = ['', ...ALL_VAT]
  if (val === '') {
    const everyOn = allKeys.every(k => vatSet.has(k))
    allKeys.forEach(k => vatSet.delete(k))
    if (!everyOn) allKeys.forEach(k => vatSet.add(k))
  } else {
    if (vatSet.has(val)) vatSet.delete(val); else vatSet.add(val)
    ALL_VAT.every(v => vatSet.has(v)) ? vatSet.add('') : vatSet.delete('')
  }
  const partial = ALL_VAT.filter(v => vatSet.has(v))
  data.search.vatFlags = (vatSet.has('') || partial.length === 0) ? '' : partial.map(v => `'${v}'`).join(',')
  data.search.vatFlag = ''
}
const lastInfiniteTriggerScrollTop = ref<number | null>(null)
const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}
const listSelection = ref([])
const delRef = ref([])  //첨부파일 삭제용 ref

// ─── 첨부파일: 고정슬롯(계약서/선임필증/견적서) + 기타 목록 + 등록 모달 ───
const fixedSlots = [
  { cate: 'CONTRACT', label: '계약서' },
  { cate: 'SENIOR',   label: '선임필증' },
  { cate: 'ESTIMATE', label: '견적서' },
]
// 고정 슬롯 파일 (구분별 최신 1건)
const slotFile = (cate: string) => (data.item.fileList || []).find((f: any) => f.fileCate === cate)
// 기타 문서 목록 (SITE)
const etcFiles = computed(() => (data.item.fileList || []).filter((f: any) => f.fileCate === 'SITE'))

// 기타 목록 선택(전체선택 동작)
const selectedFiles = ref<number[]>([])
const toggleAllFiles = (e: any) => {
  selectedFiles.value = e.target.checked ? etcFiles.value.map((f: any) => f.fileSeq) : []
}
const toggleOneFile = (fileSeq: number) => {
  const i = selectedFiles.value.indexOf(fileSeq)
  if (i >= 0) selectedFiles.value.splice(i, 1)
  else selectedFiles.value.push(fileSeq)
}

// 파일 등록 모달
const fileModal = reactive<{ open: boolean; cate: string; docName: string; share: boolean; files: any[] }>({
  open: false, cate: 'CONTRACT', docName: '', share: false, files: [],
})
const fileModalTitle = computed(() => {
  const s = fixedSlots.find(x => x.cate === fileModal.cate)
  return s ? `${s.label} 등록` : '기타 문서 등록'
})
const openFileModal = (cate: string) => {
  fileModal.cate = cate || 'CONTRACT'
  fileModal.docName = ''
  fileModal.share = false
  fileModal.files = []
  fileModal.open = true
}
const registerFile = async () => {
  if (!fileModal.files.length) { util.alert('파일을 선택해주세요.'); return }
  const isFixed = fileModal.cate !== 'SITE'
  if (isFixed && slotFile(fileModal.cate)) {
    if (!confirm(`${fixedSlots.find(s => s.cate === fileModal.cate)?.label}에 이미 파일이 있습니다. 새 파일로 교체하시겠습니까?`)) return
  }
  util.loading(true)
  const res: any = await Extra.fileUpload({
    fileList: fileModal.files,
    cntrSeq: data.item.cntrSeq,
    bdSeq: data.item.bdSeq,
    fileCate: fileModal.cate,
    custShare: isFixed ? 'Y' : (fileModal.share ? 'Y' : 'N'),
    docName: isFixed ? '' : fileModal.docName,
  })
  util.loading(false)
  if (util.isEmpty(res) || res.result?.code != 1) { util.alert(res?.result?.msg || '오류가 발생했습니다.'); return }
  util.alert('등록되었습니다.')
  fileModal.open = false
  await listCompFile()
}
// 단건 삭제 (고정슬롯 파일 등)
const deleteOneFile = async (fileSeq: number) => {
  if (!confirm('삭제하시겠습니까?')) return
  util.loading(true)
  const res: any = await Extra.deleteCompFile(String(fileSeq))
  util.loading(false)
  if (util.checkResponse(res)) { await listCompFile() }
}
// 기타 선택삭제
const deleteSelectedFiles = async () => {
  if (!selectedFiles.value.length) { util.alert('선택된 파일이 없습니다.'); return }
  if (!confirm('삭제하시겠습니까?')) return
  util.loading(true)
  const res: any = await Extra.deleteCompFile(selectedFiles.value.join(','))
  util.loading(false)
  if (util.checkResponse(res)) { selectedFiles.value = []; await listCompFile() }
}
//좌 우 리사이즈 pane 관련 (stopDrag 까지)
const leftPaneRef = ref(null)
const rightPaneRef = ref(null)
const selectedRowIndex = ref(null)


// 드래그 상태 관리
let dragState = {
  isDragging: false,
  startX: 0,
  startLeftWidth: 0,
  containerWidth: 0
}

const initResize = (event) => {
  if (!leftPaneRef.value || !rightPaneRef.value) {
    console.error("initResize: refs are null")
    return
  }

  // 드래그 시작 상태 저장
  dragState.isDragging = true
  dragState.startX = event.clientX
  dragState.startLeftWidth = leftPaneRef.value.offsetWidth

  // 컨테이너 전체 너비 계산
  const container = leftPaneRef.value.parentElement
  dragState.containerWidth = container.offsetWidth

  // console.log(`initResize: startX=${dragState.startX}, startLeftWidth=${dragState.startLeftWidth}, containerWidth=${dragState.containerWidth}`)

  // 이벤트 리스너 추가
  document.addEventListener('mousemove', doDrag)
  document.addEventListener('mouseup', stopDrag)

  // 기본 동작 방지
  event.preventDefault()

  // 드래그 중 시각적 피드백
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
}

const doDrag = (event) => {
  if (!dragState.isDragging || !leftPaneRef.value || !rightPaneRef.value) {
    return
  }

  // 현재 마우스 위치와 시작 위치의 차이 계산
  const deltaX = event.clientX - dragState.startX
  const newLeftWidth = dragState.startLeftWidth + deltaX

  // 최소/최대 너비 제한
  const minLeftWidth = 200
  const minRightWidth = 760  // 상세(우측) 최소너비 보장
  const resizerWidth = 5
  const maxLeftWidth = dragState.containerWidth - minRightWidth - resizerWidth

  // 제한된 너비 적용
  const constrainedWidth = Math.max(minLeftWidth, Math.min(newLeftWidth, maxLeftWidth))

  // 스타일 적용
  leftPaneRef.value.style.flexBasis = `${constrainedWidth}px`
  leftPaneRef.value.style.flexGrow = '0'
  leftPaneRef.value.style.flexShrink = '1'  // 드래그 너비는 선호값, 창 좁아지면 좌측이 먼저 줄어듦

  // 디버그 로그 (간소화)
  // if (Math.abs(deltaX) % 10 === 0) { // 10px마다 로그 출력
  //   console.log(`doDrag: clientX=${event.clientX}, deltaX=${deltaX}, newWidth=${constrainedWidth}`)
  // }
}

const stopDrag = () => {
  if (!dragState.isDragging) {
    return
  }

  // 드래그 상태 초기화
  dragState.isDragging = false

  // 이벤트 리스너 제거
  document.removeEventListener('mousemove', doDrag)
  document.removeEventListener('mouseup', stopDrag)

  // 스타일 복원
  document.body.style.cursor = ''
  document.body.style.userSelect = ''

  console.log('stopDrag: 드래그 완료')
}
const setCurrent = (row?: User) => {
  listRef.value!.setCurrentRow(row)
}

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
  console.log(val)
  listSelection.value = val
  console.log(listRef.value)
}

const clickSubmitInspector = (val) => {
  console.log("clickSubmitInspector.dummyInspector::")
  console.log(val)
  data.dummyInspector = val
  if (data.dummyInspector == null) {
    return
  }
  console.log(data.dummyInspector)
  // data.item.checkMemName = data.dummyInspector.memName
  // data.item.checkMemSeq = data.dummyInspector.memSeq
  // console.log("checkMemSeq:: " + data.item.checkMemSeq)
  if (data.memRoleType === "sales") {
    data.item.salesMemSeq = data.dummyInspector.memSeq;
    data.item.salesMemName = data.dummyInspector.memName;
  } else if (data.memRoleType === "sub") {
    data.item.subMember = data.dummyInspector;
  } else {
    data.item.checkMember = data.dummyInspector
  }

  data.visibleInspectors = false
  data.inspectorchange = true
  data.dummyInspector = util.clone(user)

}

function clickDeleteMulti() {
  util.confirm('삭제하시겠습니까', async function () {
    util.loading(true)

    for (let i = 0; i < listSelection.value.length; i++) {
      let value = listSelection.value[i]

      let item = {
        id: value.id,
      }

      await model.remove(item)
    }

    //util.info('삭제되었습니다')
    await getItems(true)

    util.loading(false)
  })
}

/**
 * 고객업체 등록/수정 처리
 */
async function saveCompany() {
  let item = util.clone(data.item.custCompany)

  if (item.compName == '') {
    util.alert('고객 사업자명을 입력하세요')
    return
  }

  if (item.ceoName == '') {
    util.alert('대표자명을 입력하세요')
    return
  }

  if (item.bizNo == '') {
    util.alert('사업자번호를 입력하세요')
    return
  }
  item.bizNo = item.bizNo.replaceAll("-", "");
  // if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) == false) {
  //   alert('사업자번호 양식이 맞지 않습니다')
  //   return    
  // }
  if (/^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bizNo) == false) {
    alert('사업자번호 형식이 맞지 않습니다')
    return
  }

  if (item.compZipcode == '') {
    util.alert('주소를 입력하세요')
    return
  }
  if (item.compAddr == '') {
    util.alert('주소를 입력하세요')
    return
  }

  if (item.compTel == '') {
    util.alert('연락처를 입력하세요')
    return
  }

  // if (item.compEmail == '') {
  //   util.alert('이메일을 입력하세요')
  //   return
  // }
  const param = {
    compSeq: item.compSeq,
    compName: item.compName,
    ceoName: item.ceoName,
    bizNo: item.bizNo,
    compZipcode: item.compZipcode,
    compAddr: item.compAddr,
    compAddrDtl: item.compAddrDtl,
    compTel: item.compTel,
    compEmail: item.compEmail,
  }


  let isDone = false
  util.loading(true)

  // let res
  if (item.compSeq > 0) {
    const res = await Company.update(param)
    const result = res.result
    if (result.code === 1) {
      util.alert('저장 되었습니다')

    } else {
      util.alert(result.msg)
    }
  } else {
    item.company = data.session.compSeq
    const res = await Company.insert(param)
    console.log(res)
    const result = res.result
    if (result.code === 1) {
      data.customerList = res.customerList;
      data.item.custCompany.compSeq = res.custCompSeq
      // console.log(data.item.custCompany.compSeq)
      data.buildingList = []
      util.alert('등록 되었습니다')
    } else {
      util.alert(result.msg)
    }
  }

  //

  await getItems(true)

  if (item.compSeq > 0) {
    // data.visible = false
    // data.single = false
    data.dialog_company = false
  } else {

  }
  util.loading(false)
}

/**
 * 계약정보 저장
 */
async function clickSave() {
  let item = util.clone(data.item)
  // 저장 표준화: 표시용 하이픈 제거 → 숫자만(불가 시 원본 보존)
  if (item.custCompany) {
    if (item.custCompany.bizNo) item.custCompany.bizNo = util.normalizeBizForSave(item.custCompany.bizNo)
    if (item.custCompany.compTel) item.custCompany.compTel = util.normalizeTelForSave(item.custCompany.compTel)
  }
  if (item.building) {
    if (item.building.bdBizNo) item.building.bdBizNo = util.normalizeBizForSave(item.building.bdBizNo)
    if (item.building.bdManagerTel) item.building.bdManagerTel = util.normalizeTelForSave(item.building.bdManagerTel)
    if (item.building.rcvTel) item.building.rcvTel = util.normalizeTelForSave(item.building.rcvTel)
  }
  if (item.taxMemTel) item.taxMemTel = util.normalizeTelForSave(item.taxMemTel)
  console.log("@@clickSubmit: 계약 등록")
  console.log(item)
  // return;

  const cntrSeq = item.cntrSeq
  const compCntrNo = item.compCntrNo;
  const bdSeq = item.building.bdSeq
  const cntrType = item.cntrType
  const cntrStat = item.cntrStat
  // const bdManager = item.bdManager
  // const bdManagerTel = item.bdManagerTel
  const checkMemSeq = item.checkMember.memSeq
  const checkMemName = item.checkMember.memName
  const taxMemName = item.taxMemName
  const taxMemTel = item.taxMemTel
  const taxMemEmail = item.taxMemEmail
  const taxMemSyncFlag = item.taxMemSyncFlag
  const cntrSdate = item.cntrSdate
  const cntrEdate = item.cntrEdate
  const billType = item.billType
  const vatFlag = item.vatFlag
  const taxFlag = item.taxFlag;
  const supplyPrice = item.supplyPrice
  const vat = item.vat
  const totalPrice = item.totalPrice
  const billDate = item.billDate
  const dueMonth = item.dueMonth
  const dueDate = item.dueDate
  const remark = item.remark
  const taxRemark = item.taxRemark
  const salesMemSeq = item.salesMemSeq
  const salesMemName = item.salesMemName

  // const bdManager = item.building.bdManager;
  // const bdManagerTel = item.building.bdManagerTel;
  // const bdManagerEmail = item.building.bdManagerEmail;

  // const subMember = item.subMember;

  const building = item.building;
  const custCompany = item.custCompany;

  if(util.isEmpty(cntrType)) {
    alert("건물 관리형태를 선택하세요.");
    return;
  }
  building.cntrType = cntrType;

  // if(bdSeq == undefined || bdSeq === 0) {
  //   util.alert("계약 대상 건물을 지정하세요.");
  //   return;
  // }

  // console.log(item.subMember);

  // return;

  if (item.custBdSync) {
    building.custSyncFlag = "01";
    building.bdBizNo = data.item.custCompany.bizNo;
    building.bdCeoName = data.item.custCompany.ceoName;
    building.bdBizType = data.item.custCompany.bizType;
    building.bdBizItem = data.item.custCompany.bizItem;
    building.bdBizAddr = data.item.custCompany.compAddr;
    building.bdBizAddrDtl = data.item.custCompany.compAddrDtl;
  } else {
    building.custSyncFlag = "02";
  }

  if (data.item.rcvSync) {
    building.rcvSyncFlag = "01";
    building.rcvZipcode = data.item.building.bdZipcode;
    building.rcvAddr = data.item.building.bdAddr;
    building.rcvAddrDtl = data.item.building.bdAddrDtl;
  } else {
    building.rcvSyncFlag = "02";
  }

  if (!util.isEmpty(building.bdBizBranch)) {
    building.bdBizBranch = String(building.bdBizBranch ?? '').replace(/[^0-9]/g, '').slice(0, 4)
    if (!/^[0-9]{4}$/.test(String(building.bdBizBranch))) {
      util.alert('종사업장 식별번호는 4자리 숫자만 입력하세요.')
      return
    }
  }

  if (util.isEmpty(building.bdName)) {
    util.alert("건물명을 입력하세요.");
    return;
  }

  if ((building.taxItemType || '01') === '02' && util.isEmpty(building.taxItemName)) {
    util.alert("세금계산서 품목명을 입력하세요.");
    return;
  }

  // ── 기능별 저장 검증 (전체 강제 X) ──
  // [고객정보] 선택 입력. 사업자번호/대표자명/주소를 무조건 필수로 막지 않음.
  //   → 고객/계산서 정보가 비어 있어도 점검담당자·안전관리만 변경 시 정상 저장 가능
  //   단, 고객이 이미 연결(compSeq>0)된 경우 고객명만 유지 필수
  if (custCompany.compSeq > 0 && util.isEmpty(custCompany.compName)) {
    util.alert("연결된 고객의 고객명을 입력하세요.");
    return;
  }

  // [계약/청구 저장] PRO 이상 + 신규 계약 등록(계약금액 입력) 시에만 계약·청구 필수 적용
  //   → BASIC(계약·청구 탭 잠금)은 기본관리만 저장하므로 계약/계산서/수신처 검증을 타지 않음
  if (isPro.value && (util.isEmpty(cntrSeq) || cntrSeq == 0) && !util.isEmpty(supplyPrice)) {
    if (util.isEmpty(custCompany.compName)) {
      util.alert("계약 등록 시 고객 정보(고객명)가 필요합니다.");
      return;
    }
    if (data.item.amountDirectInput && (util.isEmpty(totalPrice) || totalPrice === 0)) {
      util.alert("총액을 입력하세요.")
      return
    }
    if (util.isEmpty(vatFlag)) {
      util.alert("과세유형을 선택하세요.")
      return
    }
    if (util.isEmpty(taxFlag)) {
      util.alert("계산서 발행여부를 선택하세요.")
      return
    }
    // [계산서 정보] 청구형태=계산서(02) 또는 계산서발행=발행(01) 시 필수 (화면 노출 조건과 동일)
    if (billType === '02' || taxFlag === '01') {
      if (util.isEmpty(building.bdBizNo)) { util.alert("계산서 발행을 위해 사업자번호가 필요합니다. (계산서 정보)"); return; }
      if (util.isEmpty(building.bdCeoName)) { util.alert("계산서 발행을 위해 대표자명이 필요합니다. (계산서 정보)"); return; }
    }
    // [수신처 정보] 청구형태=지로(01) 시 필수 (화면 노출 조건과 동일)
    if (billType === '01') {
      if (util.isEmpty(building.rcvAddr)) { util.alert("지로 발행을 위해 수신처 주소가 필요합니다. (수신처 정보)"); return; }
      if (util.isEmpty(building.rcvName)) { util.alert("지로 발행을 위해 수신자명이 필요합니다. (수신처 정보)"); return; }
    }
    // [CMS 청구] CMS 선택 시 출금 정보 필수
    if (billType === '04') {
      if (util.isEmpty(custCompany.cmsBank)) { util.alert("CMS 청구 시 출금은행이 필요합니다."); return; }
      if (util.isEmpty(custCompany.cmsAccnt)) { util.alert("CMS 청구 시 출금계좌가 필요합니다."); return; }
    }
  }

  // if (util.isEmpty(cntrSeq) || cntrSeq == 0) {
  //   console.log(supplyPrice);
  //   if (util.isEmpty(taxMemName)) {
  //     util.alert("계약담당자를 입력하세요.")
  //     return
  //   }

  //   if (util.isEmpty(cntrType)) {
  //     util.alert("계약형태를 선택하세요.")
  //     return
  //   }
  //   if (util.isEmpty(cntrSdate)) {
  //     util.alert("계약시작일을 선택하세요.")
  //     return
  //   }
  //   if (util.isEmpty(vatFlag)) {
  //     util.alert("과세유형을 선택하세요.")
  //     return
  //   }
  //   if (util.isEmpty(taxFlag)) {
  //     util.alert("계산서발행여부를 선택하세요.")
  //     return
  //   }
  //   if (util.isEmpty(supplyPrice) || supplyPrice === 0) {
  //     util.alert("공급가를 입력하세요.")
  //     return
  //   }
  //   if (util.isEmpty(dueDate)) {
  //     util.alert("납부기한일을 선택하세요.")
  //     return
  //   }
  // }

  let params = util.clone(building);
  params.contract = {
    cntrSeq,
    compCntrNo,
    cntrType,
    cntrStat,
    salesMemSeq,
    salesMemName,
    taxMemName,
    taxMemTel,
    taxMemEmail,
    taxMemSyncFlag,
    cntrSdate,
    cntrEdate,
    billType,
    vatFlag,
    taxFlag,
    supplyPrice,
    vat,
    totalPrice,
    billDate,
    dueMonth,
    dueDate,
    remark,
    taxRemark,
  }
  params.checkMember = item.checkMember;
  params.subMember = item.subMember;
  params.custCompany = item.custCompany;

  // params = {
  //   bdSeq,
    
  //   subMember,
  //   building,
  //   custCompany,
  // }
  
  // const params = {
  //   bdSeq,
  //   cntrSeq,
  //   compCntrNo,
  //   cntrType,
  //   cntrStat,
  //   checkMemSeq,
  //   checkMemName,
  //   salesMemSeq,
  //   salesMemName,
  //   taxMemName,
  //   taxMemTel,
  //   taxMemEmail,
  //   taxMemSyncFlag,
  //   cntrSdate,
  //   cntrEdate,
  //   billType,
  //   vatFlag,
  //   taxFlag,
  //   supplyPrice,
  //   vat,
  //   billDate,
  //   dueMonth,
  //   dueDate,
  //   remark,
  //   subMember,
  //   building,
  //   custCompany,
  // }

  util.confirm("저장하시겠습니까?", async function () {
    util.loading(true)

    // util.loading(false)
    console.log(params);

    let res = null
    if (bdSeq > 0) {
      res = await Building.update(params)
    } else {
      res = await Building.insert(params)
    }
    
    console.log("@@ 계약내용 저장 후 response =>")
    console.log(res)

    util.loading(false)

    const result = res.result;
    if (util.checkResult(result)) {
      util.alert(((building.serviceStatus || '01') === '02')
        ? '저장되었습니다. 안전관리 중지로 점검대상·설비·점검·결함·점검자앱에서 제외됩니다.'
        : '저장 되었습니다.')
      // 저장 후 같은 계약/현재 탭 유지 (getItems의 첫 행 자동오픈 억제 후 저장한 행 재오픈)
      const keepTab = detailTab.value
      const keepBdSeq = building.bdSeq
      suppressAutoOpen = true
      await getItems(true)
      suppressAutoOpen = false
      const savedRow: any = data.items?.find((r: any) => r.bdSeq === keepBdSeq)
      if (savedRow) {
        await clickUpdate(savedRow, { no: 1, label: '' })
        detailTab.value = keepTab
      } else {
        data.detail = false
        data.single = false
        data.visible = false
        data.dialog_company = false
      }
    }
  }, function () { });


}


const delRefChange = val => {
  delRef.value = val
  // console.log(delRef.value);
}

const handleFileSuccess: UploadProps['onSuccess'] = (response, uploadFile) => {
  //imageUrl.value = URL.createObjectURL(uploadFile.raw!)
  external.filename = response.filename
  external.originalfilename = response.originalfilename
}

function getCompany(compSeq: number) {
  let items = data.customerList.filter(item => item.compSeq == compSeq)

  if (items.length == 0) {
    return {
      compSeq: 0,
      compName: '',
      bizNo: '',
    }
  }

  return items[0]
}

function getDepartment(id) {
  let items = data.departments.filter(item => item.id == id)

  if (items.length == 0) {
    return ''
  }

  return items[0].name
}

function getBuilding(id) {
  let items = data.buildingList.filter(item => item.bdSeq == id)
  console.log(`@@getBuildingList::`)
  console.log(items)
  if (items.length == 0) {
    return {
      bdSeq: 0,
      bdName: '',
      bdBizNo: '',
    }
  }
  console.log(items[0])

  return items[0]
}

function getUser(id) {
  // let items = data.users.filter(item => item.id == id)
  let items = data.memberList.filter(item => item.memSeq == id)

  if (items.length == 0) {
    return {
      name: '',
      tel: '',
      email: '',
      company: 0,
      department: 0,
    }
  }

  return items[0]
}

function getLevel(id) {
  if (id > 5) {
    return ''
  }

  return User.levels[id]
}

function clickFacility(item) {
  console.log(item);
  // router.push(`/management/facility/${item.building.bdSeq}`)
  window.open(`/report/facility/${item.building.bdSeq}`);
  //data.visibleFacility = true
}

/**
 * 건물 목록
 * @param item compSeq
 */
async function changeCompany(item) {
  console.log("@@changeCompany -> building.find")
  let res = await Building.find({
    custCompSeq: item,
    cntrStat: '02',
    page: {
      pageSize: -1
    }
    // orderby: 'b_name',
  })
  const result = res.result
  if (util.isEmpty(result)) {
    util.alert("오류가 발생했습니다. 관리자에게 문의하세요.")
    return
  } else if (result.code != 1) {
    util.alert(result.msg)
    return
  }
  data.buildingList = res.buildingList
  console.log(res.buildingList)
  // data.buildingList = [{ bdSeq: 0, bdName: ' ' }, ...res.items]
  data.building = { bdBizNo: '' }
}

function changeBuilding(id) {
  let building = getBuilding(id)
  if (building.bdBizNo == '') {
    let company = getCompany(building.custCompSeq)

    building.bdBizNo = company.bizNo
  }

  data.building = building
}

async function clickDataSubmit() {
  util.loading(true)
  let filename = external.files[0].response.filename
  await Extra.customer(filename)
  clickCancel()
  util.alert('저장되었습니다')
  util.loading(false)
}

const bill = reactive({
  visible: false,
  month: 1,
  durationmonth: [],
  months: [
    { id: 1, name: '1개월' },
    { id: 2, name: '2개월' },
    { id: 3, name: '3개월' },
    { id: 4, name: '4개월' },
    { id: 5, name: '5개월' },
    { id: 6, name: '6개월' },
    { id: 7, name: '7개월' },
    { id: 8, name: '8개월' },
    { id: 9, name: '9개월' },
    { id: 10, name: '10개월' },
    { id: 11, name: '11개월' },
    { id: 12, name: '12개월' },
  ],
  durationmonths: [
    { id: 1, name: '1월' },
    { id: 2, name: '2월' },
    { id: 3, name: '3월' },
    { id: 4, name: '4월' },
    { id: 5, name: '5월' },
    { id: 6, name: '6월' },
    { id: 7, name: '7월' },
    { id: 8, name: '8월' },
    { id: 9, name: '9월' },
    { id: 10, name: '10월' },
    { id: 11, name: '11월' },
    { id: 12, name: '12월' },
  ],
  base: 0,
  year: new Date().getFullYear(),
  years: [
    { id: 2020, name: '2020' },
    { id: 2021, name: '2021' },
    { id: 2022, name: '2022' },
    { id: 2023, name: '2023' },
    { id: 2024, name: '2024' },
    { id: 2025, name: '2025' },
    { id: 2026, name: '2026' },
  ],
  billTypes: [
    { id: '01', name: '지로' },
    { id: '02', name: '계산서' },
    { id: '03', name: '카드' },
    { id: '04', name: 'CMS' },
    { id: '05', name: '현금' },
  ],
  billType: '',
  durationtypes: [
    { id: 1, name: '기간별' },
    { id: 2, name: '지정월' },
  ],
  durationtype: 1,
  oldItems: [],
  items: [],
})

function clickDownloadExcelExample() {
  let url = '/api/download/customerexample'
  let filename = `건물 및 계약.xlsx`
  util.download(store, url, filename)
}

function getCompanyInfo(item) {
  if (item.id == 0) {
    return ''
  }

  return `${item.name} (${item.companyno})`
}

/**
 * 점검자 변경
 */
async function clickInspectorSave() {
  util.loading(true)

  let item = util.clone(data.item)

  // item.checkMemSeq = data.item.checkMember

  const params = {
    cntrSeq: item.cntrSeq,
    checkMemSeq: item.checkMember.memSeq,
    checkMemName: item.checkMember.memName,
    salesMemSeq: item.salesMemSeq,
    salesMemName: item.salesMemName,
  }

  console.log(params)

  await model.update(params)

  await getItems(true)

  // data.visibleInspector = false
  // data.inspect = util.clone(user)
  util.loading(false)
}
const vatFlagClicked = () => {
  console.log("@@vatFlagClicked::" + data.item.vatFlag);
  data.item.oldVatFlag = data.item.vatFlag
}

const amountDirectInputChanged = () => {
  if (!data.item.amountDirectInput) {
    vatFlagChanged()
  }
}

/**
 * 과세여부에 따라 공급가, 부가세 값 변경 -> 과세/비과세/소매매출
 * 비과세(02): 총액 = 공급가, 부가세 0
 * 과세(01): 부가세=공급가/10, 총액=공급가+부가세
 * 소매매출(03): 공급가를 총액으로 놓고 공급가/부가세 재계산
 */
const vatFlagChanged = () => {
  // const vatFlag = data.item.vatFlag
  console.log("@@vatFlagChanged::" + data.item.vatFlag)
  if (data.item.amountDirectInput) {
    return
  }

  //이전 선택 값이 소매매출이었으면서 과세/비과세 선택시 총액을 공급가로 옮겨놓고 시작
  if (data.item.oldVatFlag === "03" && data.item.vatFlag != "03") {
    data.item.supplyPrice = data.item.totalPrice
  }

  switch (data.item.vatFlag) {
    case "01":  //과세
      data.item.vat = parseInt(data.item.supplyPrice / 10)
      data.item.totalPrice = data.item.supplyPrice + data.item.vat
      break;
    case "02":  //비과세
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = 0
      break;
    case "03":  //소매매출
      //총액 기준으로 공급가+부가세 계산
      data.item.totalPrice = data.item.supplyPrice
      data.item.vat = parseInt(data.item.totalPrice / 11)
      data.item.supplyPrice = data.item.totalPrice - data.item.vat
      break;
  }
}

/**
 * 공급가 변경시 부가세와 총액 변경
 */
const changeSupplyPrice = () => {
  const isChecked = data.item.vatFlagCheck
  const supplyPrice = data.item.supplyPrice
  if (data.item.amountDirectInput) {
    return
  }

  console.log("@@changeSupplyPrice::" + isChecked)
  if (isChecked) {
    data.item.vat = 0
    data.item.vatPrice = supplyPrice
  } else {
    data.item.vat = parseInt(supplyPrice / 10);
    data.item.totalPrice = supplyPrice + data.item.vat
  }
}



/**
 * 건물정보 수정화면. 데이터 매핑 처리
 * @param item 
 * @param index 
 */
function clickUpdateBuilding(item, index) {
  console.log("@@@clickUpdateBuilding")
  console.log(item)
  if (item.custSyncFlag == '01') {
    building.check = true
  } else {
    building.check = false
  }

  if (item.rcvSyncFlag == '01') {
    building.checkpost = true
  } else {
    building.checkpost = false
  }

  building.bdSeq = item.bdSeq
  building.bdZipcode = item.bdZipcode
  building.bdAddr = item.bdAddr
  building.bdAddrDtl = item.bdAddrDtl
  // building.bdBizType = item.bizType
  // building.businessitem = item.businessitem

  building.bdManager = item.bdManager
  // building.checkount = item.checkount
  building.custCompSeq = item.custCompSeq
  building.bdBizNo = item.bdBizNo
  // building.contractvolumn = item.contractvolumn
  // building.district = item.district
  building.bdName = item.bdName
  building.bdCeoName = item.bdCeoName
  // building.periodic = item.periodic
  building.rcvZipcode = item.rcvZipcode
  building.rcvAddr = item.rcvAddr
  building.rcvAddrDtl = item.rcvAddrDtl
  building.rcvName = item.rcvName
  // building.posttel = item.posttel
  // building.score = item.score
  // building.totalweight = item.totalweight
  // building.usage = item.usage
  // building.volttype = item.volttype
  // building.weight = item.weight

  building.visible = true
}

const bulidingRef = ref<InstanceType<typeof ElTable>>()
const buildingSelection = ref([])

const changeListBuilding = val => {
  buildingSelection.value = val
}

//건물 사업자정보가 고객정보와 동일 여부
function clickCheck() {
  console.log(data.item.custCompany)
  if (building.check == false) {
    building.bdBizNo = data.item.custCompany.bizNo
    building.bdCeoName = data.item.custCompany.ceoName
  } else {
    building.bdBizNo = ''
    building.bdCeoName = ''
  }
}

//우편물 수령지 정보가 건물정보와 동일 여부
function clickCheckPost() {
  console.log(building.bdAddr + ", " + building.checkpost)
  if (!building.checkpost) {
    building.rcvZipcode = building.bdZipcode
    building.rcvAddr = building.bdAddr
    building.rcvAddrDtl = building.bdAddrDtl
  } else {
    building.rcvZipcode = ''
    building.rcvAddr = ''
    building.rcvAddrDtl = ''
    // building.rcvName = ''
    // building.rcvTel = ''
  }
}

/**
 * 계약담당자가 건물관리자와 동일 여부
 * 계약담당자 이름, 전화번호, 이메일을 건물관리자와 동기화
 */
function clickTaxMemSync() {
  if (data.item.taxMemSync) {
    data.item.taxMemSyncFlag = "01";
    data.item.taxMemName = data.item.building.bdManager;
    data.item.taxMemTel = data.item.building.bdManagerTel;
    data.item.taxMemEmail = data.item.building.bdManagerEmail;
  } else {
    data.item.taxMemSyncFlag = "02";
  }
  console.log(data.item.taxMemSync + ", " + data.item.taxMemSyncFlag);
}

/**
 * 건물의 사업자번호와 대표자명을 고객 데이터와 동기화여부
 */
function clickCustBdSyc() {
  if (data.item.custBdSync) {
    data.item.building.custSyncFlag = "01";
    data.item.building.bdBizNo = data.item.custCompany.bizNo;
    data.item.building.bdCeoName = data.item.custCompany.ceoName;
    data.item.building.bdBizType = data.item.custCompany.bizType;
    data.item.building.bdBizItem = data.item.custCompany.bizItem;
    data.item.building.bdBizAddr = data.item.custCompany.compAddr;
    data.item.building.bdBizAddrDtl = data.item.custCompany.compAddrDtl;
  } else {
    data.item.building.custSyncFlag = "02";
  }
}

function clickRcvSyc() {
  if (data.item.rcvSync) {
    data.item.building.rcvSyncFlag = "01";
    data.item.building.rcvZipcode = data.item.building.bdZipcode;
    data.item.building.rcvAddr = data.item.building.bdAddr;
    data.item.building.rcvAddrDtl = data.item.building.bdAddrDtl;
  } else {
    data.item.building.rcvSyncFlag = "02";
  }
}


/**
 * 건물 등록 화면용 데이터 맵핑
 */
async function clickInsertBuilding() {
  building.check = false
  building.checkpost = false
  building.bdSeq = 0
  building.bdName = ''
  building.bdBizNo = ''
  building.bdManager = ''
  building.bdAddr = ''
  building.bdAddrDtl = ''
  building.rcvZipcode = ''
  building.rcvAddr = ''
  building.rcvAddrDtl = ''
  building.rcvName = ''
  building.rcvTel = ''
  building.visible = true
}


function clickCancelBuilding() {
  building.visible = false
}

/**
 * 건물 등록 처리
 */
async function clickSubmitBuilding() {
  let item = util.clone(building)
  console.log(item)

  if (item.bdName == '') {
    util.alert('건물명을 입력하세요')
    return
  }
  item.bdBizNo = item.bdBizNo.replaceAll("-", "");
  // if (/^[0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
  //   alert('사업자번호 양식이 맞지 않습니다')
  //   return    
  // }
  if (/^[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]$/.test(item.bdBizNo) == false) {
    alert('사업자번호 형식이 맞지 않습니다')
    return
  }

  // item.status = 1
  item.custCompSeq = data.item.custCompany.compSeq

  if (item.check == true) {
    // item.check = 1
    item.custSyncFlag = "01"
  } else {
    // item.check = 0
    item.custSyncFlag = "02"
  }

  if (item.checkpost == true) {
    // item.checkpost = 1
    item.rcvSyncFlag = "01"
  } else {
    // item.checkpost = 0
    item.rcvSyncFlag = "02"
  }

  util.loading(true)

  if (item.bdSeq > 0) {
    await Building.update(item)
  } else {
    await Building.insert(item)
  }

  util.alert('저장되었습니다')

  util.loading(false)
  // await readBuilding()
  await selectCustomer();

  building.visible = false
}


</script>
<style>
input, select, textarea { font-family:'Inter','Noto Sans KR',sans-serif !important; font-size:12.5px !important; }

/* ─── 필터 인풋/셀렉트 ─── */
.flt-input { border:1px solid #D1D5DB; border-radius:7px !important; padding:0 9px; font-size:12.5px; height:32px; color:#374151; background:white; box-sizing:border-box; font-family:'Inter','Noto Sans KR',sans-serif; }
.flt-input:focus { outline:none; border-color:#ED5C43; box-shadow:0 0 0 2px rgba(237,92,67,0.1); }
.flt-input::placeholder { color:#9CA3AF; }
/* el-autocomplete flt 스타일 동일하게 */
:deep(.flt-autocomplete) { display:block; height:32px !important; }
:deep(.flt-autocomplete .el-input) { height:32px !important; }
:deep(.flt-autocomplete .el-input__wrapper) { box-sizing:border-box !important; border:1px solid #D1D5DB !important; border-radius:7px !important; box-shadow:none !important; padding:0 9px !important; height:32px !important; font-size:12.5px; }
:deep(.flt-autocomplete .el-input__wrapper:hover) { border-color:#ED5C43 !important; }
:deep(.flt-autocomplete .el-input__wrapper.is-focus) { border-color:#ED5C43 !important; box-shadow:none !important; }
:deep(.flt-autocomplete .el-input__inner) { font-size:12.5px; color:#374151; font-family:'Inter','Noto Sans KR',sans-serif; height:30px !important; line-height:30px !important; }
:deep(.flt-autocomplete .el-input__inner::placeholder) { color:#9CA3AF; }
:deep(.flt-autocomplete .el-input__suffix) { display:flex !important; align-items:center !important; height:100%; }
.flt-label { font-size:12px; color:#6C757D; font-weight:500; white-space:nowrap; }
.flt-divider { width:1px; height:20px; background:#E9ECEF; flex-shrink:0; }
.flt-select { border:1px solid #D1D5DB; border-radius:7px; padding:0 22px 0 7px; font-size:12.5px; height:32px; color:#374151; background-color:white !important; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' viewBox='0 0 10 6'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-width='1.5' d='M1 1l4 4 4-4'/%3E%3C/svg%3E") !important; background-repeat:no-repeat; background-position:right 6px center; background-size:6px 4px; -webkit-appearance:none; -moz-appearance:none; appearance:none !important; line-height:1; }

/* ─── sg 선택 버튼 그룹 ─── */
.sg-wrap { display:flex; }
.sg { height:28px; padding:0 14px; border:1px solid #D1D5DB !important; border-left:none !important; background:white !important; color:#374151; font-size:12px; cursor:pointer; white-space:nowrap; font-family:'Inter','Noto Sans KR',sans-serif; }
.sg:first-child { border-left:1px solid #D1D5DB !important; border-radius:4px 0 0 4px; }
.sg:last-child { border-radius:0 4px 4px 0; }
.sg.active { background:#ED5C43 !important; border-color:#ED5C43 !important; color:white !important; font-weight:600; }
.sg.active + .sg { border-left:1px solid #D1D5DB !important; }
.sg.multi-on { background:#FFF0EE !important; color:#ED5C43 !important; border-color:#FECACA !important; font-weight:600; }

/* ─── 상태 배지 ─── */
.badge-green { display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:9999px; background:#F0FDF4; color:#16A34A; font-size:11px; font-weight:600; white-space:nowrap; }
.badge-gray  { display:inline-flex; align-items:center; gap:4px; padding:2px 8px; border-radius:9999px; background:#F1F5F9; color:#64748B; font-size:11px; font-weight:600; white-space:nowrap; }
.dot { width:6px; height:6px; border-radius:50%; display:inline-block; }
.dot-green { background:#22C55E; }
.dot-gray  { background:#94A3B8; }

/* ─── 청구방법 색상 ─── */
.bill-blue   { color:#3B82F6; font-weight:600; font-size:12px; }
.bill-orange { color:#ED5C43; font-weight:600; font-size:12px; }
.bill-gray   { color:#6B7280; font-weight:600; font-size:12px; }
.bill-purple { color:#8B5CF6; font-weight:600; font-size:12px; }
.bill-red    { color:#EF4444; font-weight:600; font-size:12px; }

/* ─── 목록 테이블 ─── */
.tbl { width:100%; border-collapse:collapse; }
.tbl thead th { background:#F8FAFC; color:#64748B; font-size:12px; font-weight:600; padding:0 10px; height:32px; border-bottom:1px solid #F1F5F9; white-space:nowrap; text-align:left; }
.tbl tbody td { font-size:12.5px; color:#374151; padding:0 10px; height:34px; border-bottom:1px solid #F1F5F9; white-space:nowrap; }
.tbl tbody tr:hover { background:#FFF7F2; cursor:pointer; }
.tbl tbody tr.selected { background:#FFF3EF; }

/* ─── 폼 테이블 ─── */
.ftbl { width:100%; border-collapse:collapse; }
.ftbl th { background:#F8FAFC; color:#64748B; font-size:12px; font-weight:600; padding:8px 10px; border:1px solid #F1F5F9; white-space:nowrap !important; text-align:left; vertical-align:middle; min-width:80px; }
.ftbl td { font-size:12.5px; padding:7px 10px; border:1px solid #F1F5F9; vertical-align:middle; }

/* ─── 폼 인풋/셀렉트 ─── */
.finput { border:1px solid #D1D5DB; border-radius:7px !important; padding:4px 8px; font-size:12.5px; color:#374151; background:white; width:100%; box-sizing:border-box; height:30px; }
.finput:focus { outline:none; border-color:#ED5C43; box-shadow:0 0 0 2px rgba(237,92,67,0.1); }
.fselect { border:1px solid #D1D5DB; border-radius:7px; padding:4px 22px 4px 7px; font-size:12.5px; color:#374151; background-color:white !important; background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' viewBox='0 0 10 6'%3E%3Cpath stroke='%236B7280' stroke-linecap='round' stroke-width='1.5' d='M1 1l4 4 4-4'/%3E%3C/svg%3E") !important; background-repeat:no-repeat; background-position:right 6px center; background-size:6px 4px; -webkit-appearance:none; -moz-appearance:none; appearance:none !important; height:30px; line-height:1; width:100%; box-sizing:border-box; }

/* ─── 탭 ─── */
.dtab { padding:0 12px; height:100%; display:flex; align-items:center; font-size:12.5px; font-weight:500; color:#94A3B8; border-bottom:2px solid transparent; border-top:2px solid transparent; cursor:pointer; white-space:nowrap; text-decoration:none; }
.dtab.active { color:#ED5C43; border-bottom-color:#ED5C43; font-weight:600; }

/* ─── 관리 버튼 ─── */
.mgmt-btn { padding:3px 10px; border:1px solid #D1D5DB; border-radius:4px; font-size:12px; color:#6B7280; cursor:pointer; white-space:nowrap; background:white; }
.mgmt-btn.active { background:#ED5C43; color:white; border-color:#ED5C43; }
.mgmt-btn.mgmt-btn-disabled { opacity:.5; cursor:not-allowed; background:#F3F4F6; }

/* ─── 청구내역 카드 ─── */
.ct-billhist { display:flex; flex-direction:column; align-items:center; gap:10px; padding:18px 12px; }
.ct-billhist-empty { font-size:12px; color:#9CA3AF; }
.ct-billhist-btn { padding:6px 16px; border:1px solid #FED7AA; border-radius:6px; font-size:12px; font-weight:600; color:#EA580C; background:#FFF7ED; cursor:pointer; }
.ct-billhist-btn:hover { background:#FFEDD5; }
/* 청구내역 월별 타임라인 (6컬럼 그리드) */
.ct-billtl { display:flex; flex-direction:column; gap:8px; }
.bt-list { display:flex; flex-direction:column; gap:3px; max-height:240px; overflow-y:auto; }
.bt-row { display:grid; grid-template-columns:58px 40px 64px 1fr 1fr 64px; gap:6px; align-items:center; padding:4px 8px; background:#F9FAFB; border:1px solid #EEF0F2; border-radius:6px; font-size:11.5px; }
.bt-row.bt-head { background:transparent; border:none; padding:0 8px; color:#9CA3AF; font-size:11px; }
.bt-row-unpaid { background:#FEF2F2; border-color:#FECACA; }
.bt-month { font-weight:700; color:#374151; }
.bt-r { text-align:right; }
.bt-date { color:#6B7280; }
.bt-tag { font-size:10.5px; font-weight:600; padding:1px 6px; border-radius:10px; white-space:nowrap; }
.bt-tag-bill { background:#EEF2FF; color:#4F46E5; }
.bt-tag-paid { background:#ECFDF5; color:#16A34A; }
.bt-tag-part { background:#FFFBEB; color:#D97706; }
.bt-tag-unpaid { background:#FEF2F2; color:#DC2626; }
.ct-billtl .ct-billhist-btn { align-self:center; }

/* ─── 첨부 하단 독립 영역 ─── */
.ct-attach-area { margin-top: 14px; padding-top: 14px; border-top: 1px solid #E9ECEF; }
.ct-attach-tit { font-size: 13px; font-weight: 700; color: #1f2937; margin-bottom: 10px; display:flex; align-items:center; }
/* 첨부 등록 버튼 */
.ct-add-btn { padding:3px 12px; background:#EEF2FF; color:#4F46E5; border:1px solid #C7D2FE; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer; }
.ct-add-btn:hover { background:#E0E7FF; }
/* 고정 슬롯 */
.ct-slot-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; margin-bottom:16px; }
.ct-slot { display:flex; align-items:center; gap:8px; padding:10px 12px; background:#F8FAFC; border:1px solid #EEF0F2; border-radius:8px; min-width:0; }
.ct-slot-tag { font-size:11px; font-weight:700; color:#475569; background:#E2E8F0; padding:2px 9px; border-radius:6px; white-space:nowrap; }
.ct-slot-empty { font-size:12px; color:#9CA3AF; }
.ct-slot-dl { flex:1; min-width:0; font-size:12px; color:#4F46E5; background:#EEF2FF; border:1px solid #C7D2FE; border-radius:6px; padding:3px 10px; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-align:left; }
.ct-slot-dl:hover { background:#E0E7FF; }
.ct-slot-del { font-size:11px; color:#DC2626; background:#FEF2F2; border:1px solid #FECACA; border-radius:5px; padding:3px 8px; cursor:pointer; white-space:nowrap; }
.ct-slot-add { font-size:11px; color:#4F46E5; background:#fff; border:1px dashed #C7D2FE; border-radius:5px; padding:3px 8px; cursor:pointer; white-space:nowrap; margin-left:auto; }
/* 기타 문서 헤더 */
.ct-etc-hd { display:flex; align-items:center; justify-content:space-between; margin:0 0 6px; }
.ct-etc-tit { font-size:12px; font-weight:700; color:#475569; }
/* ─── 조회필터 접기/펼치기 (상단 좌측, 데스크탑 포함) ─── */
.flt-collapse-bar { display:flex; align-items:center; gap:6px; cursor:pointer; user-select:none; color:#374151; }
.flt-collapse-tit { font-size:13px; font-weight:700; }
.flt-collapse-hint { font-size:11px; color:#9CA3AF; font-weight:500; }
.flt-card.collapsed { padding-top:10px !important; padding-bottom:10px !important; }
/* ─── 필터 토글바 (태블릿 전용) ─── */
.filter-toggle-bar { display:none; align-items:center; justify-content:center; gap:4px; padding:5px 12px; background:#F8F9FA; border-radius:6px; border:1px solid #E2E8F0; cursor:pointer; font-size:12px; color:#6B7280; font-weight:500; user-select:none; }
@media (max-width:1024px) {
  .filter-toggle-bar { display:flex !important; }
  .filter-rows { display:none !important; }
  .filter-rows.open { display:flex !important; }
}

/* ─── 리사이저 (main.css에서 전역 적용) ─── */

/* ─── 테이블 액션바 ─── */
.ct-table-action-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 12px; border-bottom: 1px solid #F1F5F9;
}
.ct-result-count { font-size: 12.5px; font-weight:600; color: #374151; }
.ct-result-count strong { color: #374151; font-weight: 700; }

/* ─── 테이블 액션 버튼 ─── */
.ct-btn-outline { height:28px; padding:0 10px; border:1px solid #D1D5DB; border-radius:5px; background:white; color:#374151; font-size:12px; cursor:pointer; font-family:'Inter','Noto Sans KR',sans-serif; display:inline-flex; align-items:center; gap:4px; }
.ct-btn-outline:hover { background: #F9FAFB; }
.ct-btn-new { height:28px; padding:0 10px; background:#3283FE; color:white; border:none; border-radius:5px; font-size:12px; font-weight:600; cursor:pointer; font-family:'Inter','Noto Sans KR',sans-serif; display:inline-flex; align-items:center; gap:4px; }
.ct-btn-new:hover { background: #2770e0; }

/* ─── 디테일 헤더 ─── */
.detail-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #E9ECEF; }
.detail-meta { display: flex; align-items: center; gap: 10px; }
.detail-seq-no { font-size: 12px; color: #9CA3AF; }
.detail-hd-actions { display: flex; gap: 6px; }

/* ─── 디테일 헤더 버튼 ─── */
.ct-btn-cancel { height:30px; padding:0 12px; border:1px solid #D1D5DB; border-radius:4px; font-size:12px; color:#6B7280; background:white; cursor:pointer; font-family:'Inter','Noto Sans KR',sans-serif; }
.ct-btn-cancel:hover { background: #F9FAFB; }
.ct-btn-save { height:30px; padding:0 14px; border:none; border-radius:4px; font-size:12px; font-weight:700; color:white; background:#ED5C43; cursor:pointer; font-family:'Inter','Noto Sans KR',sans-serif; }
.ct-btn-save:hover { background: #d94f38; }

/* ─── 섹션 타이틀 ─── */
.ct-section-label { font-size:12px; font-weight:700; color:#3B82F6; margin:0 0 8px; }
/* 필수 입력 표시 */
.req { color:#ED5C43; font-weight:800; }
/* 리스트 접기 버튼 (상세 헤더) */
.ct-btn-listtoggle { display:inline-flex; align-items:center; gap:3px; height:32px; padding:0 12px; background:#FFF3F0; border:1px solid #F6C6BB; color:#ED5C43; border-radius:7px; font-size:12.5px; font-weight:600; cursor:pointer; }
.ct-btn-listtoggle:hover { background:#FFE7E1; }
/* 통합 화면 2열 카드 (충분히 넓으면 2열, 좁으면 1열) */
.ct-grid2 { display:grid; grid-template-columns:repeat(auto-fit, minmax(430px, 1fr)); gap:14px; align-items:start; }
/* 명시적 2단 컬럼 (계약·청구 탭: 좌=계약흐름, 우=발행정보) */
.ct-col { display:flex; flex-direction:column; gap:14px; min-width:0; }

/* ===== 계약·청구 탭: 구조 보정만 (높이·행간·패딩은 기본관리와 동일 — 컴팩트 오버라이드 없음) ===== */
/* 계약정보 y-table 라벨 세로 깨짐 방지(중첩 테이블 때문). 높이/패딩은 건드리지 않음 */
.contract-tab .table .th { white-space:nowrap; }

/* 계산서/수신처/계약회계 상세 — 세로 구분 컬럼만 제거한 구조. 간격/높이는 .center 기본값(=기본관리 내부표와 동일) 사용 */
.ct-detail-table { width:100%; table-layout:fixed; }
.ct-detail-table th { white-space:nowrap; text-align:left; }
.ct-detail-table td .el-input { width:100%; }

/* 계약금액 — 단위 묶음 한 줄 유지 */
.ct-amount-row { display:flex; flex-wrap:wrap; gap:6px 10px; align-items:center; }
.ct-amount-item { display:inline-flex; align-items:center; gap:4px; white-space:nowrap; font-size:12px; }
.ct-amount-item .el-input { width:100px; }

/* ★ 직접입력창(el-input)·날짜피커는 원래대로 그대로 둠. finput/fselect만 28px로 조정. */
/* finput(점검·영업담당자)·fselect(납부기한) — 28px + el-input과 동일한 box-shadow 테두리.
   ⚠️ fselect는 화살표를 background-image로 그리므로 background는 건드리지 않음(빗금 방지) */
.ct-card .finput, .ct-card .fselect {
  height:28px !important;
  border:none !important; box-shadow:0 0 0 1px #D1D5DB; border-radius:7px !important;
  font-size:12.5px; box-sizing:border-box;
}
.ct-card .finput { padding:0 11px !important; background:#fff; }
.ct-card .fselect { padding:0 22px 0 11px !important; }
.ct-card .finput:focus, .ct-card .fselect:focus { box-shadow:0 0 0 1px #ED5C43; outline:none; }

/* 건물관리자 복수등록 */
.mgr-extra { margin-top:8px; padding-top:8px; border-top:1px dashed #E5E7EB; }
.mgr-extra-head { display:flex; align-items:center; justify-content:space-between; margin-bottom:4px; }
.mgr-extra-head span { font-size:12px; font-weight:600; color:#6B7280; }
.mgr-del-btn { padding:2px 8px; background:#FEF2F2; color:#DC2626; border:1px solid #FECACA; border-radius:3px; font-size:11px; cursor:pointer; }
.mgr-add-btn { margin-top:8px; padding:4px 12px; background:#EEF2FF; color:#4F46E5; border:1px solid #C7D2FE; border-radius:4px; font-size:12px; font-weight:600; cursor:pointer; }
.mgr-add-btn:hover { background:#E0E7FF; }
.ct-card { border:1px solid #EEF0F2; border-radius:10px; padding:14px; background:#fff; min-width:0; }
.ct-card .ct-section-label { margin-top:0; }

.detail-tabs { margin-top: 4px; }
:deep(.detail-tabs .el-tabs__item) { font-size: 15px !important; color: #64748B !important; font-weight: 500 !important; }
:deep(.detail-tabs .el-tabs__item.is-active) { color: #ED5C43 !important; font-weight: 600 !important; }
table.center { width:100%; table-layout:fixed; border-collapse:collapse; }
table.center td, table.center th { text-align:left; padding:4px 6px; vertical-align:middle; font-size:12px; }
table.center th { color:#94A3B8; font-weight:500; white-space:nowrap; width:80px; }
table.center td .el-input, table.center td .finput { width:100% !important; box-sizing:border-box; }
.selected-row { background-color: #FFF3EF !important; }

/* ─── Element Plus 체크박스 색상 override (#ED5C43) ─── */
.el-checkbox__input.is-checked .el-checkbox__inner,
.el-checkbox__input.is-indeterminate .el-checkbox__inner { background-color:#ED5C43 !important; border-color:#ED5C43 !important; }
.el-checkbox__inner { border-radius:3px !important; }
.el-checkbox__input.is-focus .el-checkbox__inner { border-color:#ED5C43 !important; }

/* ─── 필터 overflow (내부 버튼 그룹이 넘칠 때 가로스크롤) ─── */
.flt-filter-rows { overflow-x:auto; }
.flt-filter-rows > div { min-width:max-content; }

/* ─── wrapper-left flex 기반 높이 ─── */
.customer-total-wrap { display:flex; flex-direction:column; height:calc(100vh - 120px); overflow:hidden; }

/* ─── 안전관리 사용여부(service_status) 토글 ─── */
.svc-status-box {
  display:flex; align-items:center; gap:12px; flex-wrap:wrap;
  background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px;
  padding:10px 14px; margin:0 0 14px;
}
.svc-status-label { font-size:13px; font-weight:700; color:#334155; }
.svc-status-toggle { display:inline-flex; border:1px solid #CBD5E1; border-radius:6px; overflow:hidden; }
.svc-btn {
  padding:6px 18px; font-size:13px; font-weight:600; cursor:pointer;
  background:#fff; color:#64748B; border:none; border-right:1px solid #CBD5E1;
}
.svc-btn:last-child { border-right:none; }
.svc-btn.on  { background:#4A4A4A; color:#fff; }
.svc-btn.off { background:#ED5C43; color:#fff; }
.svc-status-hint { font-size:12px; color:#9A3B2C; }

/* ─── 탭 PRO 잠금 안내 배너 ─── */
.tab-lock-banner {
  display:flex; align-items:center; gap:8px;
  background:#FFF0EE; border:1px solid #F6C9C1; color:#9A3B2C;
  border-radius:8px; padding:8px 12px; margin:0 0 12px; font-size:13px;
}
.tab-lock-badge {
  font-size:10px; font-weight:800; color:#fff; background:#ED5C43;
  border-radius:4px; padding:2px 6px;
}
/* 탭 라벨 PRO 배지 */
.tab-pro-badge {
  font-size:9px; font-weight:800; color:#fff; background:#ED5C43;
  border-radius:4px; padding:1px 5px; vertical-align:middle;
}
/* BASIC 업그레이드 안내 (계약·청구 잠금) */
.ct-upgrade-notice {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  gap:10px; padding:56px 20px; text-align:center;
  background:#FFF7F5; border:1px dashed #F6C9C1; border-radius:12px; margin:8px 0;
}
.ct-upgrade-icon { font-size:34px; }
.ct-upgrade-title { font-size:16px; font-weight:800; color:#9A3B2C; }
.ct-upgrade-desc { font-size:13px; color:#B0746A; max-width:520px; line-height:1.5; }
</style>
