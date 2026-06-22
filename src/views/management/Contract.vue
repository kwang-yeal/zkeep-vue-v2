<template>
  <!-- 필터 카드 -->
  <div style="background:white;border-bottom:1px solid #E9ECEF;padding:14px 20px;flex-shrink:0;">
    <div style="background:white;border:1px solid #E9ECEF;border-radius:10px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;">
      <!-- Row 1: 고객명 / 건물명 / 계약번호 / 영업자 / 팀조직 -->
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:12px;">
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">고객명</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.custCompany.compName" placeholder="고객명 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">건물명</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.building.bdName" placeholder="건물명 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">계약번호</label>
          <input class="flt-input" style="width:100%;box-sizing:border-box;" v-model="data.search.compCntrNo" placeholder="계약번호 입력" @keyup.enter="handleEnterKey" />
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">영업자</label>
          <el-autocomplete :key="salesAutoKey" ref="salesAutoRef" class="flt-autocomplete" v-model="data.search.salesMemName"
            :fetch-suggestions="fetchSalesMem" placeholder="성명 입력" :trigger-on-focus="true"
            @select="(item: any) => { data.search.salesMemName = item.value }"
            @keyup.enter="handleEnterKey" style="width:100%;">
            <template #suffix>
              <span class="material-symbols-outlined" style="font-size:15px;color:#9CA3AF;line-height:1;cursor:pointer;"
                @click.stop="clearSalesAndOpen">expand_more</span>
            </template>
          </el-autocomplete>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <label class="flt-label">팀조직</label>
          <el-autocomplete :key="deptAutoKey" ref="deptAutoRef" class="flt-autocomplete" v-model="data.deptSearchName"
            :fetch-suggestions="fetchDept" placeholder="전체" :trigger-on-focus="true"
            @select="(item: any) => { data.search.deptSeq = item.deptSeq; data.deptSearchName = item.value }"
            @input="(val: string) => { if (!val) data.search.deptSeq = null }"
            @keyup.enter="handleEnterKey" style="width:100%;">
            <template #suffix>
              <span class="material-symbols-outlined" style="font-size:15px;color:#9CA3AF;line-height:1;cursor:pointer;"
                @click.stop="clearDeptAndOpen">expand_more</span>
            </template>
          </el-autocomplete>
        </div>
      </div>

      <!-- 태블릿 토글 -->
      <div class="filter-toggle-bar" @click="filterOpen = !filterOpen">
        <span class="material-symbols-outlined" style="font-size:16px;">{{ filterOpen ? 'expand_less' : 'expand_more' }}</span>상세조회
      </div>

      <!-- 상세 필터 rows -->
      <div class="filter-rows" :class="{ open: filterOpen }" style="display:flex;flex-direction:column;gap:10px;">
        <!-- 청구방법 + 과세유형 (중복선택) -->
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;row-gap:10px;">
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
        <!-- 계약기간 + 계약상태 -->
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;row-gap:10px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <label class="flt-label" style="white-space:nowrap;">계약기간</label>
            <el-date-picker v-model="data.search.cntrSdate" type="date" format="YYYY.MM.DD" value-format="YYYYMMDD"
              placeholder="시작일" style="width:126px;" class="flt-datepicker" :editable="true" :clearable="true" />
            <span style="color:#94A3B8;font-size:13px;">~</span>
            <el-date-picker v-model="data.search.cntrEdate" type="date" format="YYYY.MM.DD" value-format="YYYYMMDD"
              placeholder="종료일" style="width:126px;" class="flt-datepicker" :editable="true" :clearable="true" />
          </div>
          <div class="flt-divider"></div>
          <div style="display:flex;align-items:center;gap:8px;">
            <label class="flt-label" style="white-space:nowrap;">계약상태</label>
            <div class="sg-wrap">
              <button class="sg" :class="{ active: data.search.cntrStat === '' }" @click="data.search.cntrStat = ''">전체</button>
              <button class="sg" :class="{ active: data.search.cntrStat === '01' }" @click="data.search.cntrStat = '01'">진행</button>
              <button class="sg" :class="{ active: data.search.cntrStat === 'expiring' }" @click="data.search.cntrStat = 'expiring'">만료예정</button>
              <button class="sg" :class="{ active: data.search.cntrStat === '02' }" @click="data.search.cntrStat = '02'">종료</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 검색/초기화 -->
      <div style="display:flex;justify-content:flex-end;gap:6px;padding-top:10px;border-top:1px solid #F1F3F5;">
        <button style="height:34px;padding:0 20px;background:#ED5C43;color:white;border:none;border-radius:7px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;" @click="clickSearch">
          <span class="material-symbols-outlined" style="font-size:15px;line-height:1;">search</span>검색
        </button>
        <button style="height:34px;padding:0 14px;background:white;border:1px solid #D1D5DB;color:#4B5563;border-radius:7px;font-size:12.5px;cursor:pointer;" @click="resetSearch">초기화</button>
      </div>
    </div>
  </div>

  <!-- 본문 -->
  <div style="padding:16px 20px;display:flex;flex-direction:column;gap:14px;">

    <!-- KPI 카드 4개 -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
      <!-- 계약진행중 -->
      <div class="stat-card" :class="{ active: statFilter === '01' }" @click="clickStatCard('01')">
        <p style="font-size:11px;color:#94A3B8;font-weight:600;margin:0 0 8px;">계약 진행 중</p>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;">
          <span style="font-size:28px;font-weight:700;color:#16A34A;line-height:1;">{{ data.summary.activeCnt }}</span>
          <span style="font-size:11px;color:#94A3B8;padding-bottom:2px;">건</span>
        </div>
        <p style="font-size:11px;color:#94A3B8;margin:6px 0 0;">전체 {{ data.total }}건</p>
      </div>
      <!-- 만료예정 -->
      <div class="stat-card" :class="{ active: statFilter === 'expiring' }" @click="clickStatCard('expiring')">
        <p style="font-size:11px;color:#94A3B8;font-weight:600;margin:0 0 8px;">만료 예정 <span style="color:#EF4444;">(30일 이내)</span></p>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;">
          <span style="font-size:28px;font-weight:700;color:#DC2626;line-height:1;">{{ data.summary.expiringCnt }}</span>
          <span style="font-size:11px;color:#94A3B8;padding-bottom:2px;">건</span>
        </div>
        <p style="font-size:11px;color:#DC2626;margin:6px 0 0;" v-if="data.summary.expiringCnt > 0">⚠ 갱신 필요</p>
        <p style="font-size:11px;color:#94A3B8;margin:6px 0 0;" v-else>갱신 불필요</p>
      </div>
      <!-- 계약금액 -->
      <div class="stat-card" style="cursor:default;">
        <p style="font-size:11px;color:#94A3B8;font-weight:600;margin:0 0 8px;">계약 금액</p>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;">
          <span style="font-size:28px;font-weight:700;color:#212529;line-height:1;">{{ util.money(data.summary.totalPrice) }}</span>
          <span style="font-size:11px;color:#94A3B8;padding-bottom:4px;">원</span>
        </div>
        <p style="font-size:11px;color:#94A3B8;margin:6px 0 0;">
          점당단가 {{ data.summary.totalWeight > 0 ? util.money(Math.round(data.summary.totalPrice / data.summary.totalWeight)) : '-' }}원
        </p>
      </div>
      <!-- 관리점수 -->
      <div class="stat-card" style="cursor:default;">
        <p style="font-size:11px;color:#94A3B8;font-weight:600;margin:0 0 8px;">관리 점수</p>
        <div style="display:flex;align-items:flex-end;gap:6px;">
          <div style="flex:1;text-align:center;border-right:1px solid #F1F3F5;padding-right:8px;">
            <span style="font-size:28px;font-weight:700;color:#3B82F6;line-height:1;display:block;">{{ Number(data.summary.totalWeight).toFixed(1) }}</span>
            <p style="font-size:11px;color:#94A3B8;margin:6px 0 0;">배치</p>
          </div>
          <div style="flex:1;text-align:center;padding-left:8px;">
            <span style="font-size:28px;font-weight:700;color:#8B5CF6;line-height:1;display:block;">{{ Number(data.summary.totalRealWeight).toFixed(1) }}</span>
            <p style="font-size:11px;color:#94A3B8;margin:6px 0 0;">배정</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 목록 테이블 -->
    <div style="background:white;border:1px solid #E9ECEF;border-radius:10px;overflow:hidden;">
      <div style="padding:10px 14px;border-bottom:1px solid #F1F5F9;display:flex;align-items:center;justify-content:space-between;">
        <span style="font-size:13px;font-weight:600;color:#374151;">
          계약 목록 <span style="font-size:12px;color:#94A3B8;font-weight:400;">{{ data.total }}건</span>
          <span v-if="data.summary.expiringCnt > 0" style="font-size:11px;color:#DC2626;font-weight:600;margin-left:8px;">⚠ 만료예정 {{ data.summary.expiringCnt }}건 갱신 필요</span>
        </span>
        <div style="display:flex;gap:8px;">
          <button v-if="canWrite" class="ct-btn-outline" @click="clickExcel"><span class="material-symbols-outlined" style="font-size:12px;">download</span>엑셀다운로드</button>
          <button v-if="canWrite" class="ct-btn-new" @click="clickNew"><span class="material-symbols-outlined" style="font-size:12px;">add</span>신규</button>
        </div>
      </div>

      <el-table
        :data="data.items"
        border
        :height="height(380)"
        ref="listRef"
        @sort-change="handleSortChange"
        @selection-change="changeList"
        v-infinite="getItems"
        :infinite-scroll-delay="500"
        :row-key="(row: any) => row.cntrSeq"
        :expand-row-keys="expandedRows"
        @expand-change="handleExpandChange"
        @row-click="handleRowClick"
        class="page-table"
        :header-cell-style="{ background:'#F8FAFC', color:'#475569', fontWeight:'600', fontSize:'12px', height:'36px', borderColor:'#F1F5F9', padding:'0' }"
        :cell-style="{ fontSize:'12.5px', color:'#374151', borderColor:'#F1F5F9', height:'40px', padding:'0 8px', boxSizing:'border-box', overflow:'hidden', verticalAlign:'middle' }">

        <el-table-column type="selection" width="40" align="center" />

        <el-table-column type="expand" width="36">
          <template #default="scope">
            <div class="cntr-expand-inner">
              <div>
                <p class="cntr-section-title">계약 조건</p>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  <div class="cntr-field"><span class="cntr-lbl">청구형태</span>
                    <span class="cntr-val" :class="billTypeClass(scope.row.billType)">{{ scope.row.billTypeName }}</span>
                  </div>
                  <div class="cntr-field"><span class="cntr-lbl">과세유형</span><span class="cntr-val">{{ scope.row.vatFlagName }}</span></div>
                  <div class="cntr-field"><span class="cntr-lbl">관리형태</span><span class="cntr-val">{{ scope.row.cntrTypeName }}</span></div>
                </div>
              </div>
              <div>
                <p class="cntr-section-title">청구 일정</p>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  <div class="cntr-field"><span class="cntr-lbl">청구일</span>
                    <span class="cntr-val">{{ scope.row.billDate > 0 ? `매월 ${scope.row.billDate}일` : '-' }}</span>
                  </div>
                  <div class="cntr-field"><span class="cntr-lbl">납부기한</span>
                    <span class="cntr-val">{{ scope.row.dueMonthName }} {{ scope.row.dueDate > 0 ? `${scope.row.dueDate}일` : '' }}</span>
                  </div>
                  <div class="cntr-field"><span class="cntr-lbl">공급가 / 부가세</span>
                    <span class="cntr-val">{{ util.money(scope.row.supplyPrice) }} / {{ util.money(scope.row.vat) }}원</span>
                  </div>
                </div>
              </div>
              <div>
                <p class="cntr-section-title">담당자</p>
                <div style="display:flex;flex-direction:column;gap:7px;">
                  <div class="cntr-field"><span class="cntr-lbl">점검 담당자</span><span class="cntr-val">{{ scope.row.checkMemName }}</span></div>
                  <div class="cntr-field"><span class="cntr-lbl">영업 담당자</span><span class="cntr-val">{{ scope.row.salesMemName }}</span></div>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <p class="cntr-section-title">계산서 수신처</p>
                  <div style="display:flex;flex-direction:column;gap:7px;">
                    <div class="cntr-field"><span class="cntr-lbl">수신자</span><span class="cntr-val">{{ scope.row.building?.rcvName }}</span></div>
                    <div class="cntr-field"><span class="cntr-lbl">이메일</span><span class="cntr-val" style="font-size:11.5px;">{{ scope.row.building?.rcvEmail }}</span></div>
                  </div>
                </div>
                <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap;" @click.stop>
                  <button class="cntr-action-btn" @click="openEditModal(scope.row)">
                    <span class="material-symbols-outlined" style="font-size:13px;">edit</span>상세편집
                  </button>
                  <button class="cntr-action-btn cntr-action-btn--green">
                    <span class="material-symbols-outlined" style="font-size:13px;">autorenew</span>갱신
                  </button>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="compCntrNo" label="계약번호" min-width="120" align="left" header-align="center" sortable="custom">
          <template #default="scope">
            <span style="font-weight:700;color:#ED5C43;">{{ scope.row.compCntrNo }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="custCompany.compName" label="고객명" min-width="140" align="left" header-align="center" sortable="custom" />
        <el-table-column prop="building.bdName" label="건물명" min-width="160" align="left" header-align="center" sortable="custom">
          <template #default="scope">
            <span style="font-weight:600;">{{ scope.row.building?.bdName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="계약기간" min-width="200" align="center" header-align="center">
          <template #default="scope">
            <span :style="isExpiringSoon(scope.row.cntrEdate) ? 'color:#DC2626;font-weight:600;' : 'color:#6C757D;'">
              {{ util.viewDate(scope.row.cntrSdate) }} ~ {{ util.viewDate(scope.row.cntrEdate) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="계약금액" min-width="100" align="right" header-align="center">
          <template #default="scope">
            <span style="font-weight:600;font-variant-numeric:tabular-nums;">{{ util.money(scope.row.totalPrice) }}원</span>
          </template>
        </el-table-column>
        <el-table-column label="청구방법" min-width="85" align="center" header-align="center" prop="billType" sortable="custom">
          <template #default="scope">
            <span :class="billTypeClass(scope.row.billType)">{{ scope.row.billTypeName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="salesMemName" label="영업자" min-width="85" align="center" header-align="center" sortable="custom" />
        <el-table-column label="상태" min-width="90" align="center" header-align="center" prop="cntrStatName" sortable="custom">
          <template #default="scope">
            <span v-if="scope.row.cntrStat === '01' && isExpiringSoon30(scope.row.cntrEdate)" class="badge-red"><span class="dot dot-red"></span>만료예정</span>
            <span v-else-if="scope.row.cntrStat === '01'" class="badge-green"><span class="dot dot-green"></span>진행</span>
            <span v-else-if="scope.row.cntrStat === '02'" class="badge-gray"><span class="dot dot-gray"></span>종료</span>
            <span v-else>{{ scope.row.cntrStatName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="편집" min-width="75" align="center" header-align="center">
          <template #default="scope">
            <button style="padding:3px 10px;border:1px solid #E9ECEF;border-radius:4px;font-size:11px;color:#6C757D;background:white;cursor:pointer;white-space:nowrap;" @click.stop="openEditModal(scope.row)">상세편집</button>
          </template>
        </el-table-column>
      </el-table>

      <!-- Mirror 가로 스크롤바 -->
      <div class="hscroll-mirror" ref="hScrollRef" @scroll.passive="onHScroll">
        <div ref="hScrollInnerRef" style="height:1px;"></div>
      </div>
    </div>
  </div>

  <!-- ===== 상세편집 모달 ===== -->
  <el-dialog v-model="data.detail" width="860px" :close-on-click-modal="false" :destroy-on-close="false">
    <template #header>
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
        <div style="display:flex;align-items:center;gap:16px;">
          <span v-if="data.item.cntrSeq > 0" style="font-size:13px;color:#6C757D;">계약번호: <b style="color:#212529;">{{ data.item.compCntrNo }}</b></span>
          <span v-else style="font-size:13px;font-weight:700;color:#212529;">신규 계약 등록</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <button class="ct-btn-cancel" @click="data.detail = false">닫기</button>
          <button v-if="canWrite" class="ct-btn-save" @click="clickSave">저장</button>
        </div>
      </div>
    </template>

    <el-tabs v-model="detailTab">
      <el-tab-pane label="건물/기본" name="building">
        <div class="ct-section-label">건물정보 (점검대상)</div>
        <y-table>
          <colgroup><col width="15%"><col width="35%"><col width="15%"><col width="35%"></colgroup>
          <y-tr>
            <y-th>건물명</y-th>
            <y-td colspan="3">
              <el-input type="hidden" v-model="data.item.building.bdSeq" />
              <div style="display:flex;gap:4px;align-items:center;">
                <el-input v-model="data.item.building.bdName" style="flex:1;" />
                <button v-if="data.item.cntrSeq === 0" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="showBuildingList">찾기</button>
                <button v-if="canWrite && data.item.cntrSeq === 0" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="resetField('building')">신규</button>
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
                    <td style="text-align:left;"><el-input v-model="data.item.building.bdZipcode" style="width:100px" /></td>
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
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>계약/회계담당자</y-th>
            <y-td colspan="3">
              <el-checkbox v-model="data.item.taxMemSync" label="건물관리자와 동일" @change="clickTaxMemSync" />
              <table class="center">
                <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                <tbody>
                  <tr>
                    <th>담당자명</th>
                    <td><el-input v-model="data.item.taxMemName" :disabled="data.item.taxMemSync" /></td>
                  </tr>
                  <tr>
                    <th>연락처</th>
                    <td><el-input v-model="data.item.taxMemTel" :disabled="data.item.taxMemSync" /></td>
                    <th>이메일</th>
                    <td><el-input v-model="data.item.taxMemEmail" :disabled="data.item.taxMemSync" /></td>
                  </tr>
                </tbody>
              </table>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>관리형태</y-th>
            <y-td colspan="3">
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                <button class="mgmt-btn" :class="{ active: data.item.cntrType === '01' }" @click="data.item.cntrType = '01'">안전관리</button>
                <button class="mgmt-btn" :class="{ active: data.item.cntrType === '02' }" @click="data.item.cntrType = '02'">상주대행</button>
                <button class="mgmt-btn" :class="{ active: data.item.cntrType === '10' }" @click="data.item.cntrType = '10'">유지보수</button>
                <button class="mgmt-btn" :class="{ active: data.item.cntrType === '11' }" @click="data.item.cntrType = '11'">안전관리+유지보수</button>
                <button class="mgmt-btn" :class="{ active: data.item.cntrType === '12' }" @click="data.item.cntrType = '12'">상주대행+유지보수</button>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>점검 담당자</y-th>
            <y-td>
              <div style="display:flex;gap:3px;align-items:center;">
                <input class="finput" style="width:70px;" :value="data.item.checkMember?.memName" readonly />
                <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('check', true)">변경</button>
                <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="resetField('check')">삭제</button>
              </div>
            </y-td>
            <y-th>2nd 담당자</y-th>
            <y-td>
              <div style="display:flex;gap:3px;align-items:center;">
                <input class="finput" style="width:70px;" :value="data.item.subMember?.memName" readonly />
                <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('sub', true)">2nd변경</button>
                <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="resetField('sub')">삭제</button>
              </div>
            </y-td>
          </y-tr>
        </y-table>
      </el-tab-pane>

      <el-tab-pane label="고객정보" name="customer">
        <y-table>
          <y-tr>
            <y-th>고객명</y-th>
            <y-td colspan="3">
              <el-input type="hidden" v-model="data.item.custCompany.compSeq" />
              <div style="display:flex;gap:4px;align-items:center;">
                <el-input v-model="data.item.custCompany.compName" style="flex:1;" />
                <button style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="showCustomerList">찾기</button>
                <button v-if="canWrite" style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;font-weight:600;cursor:pointer;" @click="resetField('custCompany')">신규</button>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>사업자번호</y-th><y-td><el-input v-model="data.item.custCompany.bizNo" /></y-td>
            <y-th>대표자명</y-th><y-td><el-input v-model="data.item.custCompany.ceoName" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>업태</y-th><y-td><el-input v-model="data.item.custCompany.bizType" /></y-td>
            <y-th>종목</y-th><y-td><el-input v-model="data.item.custCompany.bizItem" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>전화번호</y-th><y-td><el-input v-model="data.item.custCompany.compTel" /></y-td>
            <y-th>팩스번호</y-th><y-td><el-input v-model="data.item.custCompany.compFax" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>이메일</y-th><y-td><el-input v-model="data.item.custCompany.compEmail" /></y-td>
            <y-th>우편번호</y-th><y-td><el-input v-model="data.item.custCompany.compZipcode" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>주소</y-th><y-td><el-input v-model="data.item.custCompany.compAddr" /></y-td>
            <y-th>상세주소</y-th><y-td><el-input v-model="data.item.custCompany.compAddrDtl" /></y-td>
          </y-tr>
        </y-table>
      </el-tab-pane>

      <el-tab-pane label="계약정보" name="contract">
        <y-table>
          <y-tr>
            <y-th>계약기간</y-th>
            <y-td colspan="3">
              <el-date-picker style="height:24px;width:150px;" v-model="data.item.cntrSdate" format="YYYY.MM.DD" value-format="YYYYMMDD" /> ~
              <el-date-picker style="height:24px;width:150px;" v-model="data.item.cntrEdate" format="YYYY.MM.DD" value-format="YYYYMMDD" />
            </y-td>
          </y-tr>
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
            <y-th>과세유형</y-th>
            <y-td>
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '01' }" @click="data.item.vatFlag = '01'; vatFlagChanged()">과세</button>
                <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '02' }" @click="data.item.vatFlag = '02'; vatFlagChanged()">비과세</button>
                <button class="mgmt-btn" :class="{ active: data.item.vatFlag === '03' }" @click="data.item.vatFlag = '03'; vatFlagChanged()">소매매출</button>
              </div>
            </y-td>
            <y-th>계산서발행</y-th>
            <y-td>
              <div style="display:flex;gap:4px;">
                <button class="mgmt-btn" :class="{ active: data.item.taxFlag === '01' }" @click="data.item.taxFlag = '01'">발행</button>
                <button class="mgmt-btn" :class="{ active: data.item.taxFlag === '02' }" @click="data.item.taxFlag = '02'">미발행</button>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>계약금액</y-th>
            <y-td colspan="3">
              <div><el-checkbox v-model="data.item.amountDirectInput" label="직접입력" @change="amountDirectInputChanged" /></div>
              공급가 <el-input v-model.number="data.item.supplyPrice" style="width:100px" @change="changeSupplyPrice" /> 원
              부가세 <el-input v-model.number="data.item.vat" :disabled="!data.item.amountDirectInput" style="width:100px" /> 원
              총액 <el-input v-model.number="data.item.totalPrice" :disabled="!data.item.amountDirectInput" style="width:100px" /> 원
              <div class="bc-row" style="margin-top:8px;">
                <span class="bc-label">금액 기준</span>
                <button class="mgmt-btn" :class="{ active: amountBasisVal === '01' }" @click="data.item.amountBasis = '01'">월 기준</button>
                <button class="mgmt-btn" :class="{ active: amountBasisVal === '02' }" @click="data.item.amountBasis = '02'">청구시점 1회분</button>
                <button class="mgmt-btn" :class="{ active: amountBasisVal === '03' }" @click="data.item.amountBasis = '03'">연간</button>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>청구 설정</y-th>
            <y-td colspan="3">
              <div class="bill-cfg">
                <div class="bc-row">
                  <span class="bc-label">청구주기</span>
                  <select class="fselect" v-model="billCyclePreset" style="width:84px;" @change="applyPreset">
                    <option value="01">매월</option><option value="02">격월</option><option value="03">분기</option>
                    <option value="04">반기</option><option value="05">연간</option><option value="09">수동</option>
                  </select>
                  <span style="margin-left:4px;">시작월</span>
                  <select class="fselect" v-model.number="billStartMonth" style="width:60px;" @change="applyPreset">
                    <option v-for="m in 12" :key="m" :value="m">{{ m }}월</option>
                  </select>
                  <span v-if="billSticker === '커스텀'" class="bc-custom">커스텀</span>
                  <span v-else-if="billSticker === '추천'" class="bc-cur">추천</span>
                </div>
                <div class="bc-row">
                  <span class="bc-label">청구하는 달</span>
                  <button v-for="m in 12" :key="m" type="button" class="bc-month" :class="{ on: isBillMonth(m) }" @click="toggleBillMonth(m)">{{ m }}</button>
                </div>
                <div v-if="billPreview" class="bc-preview">▶ {{ billPreview }}</div>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>청구(작성)일</y-th>
            <y-td>매월 <el-input v-model="data.item.billDate" style="width:50px" /> 일</y-td>
            <y-th>납부기한</y-th>
            <y-td>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <button class="mgmt-btn" :class="{ active: data.item.dueMonth === '01' }" @click="data.item.dueMonth = '01'">당월</button>
                <button class="mgmt-btn" :class="{ active: data.item.dueMonth === '02' }" @click="data.item.dueMonth = '02'">차월</button>
                <select class="fselect" v-model="data.item.dueDate" style="width:60px;margin-left:4px;">
                  <option v-for="d in data.dueDates" :key="d.id" :value="d.id">{{ d.name }}</option>
                </select>일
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
            <y-th>영업 담당자</y-th>
            <y-td colspan="3">
              <div style="display:flex;gap:4px;align-items:center;">
                <el-input type="hidden" v-model="data.item.salesMemSeq" />
                <input class="finput" style="width:90px;" :value="data.item.salesMemName" readonly />
                <button style="padding:2px 6px;background:#FFF7ED;color:#EA580C;border:1px solid #FED7AA;border-radius:3px;font-size:11px;cursor:pointer;" @click="showMemSearch('sales', true)">변경</button>
                <button v-if="canWrite" style="padding:2px 6px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:3px;font-size:11px;cursor:pointer;" @click="resetField('sales')">삭제</button>
              </div>
            </y-td>
          </y-tr>
          <y-tr>
            <y-th>세금계산서 비고</y-th>
            <y-td colspan="3"><el-input v-model="data.item.taxRemark" /></y-td>
          </y-tr>
          <y-tr>
            <y-th>계약 특이사항</y-th>
            <y-td colspan="3"><el-input v-model="data.item.remark" :rows="4" type="textarea" /></y-td>
          </y-tr>
        </y-table>
      </el-tab-pane>

      <el-tab-pane label="계산서/수신처" name="tax">
        <div class="ct-section-label">계산서 정보</div>
        <y-table>
          <y-tr>
            <y-th>계산서정보</y-th>
            <y-td colspan="3">
              <el-checkbox v-model="data.item.custBdSync" label="고객정보와 동일" @change="clickCustBdSyc" />
              <table class="center">
                <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                <tbody>
                  <tr>
                    <th>건물사업자명</th>
                    <td style="text-align:left;"><el-input v-model="data.item.building.bdBizName" style="width:265px" /></td>
                    <th>대표자명</th>
                    <td><el-input v-model="data.item.building.bdCeoName" :disabled="data.item.custBdSync" /></td>
                  </tr>
                  <tr>
                    <th>사업자번호</th>
                    <td><el-input v-model="data.item.building.bdBizNo" :disabled="data.item.custBdSync" /></td>
                    <th>종사업장</th>
                    <td><el-input v-model="data.item.building.bdBizBranch" maxlength="4" /></td>
                  </tr>
                  <tr>
                    <th>업태</th>
                    <td><el-input v-model="data.item.building.bdBizType" :disabled="data.item.custBdSync" /></td>
                    <th>종목</th>
                    <td><el-input v-model="data.item.building.bdBizItem" :disabled="data.item.custBdSync" /></td>
                  </tr>
                  <tr>
                    <th>주소</th>
                    <td><el-input v-model="data.item.building.bdBizAddr" :disabled="data.item.custBdSync" /></td>
                    <th>상세주소</th>
                    <td><el-input v-model="data.item.building.bdBizAddrDtl" :disabled="data.item.custBdSync" /></td>
                  </tr>
                  <tr>
                    <th>계산서 품목명</th>
                    <td>
                      <div style="display:flex;flex-direction:column;gap:6px;">
                        <div style="display:flex;gap:4px;">
                          <button class="mgmt-btn" :class="{ active: (data.item.building.taxItemType || '01') === '01' }" @click="data.item.building.taxItemType = '01'">적요명</button>
                          <button class="mgmt-btn" :class="{ active: data.item.building.taxItemType === '02' }" @click="data.item.building.taxItemType = '02'">직접입력</button>
                        </div>
                        <el-input v-model="data.item.building.taxItemName" :disabled="(data.item.building.taxItemType || '01') === '01'" />
                      </div>
                    </td>
                    <th>품목 비고</th>
                    <td><el-input v-model="data.item.building.taxItemRemark" /></td>
                  </tr>
                </tbody>
              </table>
            </y-td>
          </y-tr>
        </y-table>
        <div class="ct-section-label">수신처 정보</div>
        <y-table>
          <y-tr>
            <y-th>수신처 정보</y-th>
            <y-td colspan="3">
              <el-checkbox v-model="data.item.rcvSync" label="건물주소와 동일" @change="clickRcvSyc" />
              <table class="center">
                <colgroup><col width="12%"><col width="38%"><col width="12%"><col width="38%"></colgroup>
                <tbody>
                  <tr>
                    <th>우편번호</th>
                    <td style="text-align:left;"><el-input v-model="data.item.building.rcvZipcode" :disabled="data.item.rcvSync" style="width:100px" /></td>
                  </tr>
                  <tr>
                    <th>주소</th>
                    <td><el-input v-model="data.item.building.rcvAddr" :disabled="data.item.rcvSync" /></td>
                    <th>상세주소</th>
                    <td><el-input v-model="data.item.building.rcvAddrDtl" :disabled="data.item.rcvSync" /></td>
                  </tr>
                  <tr>
                    <th>수신자명</th>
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
            </y-td>
          </y-tr>
        </y-table>
      </el-tab-pane>

      <el-tab-pane label="첨부파일" name="files">
        <div v-if="!util.isEmpty(data.item.cntrSeq)" style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
          <el-upload :headers="headers" :multiple="true" :show-file-list="true" :auto-upload="false" v-model:file-list="data.item.files" style="display:inline-flex;">
            <button style="height:28px;padding:0 10px;background:#F0FDF4;color:#16A34A;border:1px solid #86EFAC;border-radius:4px;font-size:12px;cursor:pointer;white-space:nowrap;">파일 선택</button>
          </el-upload>
          <button style="height:28px;padding:0 10px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:4px;font-size:12px;cursor:pointer;white-space:nowrap;" @click="clickFileUpload">업로드</button>
        </div>
        <div style="border:1px solid #F1F5F9;border-radius:6px;overflow:hidden;">
          <table class="tbl" style="width:100%;border-collapse:collapse;">
            <thead>
              <tr>
                <th style="width:32px;"><input type="checkbox" style="accent-color:#ED5C43;" /></th>
                <th>등록일</th>
                <th>파일명</th>
                <th style="width:90px;text-align:center;">다운로드</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!data.item.fileList?.length">
                <td colspan="4" style="text-align:center;color:#9CA3AF;padding:40px 0;">데이터 없음</td>
              </tr>
              <tr v-for="file in data.item.fileList" :key="file.fileSeq">
                <td style="text-align:center;"><input type="checkbox" style="accent-color:#ED5C43;" @change="delRefChange($event, file)" /></td>
                <td>{{ util.timestampToDate(file.regDtm) }}</td>
                <td>{{ file.orgName }}</td>
                <td style="text-align:center;">
                  <button style="padding:2px 8px;background:#EEF2FF;color:#4F46E5;border:1px solid #C7D2FE;border-radius:3px;font-size:11px;cursor:pointer;" @click="download(file.fileSeq)">다운로드</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="canWrite" style="text-align:right;margin-top:6px;">
          <button style="padding:3px 10px;background:#FEF2F2;color:#DC2626;border:1px solid #FECACA;border-radius:4px;font-size:12px;cursor:pointer;" @click="deleteCompFile">선택삭제</button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-dialog>

  <!-- 직원목록 검색 팝업 -->
  <el-dialog v-model="data.visibleInspectors" width="680px" :show-close="false" :close-on-click-modal="true">
    <template #header>
      <div style="display:flex;align-items:center;justify-content:space-between;padding:0 4px;">
        <span style="font-size:14px;font-weight:700;color:#212529;">담당자 검색</span>
        <button style="background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:18px;line-height:1;" @click="data.visibleInspectors = false">✕</button>
      </div>
    </template>
    <div style="padding:0 4px;">
      <div style="display:flex;gap:6px;margin-bottom:12px;">
        <input class="flt-input" v-model="data.member.memName" placeholder="직원명을 입력하세요." style="flex:1;" @keyup.enter="searchMember(true)" />
        <button style="height:32px;padding:0 16px;background:#ED5C43;color:white;border:none;border-radius:7px;font-size:12.5px;font-weight:600;cursor:pointer;" @click="searchMember(true)">검색</button>
      </div>
      <div style="border:1px solid #F1F5F9;border-radius:6px;overflow:hidden;">
        <table class="tbl" style="width:100%;border-collapse:collapse;">
          <thead>
            <tr><th>아이디</th><th>이름</th><th>팀</th><th>이메일</th><th>연락처</th></tr>
          </thead>
          <tbody>
            <tr v-if="!data.memberList?.length">
              <td colspan="5" style="text-align:center;color:#9CA3AF;padding:30px 0;">검색 결과 없음</td>
            </tr>
            <tr v-for="mem in data.memberList" :key="mem.memSeq"
              style="cursor:pointer;"
              @click="clickSubmitInspector(mem)"
              @mouseenter="($event.currentTarget as HTMLElement).style.background='#FFF7F2'"
              @mouseleave="($event.currentTarget as HTMLElement).style.background=''">
              <td>{{ mem.memId }}</td><td>{{ mem.memName }}</td>
              <td>{{ mem.deptName }}</td><td>{{ mem.memEmail }}</td><td>{{ mem.memTel }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <template #footer>
      <button style="height:32px;padding:0 16px;border:1px solid #D1D5DB;border-radius:6px;font-size:12.5px;color:#6B7280;background:white;cursor:pointer;" @click="data.visibleInspectors = false">닫기</button>
    </template>
  </el-dialog>

  <!-- 건물 검색 팝업 -->
  <el-dialog v-model="data.visibleBuilding" width="800px">
    <div style="display:flex;gap:6px;margin-bottom:10px;margin-top:30px;">
      <el-autocomplete v-model="data.popBdName" :fetch-suggestions="buildingSearch" clearable
        value-key="bdName" placeholder="업체명/건물명" @clear="clearBuilding" @select="handleBuildingSelect"
        style="width:300px" />
    </div>
    <el-table :data="data.buildingList" highlight-current-row border height="400" ref="buildingListRef">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button v-if="scope.row.cntrStatName != '진행'" size="small" type="success" @click="selBuilding(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="bdName" label="건물명" header-align="center" align="left" width="180" />
      <el-table-column prop="cntrStatName" label="계약상태" header-align="center" align="left" width="80" />
      <el-table-column label="주소" header-align="center" align="left">
        <template #default="scope">{{ scope.row.bdAddr }} {{ scope.row.bdAddrDtl }}</template>
      </el-table-column>
      <el-table-column prop="custCompany.compName" label="고객명" header-align="center" align="left" width="120" />
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleBuilding = false">닫기</el-button>
    </template>
  </el-dialog>

  <!-- 고객업체 검색 팝업 -->
  <el-dialog v-model="data.visibleComp" width="800px">
    <div style="display:flex;gap:6px;margin-bottom:10px;margin-top:30px;">
      <el-autocomplete v-model="data.popCompName" :fetch-suggestions="compSearch" clearable
        value-key="compName" placeholder="업체명/건물명" @clear="clearCompany" @select="handleCustCompSelect"
        style="width:300px" />
    </div>
    <el-table :data="data.customerList" highlight-current-row border height="400">
      <el-table-column label="선택" header-align="center" align="left" width="60">
        <template #default="scope">
          <el-button size="small" type="success" @click="selCustCompany(scope.row)">선택</el-button>
        </template>
      </el-table-column>
      <el-table-column prop="compName" label="고객명" header-align="center" align="left" width="180" />
      <el-table-column prop="bizNo" label="사업자번호" header-align="center" align="left" width="120" :formatter="bizFmt" />
      <el-table-column prop="ceoName" label="대표자명" header-align="center" align="left" width="80" />
      <el-table-column label="소속건물" align="left" header-align="center" min-width="200">
        <template #default="scope">
          <div v-for="bd in scope.row.buildingList" :key="bd.bdSeq">{{ bd.bdName }}</div>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button size="small" @click="data.visibleComp = false">닫기</el-button>
    </template>
  </el-dialog>
</template>


<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { util, size } from '~/global'
import { useBillCycle } from '~/global/useBillCycle'
import { canShowWriteControls } from '~/access/menuRules'
import { User, Customer, Customercompanylist } from '~/models'
import Department from '~/models/department'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'
import Extra from '~/models/extra'
import request from '~/global/request'
import moment from 'moment'

const bizFmt = (_r: any, _c: any, v: any) => util.formatBizNo(v)
const telFmt = (_r: any, _c: any, v: any) => util.formatTel(v)

const { height } = size()
const store = useStore()
const route = useRoute()

const canWrite = computed(() => canShowWriteControls(store.getters['getUser']?.memType || '', String(route.name || '')))
const headers = { Authorization: 'Bearer ' + store.state.token }
const model = Customer

// ─── 아이템 초기값 ───
const item = {
  cntrSeq: 0,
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
  custBdSync: false,
  rcvSync: false,
  taxMemSyncFlag: '02',
  taxMemName: '',
  taxMemTel: '',
  taxMemEmail: '',
  billType: '02',
  taxFlag: '01',
  cntrStat: '01',
  vatFlag: '01',
  oldVatFlag: '',
  dueMonth: '01',
  dueDate: null,
  salesMemSeq: 0,
  salesMemName: '',
  taxRemark: '',
  remark: '',
  custCompany: { compSeq: 0, compName: '' },
  checkMember: { memSeq: 0, memName: '' },
  subMember: { memSeq: 0, memName: '' },
  building: {
    bdSeq: null, bdName: '',
    bdBizAddr: '', bdBizAddrDtl: '',
    taxItemType: '01', taxItemName: '', taxItemRemark: '',
  },
  files: [],
  fileList: [],
}

const userTemplate = {
  memSeq: 0, memId: '', memName: '', memEmail: '', memTel: '',
  memStat: '01', compSeq: 0,
  page: { pageNo: 1, pageSize: 50, totalCnt: 0 },
}

const data = reactive({
  session: { level: 0, company: 0 },
  page: { pageNo: 1, pageSize: 50 },
  items: [] as any[],
  total: 0,
  summary: { activeCnt: 0, expiringCnt: 0, totalPrice: 0, totalWeight: 0, totalRealWeight: 0 } as any,
  item: util.clone(item),
  detail: false,
  visibleBuilding: false,
  visibleComp: false,
  visibleInspectors: false,
  popBdName: '',
  popCompName: '',
  deptList: [] as any[],
  deptSearchName: '',
  memberList: [] as any[],
  buildingList: [] as any[],
  allBuildingList: [] as any[],
  customerList: [] as any[],
  allCustomerList: [] as any[],
  member: util.clone(userTemplate),
  memRoleType: null as string | null,
  search: {
    compCntrNo: '',
    building: { bdName: '' },
    custCompany: { compName: '', compSeq: null },
    billType: '',
    billTypes: '',
    cntrStat: '',
    vatFlag: '',
    vatFlags: '',
    salesMemName: '',
    deptSeq: null as number | null,
    cntrSdate: '',
    cntrEdate: '',
    page: {},
  },
  dueDates: [
    { id: '', name: '선택' },
    ...Array.from({ length: 31 }, (_, i) => ({ id: String(i + 1), name: String(i + 1) })),
  ],
})

// ─── 인라인 expand ───
const expandedRows = ref<string[]>([])
function handleExpandChange(row: any, expandedRowsList: any[]) {
  expandedRows.value = expandedRowsList.map((r: any) => String(r.cntrSeq))
}
function handleRowClick(row: any, column: any) {
  if (column?.type === 'selection') return
  const key = String(row.cntrSeq)
  const idx = expandedRows.value.indexOf(key)
  if (idx === -1) expandedRows.value.push(key)
  else expandedRows.value.splice(idx, 1)
}

// ─── 통계 카드 ───
const statFilter = ref('')
const activeCnt = computed(() => data.items.filter((r: any) => r.cntrStat === '01').length)
const expiringCnt = computed(() => data.items.filter((r: any) => r.cntrStat === '01' && isExpiringSoon30(r.cntrEdate)).length)
const endedCnt = computed(() => data.items.filter((r: any) => r.cntrStat === '02').length)

function clickStatCard(type: string) {
  statFilter.value = type
  if (type === '') {
    data.search.cntrStat = ''
  } else if (type === 'expiring') {
    data.search.cntrStat = '01'
  } else {
    data.search.cntrStat = type
  }
  clickSearch()
}

// ─── 청구방법 색상 ───
function billTypeClass(billType: string) {
  if (billType === '02') return 'bill-blue'
  if (billType === '04') return 'bill-orange'
  if (billType === '03') return 'bill-purple'
  return 'bill-gray'
}

// ─── 날짜 만료 체크 ───
function isExpiringSoon(dateStr: string): boolean {
  if (!dateStr || dateStr === '' || dateStr === '0000-00-00' || dateStr === '1000-01-01') return false
  let d = dateStr
  if (d.length === 8 && !d.includes('-')) d = `${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}`
  else if (d.includes('.')) d = d.replaceAll('.', '-')
  const end = new Date(d)
  if (isNaN(end.getTime())) return false
  const twoMonthsLater = new Date()
  twoMonthsLater.setMonth(twoMonthsLater.getMonth() + 2)
  return end <= twoMonthsLater
}

function isExpiringSoon30(dateStr: string): boolean {
  if (!dateStr || dateStr === '' || dateStr === '0000-00-00' || dateStr === '1000-01-01') return false
  let d = dateStr
  if (d.length === 8 && !d.includes('-')) d = `${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6,8)}`
  else if (d.includes('.')) d = d.replaceAll('.', '-')
  const end = new Date(d)
  if (isNaN(end.getTime())) return false
  const thirtyDaysLater = new Date()
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30)
  return end <= thirtyDaysLater
}

// ─── 필터 ───
const filterOpen = ref(false)
const ALL_BILL = ['01', '02', '03', '04', '05']
const ALL_VAT  = ['01', '02', '03']
const billSet = reactive(new Set<string>(['']))
const vatSet  = reactive(new Set<string>(['']))

function toggleBillType(val: string) {
  const allKeys = ['', ...ALL_BILL]
  if (val === '') {
    const everyOn = allKeys.every(k => billSet.has(k))
    allKeys.forEach(k => billSet.delete(k))
    if (!everyOn) allKeys.forEach(k => billSet.add(k))
  } else {
    billSet.has(val) ? billSet.delete(val) : billSet.add(val)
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
    vatSet.has(val) ? vatSet.delete(val) : vatSet.add(val)
    ALL_VAT.every(v => vatSet.has(v)) ? vatSet.add('') : vatSet.delete('')
  }
  const partial = ALL_VAT.filter(v => vatSet.has(v))
  data.search.vatFlags = (vatSet.has('') || partial.length === 0) ? '' : partial.map(v => `'${v}'`).join(',')
  data.search.vatFlag = ''
}

// ─── 검색 ───
const handleEnterKey = async (event: any) => {
  if (event.target) { event.target.blur(); await clickSearch() }
}

async function clickSearch() {
  await getItems(true)
}

function resetSearch() {
  data.search.custCompany = { compName: '', compSeq: null }
  data.search.building = { bdName: '' }
  data.search.compCntrNo = ''
  data.search.salesMemName = ''
  data.search.deptSeq = null
  data.deptSearchName = ''
  data.search.billType = ''
  data.search.billTypes = ''
  data.search.cntrStat = ''
  data.search.vatFlag = ''
  data.search.vatFlags = ''
  data.search.cntrSdate = ''
  data.search.cntrEdate = ''
  billSet.clear(); billSet.add('')
  vatSet.clear(); vatSet.add('')
  statFilter.value = ''
  clickSearch()
}

// ─── 목록 조회 ───
const isFetchingItems = ref(false)
const lastInfiniteTriggerScrollTop = ref<number | null>(null)

const getTableWrapEl = (): HTMLElement | null => {
  const el = (listRef.value as any)?.$el as HTMLElement | undefined
  return (el?.querySelector?.('.el-scrollbar__wrap') as HTMLElement | null) ?? null
}

async function getItems(reset?: boolean) {
  if (isFetchingItems.value) return

  if (reset !== true) {
    if (data.total > 0 && data.items.length >= data.total) return
    const wrapEl = getTableWrapEl()
    if (wrapEl) {
      const { scrollTop, scrollHeight, clientHeight } = wrapEl
      if (scrollHeight > Math.ceil(scrollTop + clientHeight)) return
      if (lastInfiniteTriggerScrollTop.value === scrollTop) return
      lastInfiniteTriggerScrollTop.value = scrollTop
    }
  } else {
    lastInfiniteTriggerScrollTop.value = null
  }

  isFetchingItems.value = true
  try {
    if (reset === true) {
      data.page.pageNo = 1
      data.items = []
      initData()
    } else {
      if (data.total < data.page.pageSize) return
    }
    data.search.page = data.page
    const searchPayload: any = { ...data.search }
    if (searchPayload.cntrStat === 'expiring') searchPayload.cntrStat = '01'
    if (data.search.deptSeq != null) searchPayload.bdMemDeptSeq = data.search.deptSeq
    const res: any = await model.listContractAndBuilding(searchPayload)
    const result = res.result
    if (result.code != 1) { util.alert(result.msg); return }

    if (reset === true && res.summary) {
      const s = res.summary
      data.summary = {
        activeCnt: Number(s.active_cnt ?? s.activeCnt ?? 0),
        expiringCnt: Number(s.expiring_cnt ?? s.expiringCnt ?? 0),
        totalPrice: Number(s.total_price ?? s.totalPrice ?? 0),
        totalWeight: Number(s.total_weight ?? s.totalWeight ?? 0),
        totalRealWeight: Number(s.total_real_weight ?? s.totalRealWeight ?? 0),
      }
    }

    const contractList = res.contractList
    const page = res.page
    data.page = page
    const items = contractList.map((item: any, i: number) => ({
      ...item,
      index: (data.page.pageNo - 1) * data.page.pageSize + i,
    }))
    if (reset === true || page.pageNo === 1) {
      data.items = items
    } else {
      data.items.push(...items)
    }
    if (page.pageNo === 1 || page.totalCnt > 0) data.total = page.totalCnt
    data.page.pageNo++
    nextTick(() => { initHScroll() })
  } finally {
    isFetchingItems.value = false
  }
}

async function initData() {
  const res: any = await Customer.init()
  const result = res.result
  if (result.code !== 1) return

  const customerList = res.customerList || []
  data.allCustomerList = Object.values(
    customerList.reduce((acc: any, company: any) => {
      const key = company.compSeq
      if (!acc[key]) acc[key] = { ...company, buildingList: [] }
      acc[key].buildingList.push(company.building)
      return acc
    }, {} as any)
  ).sort((a: any, b: any) => a.compName.localeCompare(b.compName))

  data.allBuildingList = customerList
    .filter((c: any) => c.building)
    .map(({ building, ...rest }: any) => ({ ...building, custCompany: { ...rest } }))
    .sort((a: any, b: any) => a.bdName?.localeCompare(b.bdName))

  data.customerList = util.clone(data.allCustomerList)
  data.buildingList = util.clone(data.allBuildingList)
}

// ─── 편집 모달 열기 ───
const detailTab = ref('building')

// 청구주기/청구월/금액기준 입력 로직 (공용 컴포저블)
const { billCyclePreset, billStartMonth, isBillMonth, applyPreset, toggleBillMonth,
  amountBasisVal, billSticker, billPreview, syncFromItem } = useBillCycle(() => data.item)

async function openEditModal(row: any) {
  const res: any = await model.selectContract(row.cntrSeq, row.bdSeq)
  if (util.checkResponse(res)) {
    const contract = res.contract
    if (util.isEmpty(contract.custCompany)) contract.custCompany = {}
    if (util.isEmpty(contract.checkMember)) contract.checkMember = {}
    if (util.isEmpty(contract.subMember)) contract.subMember = {}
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
    data.item = contract
    data.item.preCompCntrNo = data.item.compCntrNo
    if (data.item.taxMemSyncFlag === '01') data.item.taxMemSync = true
    else data.item.taxMemSync = false
    syncFromItem()   // 저장된 청구주기/시작월로 드롭다운 동기화
    await listCompFile()
  }
  detailTab.value = 'building'
  data.detail = true
}

function clickNew() {
  data.item = util.clone(item)
  detailTab.value = 'building'
  data.detail = true
}

// ─── 저장 ───
async function clickSave() {
  const payload = util.clone(data.item)
  // 저장 표준화: 표시용 하이픈 제거 → 숫자만(불가 시 원본 보존)
  if (payload.custCompany) {
    if (payload.custCompany.bizNo) payload.custCompany.bizNo = util.normalizeBizForSave(payload.custCompany.bizNo)
    if (payload.custCompany.compTel) payload.custCompany.compTel = util.normalizeTelForSave(payload.custCompany.compTel)
  }
  if (payload.building) {
    if (payload.building.bdBizNo) payload.building.bdBizNo = util.normalizeBizForSave(payload.building.bdBizNo)
    if (payload.building.bdManagerTel) payload.building.bdManagerTel = util.normalizeTelForSave(payload.building.bdManagerTel)
    if (payload.building.rcvTel) payload.building.rcvTel = util.normalizeTelForSave(payload.building.rcvTel)
  }
  if (payload.taxMemTel) payload.taxMemTel = util.normalizeTelForSave(payload.taxMemTel)
  util.loading(true)
  try {
    if (payload.cntrSeq > 0) {
      const res: any = await model.update(payload)
      if (!util.checkResponse(res)) { util.alert(res.result?.msg || '저장 실패'); return }
    } else {
      const res: any = await model.insert(payload)
      if (!util.checkResponse(res)) { util.alert(res.result?.msg || '저장 실패'); return }
    }
    util.alert('저장되었습니다.')
    const keepTab = detailTab.value
    const keepCntrSeq = payload.cntrSeq
    const keepBdSeq = payload.bdSeq
    await getItems(true)
    // 저장 후 같은 계약·같은 탭 유지 (신규는 닫음)
    if (keepCntrSeq > 0) {
      await openEditModal({ cntrSeq: keepCntrSeq, bdSeq: keepBdSeq })
      detailTab.value = keepTab
    } else {
      data.detail = false
    }
  } finally {
    util.loading(false)
  }
}

// ─── 파일 ───
async function clickFileUpload() {
  if (util.isEmpty(data.item.files)) { util.alert('파일을 선택해주세요.'); return }
  util.loading(true)
  const res = await Extra.fileUpload({ fileList: data.item.files, cntrSeq: data.item.cntrSeq, bdSeq: data.item.bdSeq })
  util.loading(false)
  if (util.checkResponse(res)) { util.alert('저장되었습니다.'); await listCompFile() }
  data.item.files = []
}

const delRef = ref<any[]>([])
function delRefChange(event: any, file: any) {
  if (event.target.checked) delRef.value.push(file)
  else delRef.value = delRef.value.filter((f: any) => f.fileSeq !== file.fileSeq)
}

async function deleteCompFile() {
  const seqs = delRef.value.map((f: any) => f.fileSeq)
  if (util.isEmpty(seqs)) { util.alert('선택된 파일이 없습니다.'); return }
  if (!confirm('삭제하시겠습니까?')) return
  util.loading(true)
  const res = await Extra.deleteCompFile(seqs.join(','))
  util.loading(false)
  if (util.checkResponse(res)) {
    data.item.fileList = data.item.fileList.filter((f: any) => !seqs.includes(f.fileSeq))
    util.alert('삭제되었습니다.')
  }
}

async function listCompFile() {
  const res: any = await Extra.listCompFile({ cntrSeq: data.item.cntrSeq, page: { pageSize: -1 } })
  if (util.checkResponse(res)) data.item.fileList = res.fileList
}

function download(fileSeq: number) {
  window.open(import.meta.env.VITE_API_URL + '/api/v1/download/file/' + fileSeq, '_blank')
}

// ─── 폼 필드 동기화 helpers ───
function clickTaxMemSync(val: any) {
  if (val) {
    data.item.taxMemName = data.item.building.bdManager || ''
    data.item.taxMemTel  = data.item.building.bdManagerTel || ''
    data.item.taxMemEmail = data.item.building.bdManagerEmail || ''
  }
}
function clickCustBdSyc(val: any) {
  if (val && data.item.custCompany) {
    data.item.building.bdBizName = data.item.custCompany.compName || ''
    data.item.building.bdCeoName = data.item.custCompany.ceoName || ''
    data.item.building.bdBizNo   = data.item.custCompany.bizNo || ''
    data.item.building.bdBizType = data.item.custCompany.bizType || ''
    data.item.building.bdBizItem = data.item.custCompany.bizItem || ''
    data.item.building.bdBizAddr = data.item.custCompany.compAddr || ''
    data.item.building.bdBizAddrDtl = data.item.custCompany.compAddrDtl || ''
  }
}
function clickRcvSyc(val: any) {
  if (val && data.item.building) {
    data.item.building.rcvZipcode = data.item.building.bdZipcode || ''
    data.item.building.rcvAddr    = data.item.building.bdAddr || ''
    data.item.building.rcvAddrDtl = data.item.building.bdAddrDtl || ''
  }
}
function vatFlagChanged() {
  if (!data.item.amountDirectInput) changeSupplyPrice()
}
function amountDirectInputChanged() {
  if (!data.item.amountDirectInput) changeSupplyPrice()
}
function changeSupplyPrice() {
  const supply = Number(data.item.supplyPrice) || 0
  if (!data.item.amountDirectInput) {
    if (data.item.vatFlag === '01') {
      data.item.vat = Math.round(supply * 0.1)
    } else {
      data.item.vat = 0
    }
    data.item.totalPrice = supply + (Number(data.item.vat) || 0)
  }
}

// ─── 담당자 검색 ───
function showMemSearch(type: string, reset: boolean) {
  searchMember(reset)
  data.memRoleType = type
  data.visibleInspectors = true
}
async function searchMember(reset: boolean) {
  if (reset) data.member.page = { pageNo: 1, pageSize: 50 }
  const res: any = await Extra.usersearch({ memName: data.member.memName, memStat: '02', page: data.member.page })
  if (util.checkResult(res.result)) {
    const page = res.page
    if (reset || page.pageNo === 1) data.memberList = res.memberList
    else data.memberList.push(...res.memberList)
    data.member.page.pageNo++
    data.member.page.totalCnt = page.totalCnt
  }
}
function clickSubmitInspector(mem: any) {
  if (data.memRoleType === 'sales') {
    data.item.salesMemSeq = mem.memSeq
    data.item.salesMemName = mem.memName
  } else if (data.memRoleType === 'sub') {
    data.item.subMember = mem
  } else {
    data.item.checkMember = mem
  }
  data.visibleInspectors = false
}
function resetField(type: string) {
  switch (type) {
    case 'check':  data.item.checkMember = { memSeq: 0, memName: '' }; break
    case 'sub':    data.item.subMember   = { memSeq: 0, memName: '' }; break
    case 'sales':  data.item.salesMemSeq = 0; data.item.salesMemName = ''; break
    case 'custCompany': data.item.custCompany = { compSeq: 0, compName: '' }; break
    case 'building':    data.item.building = util.clone(item.building); break
  }
}

// ─── 건물/고객 검색 팝업 ───
function showBuildingList() {
  data.buildingList = util.clone(data.allBuildingList)
  data.popBdName = ''
  data.visibleBuilding = true
}
function showCustomerList() {
  data.customerList = util.clone(data.allCustomerList)
  data.popCompName = ''
  data.visibleComp = true
}
function selBuilding(bd: any) {
  data.item.building = util.clone(bd)
  data.visibleBuilding = false
}
function selCustCompany(company: any) {
  data.item.custCompany = util.clone(company)
  data.visibleComp = false
}
function clearBuilding() { data.buildingList = util.clone(data.allBuildingList) }
function clearCompany()  { data.customerList = util.clone(data.allCustomerList) }
const buildingSearch = (str: string, cb: any) => cb(str ? data.allBuildingList.filter((b: any) => b.bdName?.toLowerCase().includes(str.toLowerCase())) : data.allBuildingList)
const compSearch     = (str: string, cb: any) => cb(str ? data.allCustomerList.filter((c: any) => c.compName?.toLowerCase().includes(str.toLowerCase())) : data.allCustomerList)
function handleBuildingSelect(bd: any) { data.buildingList = data.allBuildingList.filter((b: any) => b.bdSeq === bd.bdSeq) }
function handleCustCompSelect(c: any)  { data.customerList = data.allCustomerList.filter((x: any) => x.compSeq === c.compSeq) }

// ─── autocomplete 직원 검색 ───
const salesAutoKey = ref(0)
const salesAutoRef = ref<any>(null)

function fetchSalesMem(query: string, callback: (r: any[]) => void) {
  const q = query?.trim() ?? ''
  request({ method: 'GET', url: `/api/v1/company/contract/salesMemList?salesMemName=${encodeURIComponent(q)}` })
    .then((res: any) => callback((res?.salesMemList ?? []).map((name: string) => ({ value: name }))))
    .catch(() => callback([]))
}

function clearSalesAndOpen() {
  data.search.salesMemName = ''
  salesAutoKey.value++
  nextTick(() => { salesAutoRef.value?.focus() })
}

// ─── 팀조직 autocomplete ───
const deptAutoKey = ref(0)
const deptAutoRef = ref<any>(null)

function fetchDept(query: string, callback: (r: any[]) => void) {
  const q = query?.trim().toLowerCase() ?? ''
  const list = data.deptList.filter((d: any) =>
    d.deptSeq == null || !q || d.deptName.toLowerCase().includes(q)
  )
  callback(list.map((d: any) => ({ value: d.deptName, deptSeq: d.deptSeq ?? null })))
}

function clearDeptAndOpen() {
  data.search.deptSeq = null
  data.deptSearchName = ''
  deptAutoKey.value++
  nextTick(() => { deptAutoRef.value?.focus() })
}

// ─── 정렬 ───
const handleSortChange = ({ prop, order }: any) => {
  const map: Record<string, string> = {
    compCntrNo:           'ct.comp_cntr_no',
    'custCompany.compName': 'cu.comp_name',
    'building.bdName':    'b.bd_name',
    cntrStatName:         'ct.cntr_stat',
    billType:             'ct.bill_type',
    salesMemName:         'ct.sales_mem_name',
  }
  const orderType = map[prop] || prop
  if (!orderType) return
  ;(data.page as any).orderType = orderType
  ;(data.page as any).orderBy = order === 'ascending' ? 'asc' : 'desc'
  getItems(true)
}

// ─── 엑셀 다운로드 ───
function clickExcel() {
  const url = `/api/v1/download/contract/excel?${util.objectToQueryString(data.search)}`
  const filename = `건물계약목록-${moment().format('YYYY-MM-DD')}.xlsx`
  util.download(store, url, filename)
}

// ─── Mirror 가로 스크롤바 ───
const hScrollRef = ref<HTMLElement | null>(null)
const hScrollInnerRef = ref<HTMLElement | null>(null)
const listRef = ref<InstanceType<typeof ElTable>>()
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

const changeList = (val: any) => { /* selection change */ }

// ─── 라이프사이클 ───
onMounted(async () => {
  data.session = store.getters['getUser']
  util.loading(true)
  const deptRes: any = await Department.list()
  if (deptRes?.deptList) {
    data.deptList = [{ deptSeq: null, deptName: '전체' }, ...deptRes.deptList]
  }
  await getItems(true)
  util.loading(false)
  nextTick(() => { initHScroll() })
})
</script>


<style scoped>
/* 청구 설정 */
.bill-cfg { display:flex; flex-direction:column; gap:7px; }
.bc-row { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
.bc-label { display:inline-block; min-width:64px; font-size:12px; font-weight:600; color:#4B5563; }
.bc-month { width:30px; height:28px; border:1px solid #D1D5DB; border-radius:5px; background:#fff; color:#6B7280; font-size:12px; cursor:pointer; }
.bc-month.on { background:#ED5C43; color:#fff; border-color:#ED5C43; font-weight:700; }
.bc-custom { font-size:11px; font-weight:700; color:#92400E; background:#FEF3C7; padding:2px 8px; border-radius:10px; }
.bc-cur { font-size:11px; font-weight:700; color:#065F46; background:#D1FAE5; padding:2px 8px; border-radius:10px; }
.bc-preview { font-size:12px; color:#0369A1; background:#F0F9FF; border:1px solid #BAE6FD; border-radius:5px; padding:5px 10px; }
/* stat-card */
.stat-card { background:white; border:1px solid #E9ECEF; border-radius:10px; padding:14px 18px; cursor:pointer; transition:box-shadow .15s; }
.stat-card:hover { box-shadow:0 2px 8px rgba(0,0,0,.07); }
.stat-card.active { border-color:#ED5C43; box-shadow:0 0 0 1px #ED5C43; }

/* 인라인 확장 상세 */
.cntr-expand-inner {
  padding:16px 20px;
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:16px;
  background:#FAFBFC;
}
.cntr-section-title { font-size:11px; font-weight:700; color:#3B82F6; letter-spacing:.04em; margin-bottom:8px; }
.cntr-field { display:flex; flex-direction:column; gap:3px; }
.cntr-lbl { font-size:11px; color:#94A3B8; }
.cntr-val { font-size:12.5px; color:#212529; font-weight:500; }

/* 인라인 버튼 */
.cntr-action-btn {
  display:inline-flex; align-items:center; gap:3px;
  padding:5px 12px; background:white; border:1px solid #D1D5DB;
  border-radius:5px; font-size:11.5px; color:#374151; cursor:pointer;
}
.cntr-action-btn--green { background:#F0FDF4; border-color:#86EFAC; color:#16A34A; }
</style>
