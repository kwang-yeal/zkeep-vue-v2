<template>
  <div class="db-page">

    <!-- 조회 필터 -->
    <div class="db-filter-bar">
      <div class="db-filter-group">
        <span class="db-filter-label">기간</span>
        <div class="db-seg-group">
          <button v-for="p in periodOpts" :key="p.value"
            :class="['db-seg-btn', { active: filter.period === p.value }]"
            @click="setPeriod(p.value)">{{ p.label }}</button>
        </div>
        <template v-if="filter.period === 'custom'">
          <input type="date" class="db-date-inp" v-model="filter.dateFrom" />
          <span class="db-filter-sep">–</span>
          <input type="date" class="db-date-inp" v-model="filter.dateTo" />
        </template>
      </div>
      <div class="db-filter-vdivider"></div>
      <div class="db-filter-group">
        <span class="db-filter-label">대상</span>
        <div class="db-seg-group">
          <button v-for="t in targetOpts" :key="t.value"
            :class="['db-seg-btn', { active: filter.targetType === t.value }]"
            @click="setTargetType(t.value)">{{ t.label }}</button>
        </div>
        <select v-if="filter.targetType === 'member' && allMembers.length > 0"
          v-model="filter.memberSeq" class="db-select-sm">
          <option value="">전체 직원</option>
          <option v-for="m in memberList" :key="m.memSeq" :value="String(m.memSeq)">{{ m.memName }}</option>
        </select>
        <select v-if="filter.targetType === 'dept' && allDepts.length > 0"
          v-model="filter.deptSeq" class="db-select-sm">
          <option value="">전체</option>
          <option v-for="d in deptList" :key="d.deptSeq" :value="String(d.deptSeq)">{{ d.deptName }}</option>
        </select>
      </div>
      <div class="db-filter-right">
        <span v-if="filter.period !== 'custom'" class="db-period-badge">{{ periodLabel }}</span>
        <button class="db-btn-ghost" @click="reload" title="새로고침">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
        </button>
        <button class="db-btn-primary" @click="reload">조회</button>
        <button v-if="!editMode" class="db-btn-edit" @click="enterEditMode">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
          </svg>
          위젯 편집
        </button>
      </div>
    </div>

    <!-- 편집 툴바 -->
    <div class="db-edit-toolbar" :class="{ show: editMode }">
      <span class="db-edit-hint">위젯을 드래그하거나 오른쪽 하단을 끌어 크기를 조정하세요</span>
      <div class="db-edit-actions">
        <button class="db-edit-btn reset" @click="resetLayout">초기화</button>
        <button class="db-edit-btn cancel" @click="cancelEdit">취소</button>
        <button class="db-edit-btn save" @click="saveLayout">저장</button>
      </div>
    </div>

    <!-- Gridstack 위젯 컨테이너 -->
    <div class="grid-stack" id="dashGrid">

      <!-- 점검 진행 현황 -->
      <div class="grid-stack-item" gs-id="w-inspect" gs-x="0" gs-y="0" gs-w="8" gs-h="12" gs-min-w="4" gs-min-h="10">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <div class="db-card-hd-left">
                <h3 class="db-card-title">점검 진행 현황</h3>
                <span class="db-period-badge ml8">{{ periodLabel }}</span>
              </div>
              <router-link :to="{ name: 'ManagementInspect' }" class="db-more-link">상세 보기 →</router-link>
            </div>
            <div v-if="inspect.total === 0" class="db-empty-state">
              <div class="db-empty-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <p class="db-empty-title">해당 기간에 점검 데이터가 없습니다</p>
              <p class="db-empty-sub">기간을 조정하거나 점검 일정을 등록해 주세요.</p>
            </div>
            <div v-else class="db-inspect-body">
              <div class="db-donut-area">
                <div class="db-donut-container">
                  <div class="db-donut" :style="donutStyle"></div>
                  <div class="db-donut-center">
                    <div class="db-donut-pct">{{ donePct }}%</div>
                    <div class="db-donut-lbl">완료율</div>
                  </div>
                </div>
                <div class="db-legend-list">
                  <div v-for="seg in inspectSegments" :key="seg.label" class="db-legend-row"
                    @click="goFiltered('ManagementInspect', seg.statParam ? { insStat: seg.statParam } : {})">
                    <span class="db-legend-dot" :style="{ background: seg.color }"></span>
                    <span class="db-legend-label">{{ seg.label }}</span>
                    <span class="db-legend-cnt">{{ seg.cnt }}<small>건</small></span>
                    <span class="db-legend-bar-wrap">
                      <span class="db-legend-bar-fill" :style="{ width: seg.pct+'%', background: seg.color, opacity: 0.3 }"></span>
                    </span>
                    <span class="db-legend-pct">{{ seg.pct }}%</span>
                  </div>
                </div>
              </div>
              <div class="db-team-area">
                <div class="db-team-hd">
                  <span class="db-team-title">직원별 점검 완료율</span>
                  <span class="db-team-hint">총 {{ inspect.total }}건 기준</span>
                </div>
                <div v-if="teamProgress.length === 0" class="db-bars-empty">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                  <span>직원 점검 데이터가 없습니다</span>
                </div>
                <div v-else class="db-bars db-scroll">
                  <div v-for="item in teamProgress" :key="item.memSeq" class="db-bar-row"
                    @click="goFiltered('ManagementInspect')">
                    <span class="db-bar-name">{{ item.name }}</span>
                    <div class="db-bar-track">
                      <div class="db-bar-fill" :style="{ width: item.pct+'%', background: barColor(item.pct) }"></div>
                    </div>
                    <span class="db-bar-num">{{ item.done }}/{{ item.total }}</span>
                    <span class="db-bar-val" :style="{ color: barColor(item.pct) }">{{ item.pct }}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 오늘 해야 할 일 -->
      <div class="grid-stack-item" gs-id="w-today" gs-x="0" gs-y="12" gs-w="8" gs-h="11" gs-min-w="4" gs-min-h="10">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">오늘 해야 할 일</h3>
              <span class="db-today-date">{{ todayLabel }}</span>
            </div>
            <div class="db-today-grid" ref="todayGridRef">
              <div class="db-tc db-tc--inspect"
                @click="goFiltered('ManagementInspect', { 'page.startDate': todayKey, 'page.endDate': todayKey })">
                <div class="db-tc-icon-wrap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="3" y="4" width="18" height="18" rx="2"/>
                    <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                    <line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                </div>
                <div class="db-tc-label">오늘 점검</div>
                <div class="db-tc-num">{{ todayInspect.total }}<span class="db-tc-unit">건</span></div>
                <div class="db-tc-meta">
                  완료 <b>{{ todayInspect.done }}</b> · 미완료
                  <b :class="todayInspect.remaining > 0 ? 'c-warn' : ''">{{ todayInspect.remaining }}</b>
                </div>
              </div>
              <div class="db-tc db-tc--expire"
                @click="goFiltered('ManagementCustomer', { expireWithin: '30' })">
                <div class="db-tc-icon-wrap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                    <polyline points="14 2 14 8 20 8"/>
                    <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
                  </svg>
                </div>
                <div class="db-tc-label">계약 만료 예정</div>
                <div class="db-tc-num" :class="stats.expiringCnt > 0 ? 'c-danger' : ''">
                  {{ stats.expiringCnt ?? 0 }}<span class="db-tc-unit">건</span>
                </div>
                <div class="db-tc-meta">30일 이내 만료</div>
              </div>
              <div class="db-tc db-tc--unpaid"
                @click="goFiltered('ManagementBilling', { billStat: '01' })">
                <div class="db-tc-icon-wrap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                </div>
                <div class="db-tc-label">미수금</div>
                <div class="db-tc-num" :class="stats.billUnpaid > 0 ? 'c-danger' : ''">
                  {{ stats.billUnpaid > 0 ? moneyFmt(stats.billUnpaid) : '0' }}<span class="db-tc-unit">{{ stats.billUnpaid > 0 ? '원' : '' }}</span>
                </div>
                <div class="db-tc-meta">이번달 미납 청구</div>
              </div>
              <div class="db-tc db-tc--delayed"
                @click="goFiltered('ManagementInspect', {})">
                <div class="db-tc-icon-wrap">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                  </svg>
                </div>
                <div class="db-tc-label">지연 점검</div>
                <div class="db-tc-num" :class="inspect.delayed > 0 ? 'c-danger' : ''">
                  {{ inspect.delayed }}<span class="db-tc-unit">건</span>
                </div>
                <div class="db-tc-meta">기간 내 미완료</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 운영 KPI -->
      <div class="grid-stack-item" gs-id="w-kpi" gs-x="0" gs-y="23" gs-w="8" gs-h="12" gs-min-w="4" gs-min-h="10">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">운영 KPI</h3>
              <span class="db-period-badge">{{ periodLabel }}</span>
            </div>
            <div class="db-kpi-grid" ref="kpiGridRef">
              <div class="db-kc" @click="goFiltered('ManagementCustomercompany')">
                <div class="db-kc-head">
                  <span class="db-kc-icon db-kc-icon--brand">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                      <polyline points="9 22 9 12 15 12 15 22"/>
                    </svg>
                  </span>
                  <span class="db-kc-name">고객 현황</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" style="margin-left:auto"><polyline points="9 18 15 12 9 6"/></svg>
                </div>
                <div class="db-kc-main">
                  <span class="db-kc-num">{{ stats.cntrCnt ?? 0 }}</span>
                  <span class="db-kc-unit">개소</span>
                </div>
                <div class="db-kc-sublabel">활성 계약 수</div>
                <div class="db-kc-subs">
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementCustomer', { expireWithin: '30' })">
                    <span>만료 예정</span>
                    <span :class="stats.expiringCnt > 0 ? 'c-warn fw6' : 'fw6'">{{ stats.expiringCnt ?? 0 }}건</span>
                  </div>
                </div>
              </div>
              <div class="db-kc" @click="goFiltered('ManagementBilling')">
                <div class="db-kc-head">
                  <span class="db-kc-icon db-kc-icon--green">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
                      <polyline points="16 7 22 7 22 13"/>
                    </svg>
                  </span>
                  <span class="db-kc-name">거래 실적</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" style="margin-left:auto"><polyline points="9 18 15 12 9 6"/></svg>
                </div>
                <div class="db-kc-main">
                  <span class="db-kc-num">{{ moneyFmt(stats.billMonthly ?? 0) }}</span>
                  <span class="db-kc-unit">원</span>
                </div>
                <div class="db-kc-sublabel">이번달 청구 합계</div>
                <div class="db-kc-subs">
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementBilling', { billStat: '01' })">
                    <span>미수금</span>
                    <span :class="stats.billUnpaid > 0 ? 'c-danger fw6' : 'fw6'">{{ moneyFmtShort(stats.billUnpaid ?? 0) }}원</span>
                  </div>
                </div>
              </div>
              <div class="db-kc" @click="goFiltered('ManagementInspect')">
                <div class="db-kc-head">
                  <span class="db-kc-icon db-kc-icon--blue">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                  <span class="db-kc-name">점검 현황</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" style="margin-left:auto"><polyline points="9 18 15 12 9 6"/></svg>
                </div>
                <div class="db-kc-main">
                  <span class="db-kc-num">{{ inspect.total }}</span>
                  <span class="db-kc-unit">건</span>
                </div>
                <div class="db-kc-sublabel">기간 내 전체 점검</div>
                <div class="db-kc-subs">
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementInspect', { insStat: '03' })">
                    <span>완료</span><span class="c-brand fw6">{{ inspect.done }}건</span>
                  </div>
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementInspect', { insStat: '02' })">
                    <span>진행중</span><span class="c-blue fw6">{{ inspect.inProgress }}건</span>
                  </div>
                </div>
              </div>
              <div class="db-kc" @click="goFiltered('ManagementInspectDefect')">
                <div class="db-kc-head">
                  <span class="db-kc-icon db-kc-icon--amber">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                      <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                    </svg>
                  </span>
                  <span class="db-kc-name">지연 · 결함</span>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="2" style="margin-left:auto"><polyline points="9 18 15 12 9 6"/></svg>
                </div>
                <div class="db-kc-main">
                  <span class="db-kc-num" :class="inspect.delayed > 0 ? 'c-danger' : ''">{{ inspect.delayed }}</span>
                  <span class="db-kc-unit">건</span>
                </div>
                <div class="db-kc-sublabel">기간 내 지연 점검</div>
                <div class="db-kc-subs">
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementInspect', { insStat: '01' })">
                    <span>예정</span><span class="fw6">{{ inspect.scheduled }}건</span>
                  </div>
                  <div class="db-kc-sub" @click.stop="goFiltered('ManagementInspect', {})">
                    <span>지연</span><span :class="inspect.delayed > 0 ? 'c-danger fw6' : 'fw6'">{{ inspect.delayed }}건</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 공지사항 (하단 좌) -->
      <div class="grid-stack-item" gs-id="w-notice-b" gs-x="0" gs-y="35" gs-w="4" gs-h="12" gs-min-w="3" gs-min-h="8">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">공지사항</h3>
            </div>
            <div v-if="notices.length === 0" class="db-empty-state sm">
              <div class="db-empty-icon sm">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
              </div>
              <p class="db-empty-title">등록된 공지사항이 없습니다</p>
            </div>
            <ul v-else class="db-list db-scroll">
              <li v-for="(n, i) in notices" :key="i" class="db-list-item">
                <span class="db-list-dot"></span>
                <span class="db-list-title">{{ n.title }}</span>
                <span class="db-list-meta">{{ n.date }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 이번달 점검 요약 (하단 우) -->
      <div class="grid-stack-item" gs-id="w-summary" gs-x="4" gs-y="35" gs-w="4" gs-h="12" gs-min-w="3" gs-min-h="8">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">이번달 점검 요약</h3>
              <span class="db-period-badge">{{ monthLabel }}</span>
            </div>
            <div class="db-stat-rows">
              <div class="db-stat-row" @click="goFiltered('ManagementInspect')">
                <span class="db-stat-dot" style="background:#E2E8F0"></span>
                <span class="db-stat-label">전체</span>
                <div class="db-stat-bar-wrap">
                  <div class="db-stat-bar" style="background:#E2E8F0;width:100%"></div>
                </div>
                <span class="db-stat-val">{{ monthInspect.total }}건</span>
              </div>
              <div class="db-stat-row" @click="goFiltered('ManagementInspect', { insStat: '03' })">
                <span class="db-stat-dot" style="background:#22C55E"></span>
                <span class="db-stat-label">완료</span>
                <div class="db-stat-bar-wrap">
                  <div class="db-stat-bar" :style="{ background:'#22C55E', width: monthBarPct(monthInspect.done)+'%' }"></div>
                </div>
                <span class="db-stat-val c-green">{{ monthInspect.done }}건</span>
              </div>
              <div class="db-stat-row" @click="goFiltered('ManagementInspect', { insStat: '02' })">
                <span class="db-stat-dot" style="background:#3B82F6"></span>
                <span class="db-stat-label">진행중</span>
                <div class="db-stat-bar-wrap">
                  <div class="db-stat-bar" :style="{ background:'#3B82F6', width: monthBarPct(monthInspect.progress)+'%' }"></div>
                </div>
                <span class="db-stat-val c-blue">{{ monthInspect.progress }}건</span>
              </div>
              <div class="db-stat-row" @click="goFiltered('ManagementInspect', { insStat: '01' })">
                <span class="db-stat-dot" style="background:#CBD5E1"></span>
                <span class="db-stat-label">예정</span>
                <div class="db-stat-bar-wrap">
                  <div class="db-stat-bar" :style="{ background:'#CBD5E1', width: monthBarPct(monthInspect.scheduled)+'%' }"></div>
                </div>
                <span class="db-stat-val">{{ monthInspect.scheduled }}건</span>
              </div>
              <div class="db-stat-row" @click="goFiltered('ManagementInspect', { insStat: '10' })">
                <span class="db-stat-dot" style="background:#EF4444"></span>
                <span class="db-stat-label">지연</span>
                <div class="db-stat-bar-wrap">
                  <div class="db-stat-bar" :style="{ background:'#EF4444', width: monthBarPct(monthInspect.delayed)+'%' }"></div>
                </div>
                <span class="db-stat-val" :class="monthInspect.delayed > 0 ? 'c-danger' : ''">{{ monthInspect.delayed }}건</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 직원 일정 캘린더 (우측) -->
      <div class="grid-stack-item" gs-id="w-schedule" gs-x="8" gs-y="0" gs-w="4" gs-h="19" gs-min-w="3" gs-min-h="14">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card db-cal-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd db-cal-hd">
              <h3 class="db-card-title">직원 일정</h3>
              <select v-model="selectedMember" class="db-select-sm">
                <option value="all">전체 직원</option>
                <option v-for="m in memberList" :key="m.memSeq" :value="String(m.memSeq)">{{ m.memName }}</option>
              </select>
            </div>
            <div class="db-cal">
              <div class="db-cal-nav">
                <button class="db-cal-nav-btn" @click="prevMonth">‹</button>
                <span class="db-cal-month">{{ calYear }}년 {{ calMonth }}월</span>
                <button class="db-cal-nav-btn" @click="nextMonth">›</button>
              </div>
              <div class="db-cal-grid">
                <div v-for="d in ['일','월','화','수','목','금','토']" :key="d"
                  :class="['db-cal-dow', d==='일'?'sun': d==='토'?'sat':'']">{{ d }}</div>
                <div v-for="(day, idx) in calendarDays" :key="idx"
                  :class="['db-cal-day',
                    { empty: !day,
                      today: day!==null && isToday(day),
                      selected: day!==null && isSelected(day),
                      'has-ev': day!==null && hasDayEvent(day),
                      sun: !!(idx%7===0 && day),
                      sat: !!(idx%7===6 && day)
                    }]"
                  @click="day!==null && selectDay(day)">
                  <span v-if="day!==null">{{ day }}</span>
                  <span v-if="day!==null && hasDayEvent(day)" class="db-cal-dot"></span>
                </div>
              </div>
            </div>
            <div class="db-schedule-wrap">
              <div class="db-schedule-hd">
                {{ selectedDateLabel }}
                <span v-if="selectedMember !== 'all'" class="db-schedule-hd-member">
                  · {{ memberName(selectedMember) }}
                </span>
              </div>
              <div v-if="selectedSchedule.length === 0" class="db-schedule-empty">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.5">
                  <rect x="3" y="4" width="18" height="18" rx="2"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                <span>일정이 없습니다</span>
              </div>
              <div v-else class="db-schedule-list db-scroll">
                <div v-for="(ev, i) in selectedSchedule" :key="i" class="db-schedule-item"
                  @click="goFiltered('ManagementInspect', { 'page.startDate': calDateKey(selectedDay), 'page.endDate': calDateKey(selectedDay) })">
                  <span class="db-sch-time">{{ ev.time }}</span>
                  <span :class="['db-sch-dot', ev.status]"></span>
                  <div class="db-sch-info">
                    <span class="db-sch-site">{{ ev.site }}</span>
                    <span class="db-sch-who">{{ ev.memName }}</span>
                  </div>
                  <span :class="['db-sch-badge', ev.status]">{{ statusLabel(ev.status) }}</span>
                </div>
              </div>
            </div>
            <div class="db-cal-footer">
              <router-link :to="{ name: 'ManagementInspect' }" class="db-more-link">전체 일정 보기 →</router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- 최근 공지사항 (우측 중) -->
      <div class="grid-stack-item" gs-id="w-notice-s" gs-x="8" gs-y="19" gs-w="4" gs-h="12" gs-min-w="3" gs-min-h="8">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">공지사항</h3>
              <router-link :to="{ name: 'ManagementNotice' }" class="db-more-link">더보기 →</router-link>
            </div>
            <div v-if="recentNotices.length === 0" class="db-empty-state sm">
              <p class="db-empty-title">공지사항이 없습니다</p>
            </div>
            <ul v-else class="db-notice-list">
              <li v-for="n in recentNotices" :key="n.seq" class="db-notice-item"
                @click="goNoticeDetail(n)">
                <span v-if="n.impYn === 'Y'" class="notice-imp">중요</span>
                <span class="notice-title">{{ n.title }}</span>
                <span class="notice-date">{{ fmtNoticeDate(n.regDtm) }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- 최근 활동 (우측 하) -->
      <div class="grid-stack-item" gs-id="w-activity" gs-x="8" gs-y="31" gs-w="4" gs-h="15" gs-min-w="3" gs-min-h="8">
        <div class="grid-stack-item-content">
          <div class="gs-drag-handle" v-show="editMode">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm8-16a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z"/></svg>
          </div>
          <div class="db-card" style="height:100%;overflow:auto;box-sizing:border-box">
            <div class="db-card-hd">
              <h3 class="db-card-title">최근 활동</h3>
            </div>
            <div v-if="recentActivities.length === 0" class="db-empty-state sm">
              <div class="db-empty-icon sm">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <p class="db-empty-title">최근 활동 내역이 없습니다</p>
            </div>
            <ul v-else class="db-activity-list db-scroll">
              <li v-for="(a, i) in recentActivities" :key="i" class="db-act-item">
                <div :class="['db-act-dot-wrap', a.type]">
                  <svg v-if="a.type==='done'" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <svg v-else-if="a.type==='delayed'" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                  <svg v-else width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <div class="db-act-body">
                  <p class="db-act-text">{{ a.message }}</p>
                  <span class="db-act-ago">{{ fmtInsDtm(a.insDtm) }}</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

    </div><!-- /grid-stack -->
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import Extra from '~/models/extra'
import { User } from '~/models'
import Department from '~/models/department'
import { util } from '~/global'
import moment from 'moment'
import 'gridstack/dist/gridstack.min.css'
import { GridStack } from 'gridstack'

const store = useStore()
const router = useRouter()

// ─── 필터 ─────────────────────────────────────────────────────
const filter = reactive({
  period: 'month',
  dateFrom: moment().startOf('month').format('YYYY-MM-DD'),
  dateTo:   moment().endOf('month').format('YYYY-MM-DD'),
  targetType: 'all',
  memberSeq: '',
  deptSeq: '',
})

const todayKey  = moment().format('YYYYMMDD')
const todayLabel = moment().format('M월 D일 (ddd)')
const monthLabel = moment().format('YYYY년 M월')

const periodOpts = [
  { label: '전체',     value: 'all' },
  { label: '오늘',     value: 'today' },
  { label: '이번주',   value: 'week' },
  { label: '이번달',   value: 'month' },
  { label: '직접입력', value: 'custom' },
]
const targetOpts = [
  { label: '전체',   value: 'all' },
  { label: '직원별', value: 'member' },
  { label: '조직별', value: 'dept' },
]

const periodLabel = computed(() => periodOpts.find(p => p.value === filter.period)?.label || '')

function setPeriod(v: string) {
  filter.period = v
  const n = moment()
  if      (v === 'today')  { filter.dateFrom = filter.dateTo = n.format('YYYY-MM-DD') }
  else if (v === 'week')   { filter.dateFrom = n.clone().startOf('isoWeek').format('YYYY-MM-DD'); filter.dateTo = n.clone().endOf('isoWeek').format('YYYY-MM-DD') }
  else if (v === 'month')  { filter.dateFrom = n.clone().startOf('month').format('YYYY-MM-DD');   filter.dateTo = n.clone().endOf('month').format('YYYY-MM-DD') }
  else if (v === 'all')    { filter.dateFrom = ''; filter.dateTo = '' }
}

function setTargetType(v: string) {
  filter.targetType = v
  if (v !== 'member') filter.memberSeq = ''
  if (v !== 'dept')   filter.deptSeq = ''
}

function goFiltered(name: string, extra: Record<string, string> = {}) {
  const q: Record<string, string> = {}
  if (filter.period !== 'all' && filter.dateFrom) q['page.startDate'] = filter.dateFrom.replace(/-/g, '')
  if (filter.period !== 'all' && filter.dateTo)   q['page.endDate']   = filter.dateTo.replace(/-/g, '')
  if (filter.targetType === 'member' && filter.memberSeq) q['memSeq'] = filter.memberSeq
  if (filter.targetType === 'dept'   && filter.deptSeq)   q['deptSeq'] = filter.deptSeq
  Object.assign(q, extra)
  router.push({ name, query: q })
}

// ─── 통계 ─────────────────────────────────────────────────────
interface MemberStat {
  memSeq: number; memName: string
  totalCnt: number; doneCnt: number; progressCnt: number
  scheduledCnt: number; delayedCnt: number; pct: number
}

const stats = reactive({
  inspectTotalCnt: 0, inspectDoneCnt: 0, inspectProgressCnt: 0,
  inspectScheduledCnt: 0, inspectDelayedCnt: 0,
  cntrCnt: 0, expiringCnt: 0,
  billMonthly: 0, billUnpaid: 0,
  memberStats: [] as MemberStat[],
})

const monthInspect = reactive({ total: 0, done: 0, progress: 0, scheduled: 0, delayed: 0 })
const todayInspect = reactive({ total: 0, done: 0, remaining: 0 })

const inspect = computed(() => ({
  total:      stats.inspectTotalCnt,
  done:       stats.inspectDoneCnt,
  inProgress: stats.inspectProgressCnt,
  scheduled:  stats.inspectScheduledCnt,
  delayed:    stats.inspectDelayedCnt,
}))

const donePct = computed(() =>
  inspect.value.total > 0 ? Math.round(inspect.value.done / inspect.value.total * 100) : 0)

const donutStyle = computed(() => {
  const t = inspect.value.total || 1
  const d1 = +(inspect.value.done / t * 360).toFixed(1)
  const d2 = +((inspect.value.done + inspect.value.inProgress) / t * 360).toFixed(1)
  const d3 = +((inspect.value.done + inspect.value.inProgress + inspect.value.scheduled) / t * 360).toFixed(1)
  return {
    background: `conic-gradient(#22C55E 0deg ${d1}deg, #3B82F6 ${d1}deg ${d2}deg, #CBD5E1 ${d2}deg ${d3}deg, #EF4444 ${d3}deg 360deg)`
  }
})

const inspectSegments = computed(() => {
  const t = inspect.value.total || 1
  return [
    { label: '완료',   cnt: inspect.value.done,       pct: Math.round(inspect.value.done / t * 100),       color: '#22C55E', statParam: '' },
    { label: '진행중', cnt: inspect.value.inProgress,  pct: Math.round(inspect.value.inProgress / t * 100),  color: '#3B82F6', statParam: '02' },
    { label: '예정',   cnt: inspect.value.scheduled,   pct: Math.round(inspect.value.scheduled / t * 100),   color: '#CBD5E1', statParam: '01' },
    { label: '지연',   cnt: inspect.value.delayed,     pct: Math.round(inspect.value.delayed / t * 100),     color: '#EF4444', statParam: '' },
  ]
})

// ─── 직원 목록 & 드롭다운 ────────────────────────────────────
const selectedMember = ref<string>('all')
const allMembers = ref<{ memSeq: number; memName: string }[]>([])
const memberList = computed(() => allMembers.value)

const allDepts = ref<{ deptSeq: number; deptName: string }[]>([])
const deptList = computed(() => allDepts.value)

function memberName(seq: string): string {
  return memberList.value.find(m => String(m.memSeq) === seq)?.memName || ''
}

// ─── 직원별 막대 그래프 ───────────────────────────────────────
const teamProgress = computed(() =>
  (stats.memberStats || []).map((m: MemberStat) => ({
    name:   m.memName,
    memSeq: m.memSeq,
    pct:    Number(m.pct)   || 0,
    done:   Number(m.doneCnt)   || 0,
    total:  Number(m.totalCnt)  || 0,
  }))
)

function barColor(pct: number) {
  if (pct >= 80) return '#22C55E'
  if (pct >= 60) return '#3B82F6'
  if (pct >= 40) return '#F59E0B'
  return '#EF4444'
}

// ─── 이번달 요약 바 ───────────────────────────────────────────
function monthBarPct(cnt: number) {
  if (!monthInspect.total) return 0
  return Math.round(cnt / monthInspect.total * 100)
}

// ─── 유틸 ─────────────────────────────────────────────────────
function fmtInsDtm(dtm: string) {
  if (!dtm || dtm.length < 8) return ''
  const d = dtm.substring(0, 8)
  const t = dtm.length >= 12 ? dtm.substring(8, 10) + ':' + dtm.substring(10, 12) : ''
  return `${d.substring(0,4)}.${d.substring(4,6)}.${d.substring(6,8)}${t ? ' ' + t : ''}`
}

function moneyFmt(v: number) { return (v ?? 0).toLocaleString('ko-KR') }
function moneyFmtShort(v: number) {
  if (!v) return '0'
  if (v >= 100000000) return Math.floor(v / 100000000).toLocaleString('ko-KR') + '억'
  if (v >= 10000) return Math.floor(v / 10000).toLocaleString('ko-KR') + '만'
  return v.toLocaleString('ko-KR')
}

// ─── 공지사항 ─────────────────────────────────────────────────
const notices = ref<{ title: string; date: string }[]>([])
const recentActivities = ref<{ type: string; message: string; insDtm: string }[]>([])
const recentNotices = ref<any[]>([])

function fmtNoticeDate(d: any) {
  if (!d) return ''
  return moment(d).format('MM.DD')
}

function goNoticeDetail(n: any) {
  router.push({ name: 'NoticeDetail', params: { noticeType: n.noticeType, noticeSeq: n.seq } })
}

// ─── 미니 캘린더 ──────────────────────────────────────────────
const now = new Date()
const calYear    = ref(now.getFullYear())
const calMonth   = ref(now.getMonth() + 1)
const selectedDay = ref(now.getDate())

interface ScheduleEvent {
  time: string; site: string; desc: string; status: string
  memSeq: number | null; memName: string
}

const calEvents = ref<Record<string, ScheduleEvent[]>>({})

const filteredCalEvents = computed<Record<string, ScheduleEvent[]>>(() => {
  if (selectedMember.value === 'all') return calEvents.value
  const result: Record<string, ScheduleEvent[]> = {}
  for (const [key, evs] of Object.entries(calEvents.value)) {
    const filtered = evs.filter(e => String(e.memSeq) === selectedMember.value)
    if (filtered.length > 0) result[key] = filtered
  }
  return result
})

const calendarDays = computed(() => {
  const firstDow    = new Date(calYear.value, calMonth.value - 1, 1).getDay()
  const daysInMonth = new Date(calYear.value, calMonth.value, 0).getDate()
  const days: (number | null)[] = []
  for (let i = 0; i < firstDow; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)
  return days
})

function calDateKey(day: number) {
  return `${calYear.value}${String(calMonth.value).padStart(2,'0')}${String(day).padStart(2,'0')}`
}
function isToday(day: number) {
  const t = new Date()
  return day === t.getDate() && calMonth.value === t.getMonth()+1 && calYear.value === t.getFullYear()
}
function isSelected(day: number) { return day === selectedDay.value }
function selectDay(day: number)  { selectedDay.value = day }
function hasDayEvent(day: number) { return !!filteredCalEvents.value[calDateKey(day)]?.length }

function prevMonth() {
  if (calMonth.value === 1) { calYear.value--; calMonth.value = 12 } else calMonth.value--
  loadCalendar()
}
function nextMonth() {
  if (calMonth.value === 12) { calYear.value++; calMonth.value = 1 } else calMonth.value++
  loadCalendar()
}

const selectedSchedule = computed<ScheduleEvent[]>(() =>
  filteredCalEvents.value[calDateKey(selectedDay.value)] || [])

const selectedDateLabel = computed(() => {
  const days = ['일','월','화','수','목','금','토']
  const d = new Date(calYear.value, calMonth.value - 1, selectedDay.value)
  return `${calMonth.value}월 ${selectedDay.value}일 (${days[d.getDay()]}) 일정`
})

function statusLabel(s: string) {
  return ({ done:'완료', progress:'진행중', scheduled:'예정', delayed:'지연',
            '03':'완료', '02':'진행중', '01':'예정', '10':'지연' } as any)[s] || s
}

function insStatToKey(insStat: string): string {
  return ({ '03':'done', '02':'progress', '01':'scheduled', '10':'delayed' } as any)[insStat] || 'scheduled'
}

// ─── Gridstack ────────────────────────────────────────────────
let grid: GridStack | null = null
const editMode = ref(false)
const todayGridRef = ref<HTMLElement | null>(null)
const kpiGridRef   = ref<HTMLElement | null>(null)
let observers: ResizeObserver[] = []

const DEFAULT_LAYOUT = [
  { id: 'w-inspect',  x: 0, y: 0,  w: 8, h: 12 },
  { id: 'w-today',    x: 0, y: 12, w: 8, h: 11 },
  { id: 'w-kpi',      x: 0, y: 23, w: 8, h: 12 },
  { id: 'w-notice-b', x: 0, y: 35, w: 4, h: 12 },
  { id: 'w-summary',  x: 4, y: 35, w: 4, h: 12 },
  { id: 'w-schedule', x: 8, y: 0,  w: 4, h: 19 },
  { id: 'w-notice-s', x: 8, y: 19, w: 4, h: 12 },
  { id: 'w-activity', x: 8, y: 31, w: 4, h: 15 },
]

function enterEditMode() {
  editMode.value = true
  grid?.setStatic(false)
}

function cancelEdit() {
  editMode.value = false
  grid?.setStatic(true)
  const raw = localStorage.getItem('zkDashLayout_v3')
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed._v === 'v3') {
        grid?.batchUpdate(true)
        grid?.load(parsed.items, false)
        grid?.batchUpdate(false)
      }
    } catch {}
  } else {
    grid?.batchUpdate(true)
    grid?.load(DEFAULT_LAYOUT, false)
    grid?.batchUpdate(false)
  }
}

function saveLayout() {
  if (!grid) return
  const items = grid.save(false) as any[]
  localStorage.setItem('zkDashLayout_v3', JSON.stringify({ _v: 'v3', items }))
  editMode.value = false
  grid.setStatic(true)
}

function resetLayout() {
  grid?.batchUpdate(true)
  grid?.load(DEFAULT_LAYOUT, false)
  grid?.batchUpdate(false)
}

function setupInnerGridObserver(el: HTMLElement | null, cssVar: string) {
  if (!el) return
  const obs = new ResizeObserver(entries => {
    for (const entry of entries) {
      const w = entry.contentRect.width
      el.style.gridTemplateColumns = w < 500 ? 'repeat(2, 1fr)' : cssVar
    }
  })
  obs.observe(el)
  observers.push(obs)
}

// ─── 캘린더 일정 로드 ─────────────────────────────────────────
async function loadCalendar() {
  try {
    const monthStr = `${calYear.value}${String(calMonth.value).padStart(2,'0')}`
    const res: any = await Extra.inspectScheduleCalendar({ insDtm: monthStr })
    if (res?.result?.code === 1 && res.scheduleList) {
      const events: Record<string, ScheduleEvent[]> = {}
      for (const s of res.scheduleList) {
        const dtm = s.insDtm || ''
        if (dtm.length >= 8) {
          const key     = dtm.substring(0, 8)
          const timeStr = dtm.length >= 12 ? `${dtm.substring(8,10)}:${dtm.substring(10,12)}` : '--:--'
          if (!events[key]) events[key] = []
          events[key].push({
            time:    timeStr,
            site:    s.building?.bdName || s.insName || '-',
            desc:    s.insName || '',
            status:  insStatToKey(s.insStat),
            memSeq:  s.member?.memSeq ?? null,
            memName: s.member?.memName || '',
          })
        }
      }
      for (const key of Object.keys(events)) {
        events[key].sort((a, b) => a.time.localeCompare(b.time))
      }
      calEvents.value = events
      const todayEvs = events[todayKey] || []
      todayInspect.total     = todayEvs.length
      todayInspect.done      = todayEvs.filter(e => e.status === 'done').length
      todayInspect.remaining = todayInspect.total - todayInspect.done
    }
  } catch (e) { console.error(e) }
}

async function loadNotices() {
  try {
    const res: any = await Extra.noticeList({ boardSeq: 10, 'page.pageSize': 8 })
    if (res?.result?.code === 1 && res.articleList) {
      notices.value = res.articleList.map((a: any) => ({
        title: a.title,
        date:  a.regDtm ? moment(a.regDtm).format('MM.DD') : '',
      })).slice(0, 6)
    }
  } catch (e) { console.error(e) }

  try {
    const [zkeepRes, innerRes] = await Promise.allSettled([
      util.get('/api/v1/notice/zkeep/list', { 'page.pageSize': 5 }),
      util.get('/api/v1/notice/inner/list', { 'page.pageSize': 5 }),
    ])
    const zkeepList = (zkeepRes.status === 'fulfilled' ? zkeepRes.value?.list ?? [] : [])
      .map((a: any) => ({ seq: a.artcSeq, title: a.title, regDtm: a.regDtm, impYn: a.impYn ?? 'N', noticeType: 'zkeep' }))
    const innerList = (innerRes.status === 'fulfilled' ? innerRes.value?.list ?? [] : [])
      .map((a: any) => ({ seq: a.noticeSeq, title: a.title, regDtm: a.regDtm, impYn: a.impYn ?? 'N', noticeType: 'inner' }))
    recentNotices.value = [...zkeepList, ...innerList]
      .sort((a, b) => new Date(b.regDtm).getTime() - new Date(a.regDtm).getTime())
      .slice(0, 6)
  } catch (e) { console.error(e) }
}

async function loadRecentActivity() {
  try {
    const res: any = await Extra.recentActivity()
    if (res?.result?.code === 1 && res.activities) {
      recentActivities.value = res.activities.map((a: any) => ({
        type:    a.type || 'done',
        message: a.message || '',
        insDtm:  a.insDtm || '',
      }))
    }
  } catch (e) { console.error(e) }
}

async function loadMemberList() {
  try {
    const res: any = await Extra.memberList({ memStat: '02' })
    if (res?.result?.code === 1 && res.memberList) {
      allMembers.value = (res.memberList as any[]).map((m: any) => ({
        memSeq: m.memSeq,
        memName: m.memName,
      }))
    }
  } catch (e) { console.error(e) }
}

async function loadDeptList() {
  try {
    const res: any = await Department.list({})
    if (res?.result?.code === 1 && res.deptList) {
      const compName = store.getters['getCompany']?.compName || ''
      allDepts.value = (res.deptList as any[])
        .filter((d: any) => d.deptName !== compName && d.deptName !== '미승인')
        .map((d: any) => ({ deptSeq: d.deptSeq, deptName: d.deptName }))
    }
  } catch (e) { console.error(e) }
}

async function loadDashboardStats() {
  try {
    const params: any = {}
    if (filter.period !== 'all' && filter.dateFrom) params.dateFrom = filter.dateFrom
    if (filter.period !== 'all' && filter.dateTo)   params.dateTo   = filter.dateTo
    if (filter.targetType === 'member' && filter.memberSeq) params.memSeq = filter.memberSeq
    if (filter.targetType === 'dept'   && filter.deptSeq)   params.deptSeq = filter.deptSeq
    const res: any = await Extra.dashboardStats(params)
    if (res?.result?.code === 1 && res.stats) {
      const s = res.stats
      stats.inspectTotalCnt     = Number(s.inspectTotalCnt    ?? 0)
      stats.inspectDoneCnt      = Number(s.inspectDoneCnt     ?? 0)
      stats.inspectProgressCnt  = Number(s.inspectProgressCnt ?? 0)
      stats.inspectScheduledCnt = Number(s.inspectScheduledCnt?? 0)
      stats.inspectDelayedCnt   = Number(s.inspectDelayedCnt  ?? 0)
      stats.cntrCnt             = Number(s.cntrCnt            ?? 0)
      stats.expiringCnt         = Number(s.expiringCnt        ?? 0)
      stats.billMonthly         = Number(s.billMonthly        ?? 0)
      stats.billUnpaid          = Number(s.billUnpaid         ?? 0)
      stats.memberStats         = s.memberStats               ?? []
    }
  } catch (e) { console.error(e) }
}

async function loadMonthStats() {
  try {
    const res: any = await Extra.dashboardStats({
      dateFrom: moment().startOf('month').format('YYYY-MM-DD'),
      dateTo:   moment().endOf('month').format('YYYY-MM-DD'),
    })
    if (res?.result?.code === 1 && res.stats) {
      const s = res.stats
      monthInspect.total     = Number(s.inspectTotalCnt    ?? 0)
      monthInspect.done      = Number(s.inspectDoneCnt     ?? 0)
      monthInspect.progress  = Number(s.inspectProgressCnt ?? 0)
      monthInspect.scheduled = Number(s.inspectScheduledCnt?? 0)
      monthInspect.delayed   = Number(s.inspectDelayedCnt  ?? 0)
    }
  } catch (e) { console.error(e) }
}

async function reload() {
  util.loading(true)
  try {
    await Promise.all([
      loadDashboardStats(),
      loadCalendar(),
      loadNotices(),
      loadMonthStats(),
      loadRecentActivity(),
    ])
  } finally {
    util.loading(false)
  }
}

onMounted(async () => {
  try {
    const res = await User.getMyInfo()
    if (util.checkResponse(res)) {
      store.commit('setLogin', { token: store.state.token, user: res.member })
    }
  } catch (e) { console.error(e) }

  await Promise.all([loadMemberList(), loadDeptList(), reload()])

  await nextTick()

  // gridstack 초기화 — float:true 로 저장한 x/y 위치를 그대로 복원
  grid = GridStack.init({
    column: 12,
    cellHeight: 20,
    margin: 4,
    float: true,
    staticGrid: true,
    handle: '.gs-drag-handle',
    resizable: { handles: 'se' },
  } as any, '#dashGrid')

  // 저장된 레이아웃 복원
  const raw = localStorage.getItem('zkDashLayout_v3')
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (parsed._v === 'v3') {
        grid.batchUpdate(true)
        grid.load(parsed.items, false)
        grid.batchUpdate(false)
      }
    } catch {}
  }

  // 내부 그리드 반응형 전환 (오늘할일: 3번째=1.3fr, KPI: 2번째=1.3fr)
  await nextTick()
  setupInnerGridObserver(todayGridRef.value, '0.9fr 0.9fr 1.3fr 0.9fr')
  setupInnerGridObserver(kpiGridRef.value,   '0.9fr 1.3fr 0.9fr 0.9fr')
})

onUnmounted(() => {
  observers.forEach(o => o.disconnect())
  observers = []
  if (grid) { grid.destroy(false); grid = null }
})
</script>

<style scoped>
/* ─── gridstack 기본 스타일 오버라이드 ─── */
:deep(.grid-stack) { background: transparent; }
:deep(.grid-stack-item-content) { overflow: hidden; background: transparent; border-radius: 14px; }
:deep(.ui-resizable-se) { bottom: 4px; right: 4px; width: 12px; height: 12px; opacity: 0.4; cursor: se-resize; }
:deep(.ui-resizable-se:hover) { opacity: 1; }

/* ─── 드래그 핸들 ─── */
.gs-drag-handle {
  position: absolute; top: 10px; right: 10px; z-index: 10;
  width: 24px; height: 24px; border-radius: 6px;
  background: rgba(255,255,255,0.9); border: 1px solid #E8E9EB;
  display: flex; align-items: center; justify-content: center;
  cursor: grab; color: #94A3B8; box-shadow: 0 1px 3px rgba(0,0,0,0.08);
  transition: all 0.15s;
}
.gs-drag-handle:hover { background: #FFF0EE; color: #ED5C43; border-color: #FECACA; }
.gs-drag-handle:active { cursor: grabbing; }

/* ─── 편집 툴바 ─── */
.db-edit-toolbar {
  display: none; align-items: center; justify-content: space-between;
  background: #1A1A2E; color: #fff; border-radius: 10px;
  padding: 10px 16px; margin-bottom: 12px; gap: 12px;
}
.db-edit-toolbar.show { display: flex; }
.db-edit-hint { font-size: 12px; color: rgba(255,255,255,0.7); }
.db-edit-actions { display: flex; gap: 8px; }
.db-edit-btn { padding: 5px 14px; border: none; border-radius: 7px; font-size: 12px; font-weight: 600; cursor: pointer; transition: all 0.15s; }
.db-edit-btn.reset  { background: rgba(255,255,255,0.12); color: #fff; }
.db-edit-btn.reset:hover { background: rgba(255,255,255,0.2); }
.db-edit-btn.cancel { background: rgba(255,255,255,0.12); color: #fff; }
.db-edit-btn.cancel:hover { background: rgba(255,255,255,0.2); }
.db-edit-btn.save   { background: #ED5C43; color: #fff; }
.db-edit-btn.save:hover { background: #D94E38; }

/* ─── 위젯 편집 버튼 ─── */
.db-btn-edit {
  display: flex; align-items: center; gap: 5px;
  padding: 5px 12px; background: #fff; border: 1px solid #E8E9EB;
  border-radius: 8px; font-size: 12px; font-weight: 500; color: #5a6064;
  cursor: pointer; transition: all 0.15s;
}
.db-btn-edit:hover { border-color: #ED5C43; color: #ED5C43; background: #FFF0EE; }

/* ─── 스크롤 ─── */
.db-scroll { overflow-y: auto; scrollbar-width: thin; scrollbar-color: transparent transparent; transition: scrollbar-color 0.2s; }
.db-scroll:hover { scrollbar-color: #CBD5E1 transparent; }
.db-scroll::-webkit-scrollbar { width: 3px; }
.db-scroll::-webkit-scrollbar-track { background: transparent; }
.db-scroll::-webkit-scrollbar-thumb { background: transparent; border-radius: 3px; }
.db-scroll:hover::-webkit-scrollbar-thumb { background: #CBD5E1; }

/* ─── 페이지 ─── */
.db-page { padding: 12px 16px 24px; max-width: none; margin: 0; background: #F7F8FA; min-height: 100%; box-sizing: border-box; }

/* ─── 필터 바 ─── */
.db-filter-bar {
  display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  background: #fff; border: 1px solid #E8E9EB; border-radius: 12px;
  padding: 10px 16px; margin-bottom: 12px;
  box-shadow: 0 1px 3px rgba(15,23,42,0.04);
}
.db-filter-group { display: flex; align-items: center; gap: 8px; }
.db-filter-label { font-size: 11px; color: #94A3B8; font-weight: 600; letter-spacing: 0.05em; white-space: nowrap; }
.db-filter-vdivider { width: 1px; height: 18px; background: #E8E9EB; margin: 0 8px; flex-shrink: 0; }
.db-filter-sep { color: #CBD5E1; margin: 0 3px; }
.db-filter-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }

.db-period-badge { font-size: 11px; font-weight: 500; color: #64748B; background: #F1F5F9; border-radius: 6px; padding: 3px 8px; }
.ml8 { margin-left: 8px; }

/* ─── 세그먼트 버튼 ─── */
.db-seg-group { display: flex; overflow: hidden; border: 1px solid #E8E9EB; border-radius: 8px; background: #F7F8FA; }
.db-seg-btn { padding: 5px 11px; font-size: 12px; cursor: pointer; background: transparent; border: none; color: #64748B; transition: all 0.12s; white-space: nowrap; font-weight: 500; }
.db-seg-btn + .db-seg-btn { border-left: 1px solid #E8E9EB; }
.db-seg-btn:hover { background: #FFF0EE; color: #ED5C43; }
.db-seg-btn.active { background: #ED5C43; color: #fff; font-weight: 600; }

.db-date-inp { border: 1px solid #E8E9EB; border-radius: 7px; padding: 4px 9px; font-size: 12px; color: #374151; outline: none; background: #fff; }
.db-date-inp:focus { border-color: #ED5C43; }

/* ─── select ─── */
.db-select-sm {
  border: 1px solid #E8E9EB; border-radius: 7px; padding: 4px 24px 4px 9px;
  font-size: 12px; color: #374151; background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2394A3B8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 8px center;
  -webkit-appearance: none; appearance: none; cursor: pointer; outline: none;
}
.db-select-sm:focus { border-color: #ED5C43; }

/* ─── 버튼 ─── */
.db-btn-ghost { width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; border: 1px solid #E8E9EB; border-radius: 8px; background: #fff; cursor: pointer; color: #94A3B8; transition: all 0.12s; }
.db-btn-ghost:hover { background: #FFF0EE; color: #ED5C43; border-color: #FECACA; }
.db-btn-primary { padding: 5px 14px; background: #ED5C43; color: #fff; border: none; border-radius: 8px; font-size: 12px; font-weight: 600; cursor: pointer; transition: background 0.15s; }
.db-btn-primary:hover { background: #D94E38; }

/* ─── 카드 ─── */
.db-card { background: #fff; border: 1px solid #E8E9EB; border-radius: 14px; padding: 20px 22px; box-shadow: 0 1px 3px rgba(15,23,42,0.03); position: relative; }
.db-card-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
.db-card-hd-left { display: flex; align-items: center; }
.db-card-title { font-size: 13px; font-weight: 700; color: #1E293B; margin: 0; letter-spacing: -0.01em; }
.db-more-link { font-size: 11px; color: #ED5C43; text-decoration: none; font-weight: 500; white-space: nowrap; }
.db-more-link:hover { opacity: 0.8; }
.db-today-date { font-size: 11px; color: #94A3B8; }

/* ─── 빈 상태 ─── */
.db-empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 32px 0; gap: 8px; }
.db-empty-state.sm { padding: 18px 0; }
.db-empty-icon { width: 48px; height: 48px; border-radius: 12px; background: #F7F8FA; border: 1px solid #E8E9EB; display: flex; align-items: center; justify-content: center; color: #CBD5E1; }
.db-empty-icon.sm { width: 36px; height: 36px; border-radius: 10px; }
.db-empty-title { font-size: 12px; color: #64748B; font-weight: 500; margin: 0; }
.db-empty-sub   { font-size: 11px; color: #94A3B8; margin: 0; }

/* ─── 점검 진행 현황 ─── */
.db-inspect-body { display: flex; gap: 32px; }
.db-donut-area { display: flex; align-items: center; gap: 18px; flex-shrink: 0; }
.db-donut-container { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
.db-donut { width: 100%; height: 100%; border-radius: 50%; -webkit-mask: radial-gradient(farthest-side, transparent 57%, #000 58%); mask: radial-gradient(farthest-side, transparent 57%, #000 58%); }
.db-donut-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.db-donut-pct { font-size: 22px; font-weight: 800; color: #1E293B; line-height: 1; letter-spacing: -0.03em; }
.db-donut-lbl { font-size: 10px; color: #94A3B8; margin-top: 3px; font-weight: 500; }

.db-legend-list { display: flex; flex-direction: column; gap: 7px; min-width: 180px; }
.db-legend-row { display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 4px 6px; margin: 0 -6px; border-radius: 7px; transition: background 0.1s; }
.db-legend-row:hover { background: #F7F8FA; }
.db-legend-dot   { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.db-legend-label { font-size: 11px; color: #64748B; width: 38px; font-weight: 500; }
.db-legend-cnt   { font-size: 13px; font-weight: 700; color: #1E293B; width: 32px; text-align: right; }
.db-legend-cnt small { font-size: 10px; font-weight: 400; color: #94A3B8; margin-left: 1px; }
.db-legend-bar-wrap { flex: 1; height: 3px; background: #F1F5F9; border-radius: 999px; overflow: hidden; position: relative; }
.db-legend-bar-fill { position: absolute; inset: 0; border-radius: 999px; }
.db-legend-pct   { font-size: 10px; color: #94A3B8; width: 30px; text-align: right; }

.db-team-area { flex: 1; min-width: 0; border-left: 1px solid #F1F5F9; padding-left: 28px; }
.db-team-hd   { display: flex; align-items: baseline; gap: 8px; margin-bottom: 14px; }
.db-team-title { font-size: 12px; font-weight: 700; color: #334155; }
.db-team-hint  { font-size: 10px; color: #94A3B8; }

.db-bars { display: flex; flex-direction: column; gap: 8px; max-height: 168px; padding-right: 6px; }
.db-bars-empty { display: flex; align-items: center; gap: 8px; color: #94A3B8; font-size: 12px; padding: 20px 0; }
.db-bar-row { display: flex; align-items: center; gap: 9px; cursor: pointer; border-radius: 6px; padding: 3px 5px; margin: 0 -5px; transition: background 0.1s; }
.db-bar-row:hover { background: #FFF0EE; }
.db-bar-name  { font-size: 11px; color: #64748B; width: 54px; flex-shrink: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.db-bar-track { flex: 1; height: 6px; background: #F1F5F9; border-radius: 999px; overflow: hidden; }
.db-bar-fill  { height: 100%; border-radius: 999px; transition: width 0.5s ease; }
.db-bar-num   { font-size: 10px; color: #94A3B8; width: 36px; text-align: right; flex-shrink: 0; }
.db-bar-val   { font-size: 11px; font-weight: 700; width: 34px; text-align: right; flex-shrink: 0; }

/* ─── 오늘 해야 할 일 ─── */
.db-today-grid { display: grid; grid-template-columns: 0.9fr 0.9fr 1.3fr 0.9fr; gap: 10px; }
.db-tc {
  padding: 10px 12px; border: 1px solid #E8E9EB; border-radius: 10px;
  cursor: pointer; transition: all 0.15s; display: flex; flex-direction: column; gap: 5px;
}
.db-tc:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(15,23,42,0.06); }
.db-tc--inspect:hover  { border-color: #FECACA; }
.db-tc--expire:hover   { border-color: #FCA5A5; }
.db-tc--unpaid:hover   { border-color: #FCA5A5; }
.db-tc--delayed:hover  { border-color: #FBBF24; }

.db-tc-icon-wrap {
  width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
}
.db-tc--inspect .db-tc-icon-wrap  { background: #EFF6FF; color: #3B82F6; }
.db-tc--expire  .db-tc-icon-wrap  { background: #FFFBEB; color: #F59E0B; }
.db-tc--unpaid  .db-tc-icon-wrap  { background: #FFF1F2; color: #EF4444; }
.db-tc--delayed .db-tc-icon-wrap  { background: #FFFBEB; color: #F59E0B; }

.db-tc-label { font-size: 11px; color: #64748B; font-weight: 500; }
.db-tc-num   { font-size: 26px; font-weight: 800; color: #1E293B; line-height: 1; letter-spacing: -0.03em; }
.db-tc-unit  { font-size: 11px; font-weight: 500; color: #94A3B8; margin-left: 1px; }
.db-tc-meta  { font-size: 11px; color: #94A3B8; display: flex; align-items: center; gap: 3px; flex-wrap: wrap; }
.db-tc-meta b { font-weight: 700; color: #334155; }

/* ─── 운영 KPI ─── */
.db-kpi-grid { display: grid; grid-template-columns: 0.9fr 1.3fr 0.9fr 0.9fr; gap: 10px; }
.db-kc { padding: 10px 12px; border: 1px solid #E8E9EB; border-radius: 10px; cursor: pointer; transition: all 0.15s; display: flex; flex-direction: column; }
.db-kc:hover { border-color: #FECACA; box-shadow: 0 2px 8px rgba(237,92,67,0.06); }
.db-kc-head   { display: flex; align-items: center; gap: 6px; margin-bottom: 10px; }
.db-kc-icon {
  flex-shrink: 0; display: flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 7px;
}
.db-kc-icon--brand { background: #FFF0EE; color: #ED5C43; }
.db-kc-icon--green { background: #F0FDF4; color: #22C55E; }
.db-kc-icon--blue  { background: #EFF6FF; color: #3B82F6; }
.db-kc-icon--amber { background: #FFFBEB; color: #F59E0B; }
.db-kc-name   { font-size: 11px; font-weight: 600; color: #64748B; flex: 1; }
.db-kc-main   { display: flex; align-items: baseline; gap: 3px; flex-wrap: wrap; margin-bottom: 2px; }
.db-kc-num    { font-size: 22px; font-weight: 800; color: #1E293B; line-height: 1; letter-spacing: -0.03em; }
.db-kc-unit   { font-size: 11px; color: #94A3B8; font-weight: 500; }
.db-kc-sublabel { font-size: 10px; color: #94A3B8; margin-bottom: 8px; }
.db-kc-subs   { display: flex; flex-direction: column; gap: 4px; border-top: 1px solid #F1F5F9; padding-top: 8px; margin-top: auto; }
.db-kc-sub    { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #64748B; padding: 2px 3px; margin: 0 -3px; border-radius: 5px; cursor: pointer; transition: background 0.1s; }
.db-kc-sub:hover { background: #FFF0EE; }

/* ─── 점검 요약 ─── */
.db-stat-rows { display: flex; flex-direction: column; gap: 0; }
.db-stat-row { display: flex; align-items: center; gap: 8px; padding: 8px 4px; margin: 0 -4px; border-radius: 7px; cursor: pointer; transition: background 0.1s; }
.db-stat-row:hover { background: #F7F8FA; }
.db-stat-dot      { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.db-stat-label    { font-size: 11px; color: #64748B; width: 36px; flex-shrink: 0; font-weight: 500; }
.db-stat-bar-wrap { flex: 1; height: 5px; background: #F1F5F9; border-radius: 999px; overflow: hidden; }
.db-stat-bar      { height: 100%; border-radius: 999px; transition: width 0.4s ease; min-width: 2px; }
.db-stat-val      { font-size: 11px; font-weight: 700; color: #1E293B; width: 36px; text-align: right; flex-shrink: 0; }

/* ─── 공지사항 목록 ─── */
.db-list { list-style: none; padding: 0; margin: 0; max-height: 200px; padding-right: 4px; }
.db-list-item { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid #F7F8FA; font-size: 12px; cursor: pointer; }
.db-list-item:last-child { border-bottom: none; }
.db-list-item:hover .db-list-title { color: #ED5C43; }
.db-list-dot   { width: 4px; height: 4px; border-radius: 50%; background: #E2E8F0; flex-shrink: 0; }
.db-list-title { flex: 1; color: #374151; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color 0.1s; }
.db-list-meta  { color: #94A3B8; font-size: 10px; flex-shrink: 0; }

/* ─── 캘린더 ─── */
.db-cal-card  { padding: 16px 18px; }
.db-cal-hd    { margin-bottom: 12px; }
.db-cal       { margin-bottom: 12px; }
.db-cal-nav   { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
.db-cal-month { font-size: 13px; font-weight: 700; color: #1E293B; }
.db-cal-nav-btn { width: 22px; height: 22px; border: 1px solid #E8E9EB; border-radius: 6px; background: #fff; cursor: pointer; color: #64748B; font-size: 14px; display: flex; align-items: center; justify-content: center; transition: all 0.12s; line-height: 1; }
.db-cal-nav-btn:hover { background: #FFF0EE; color: #ED5C43; border-color: #FECACA; }

.db-cal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1px; }
.db-cal-dow  { text-align: center; font-size: 10px; color: #94A3B8; font-weight: 600; padding: 3px 0; }
.db-cal-dow.sun { color: #EF4444; }
.db-cal-dow.sat { color: #60A5FA; }

.db-cal-day { text-align: center; padding: 4px 2px; font-size: 11px; color: #374151; border-radius: 7px; cursor: pointer; position: relative; transition: background 0.1s; min-height: 26px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.db-cal-day:hover:not(.empty) { background: #FFF0EE; }
.db-cal-day.empty  { cursor: default; }
.db-cal-day.today  { background: #ED5C43; color: #fff; font-weight: 700; }
.db-cal-day.selected:not(.today) { background: #FFF0EE; color: #ED5C43; font-weight: 700; }
.db-cal-day.has-ev { font-weight: 600; }
.db-cal-day.sun:not(.today):not(.selected) { color: #EF4444; }
.db-cal-day.sat:not(.today):not(.selected) { color: #60A5FA; }
.db-cal-dot { width: 3px; height: 3px; border-radius: 50%; background: #ED5C43; position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); }
.db-cal-day.today .db-cal-dot { background: rgba(255,255,255,0.7); }

/* 일정 */
.db-schedule-wrap { border-top: 1px solid #F1F5F9; padding-top: 10px; margin-bottom: 10px; }
.db-schedule-hd   { font-size: 11px; font-weight: 600; color: #64748B; margin-bottom: 7px; }
.db-schedule-hd-member { font-weight: 600; color: #ED5C43; }
.db-schedule-empty { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #94A3B8; padding: 8px 0; }
.db-schedule-list { display: flex; flex-direction: column; max-height: 180px; padding-right: 4px; }

.db-schedule-item { display: flex; align-items: flex-start; gap: 7px; padding: 6px 5px; border-radius: 7px; cursor: pointer; margin: 0 -5px; transition: background 0.1s; }
.db-schedule-item:hover { background: #FFF0EE; }
.db-sch-time { font-size: 10px; color: #94A3B8; width: 33px; flex-shrink: 0; font-weight: 500; padding-top: 2px; }
.db-sch-dot  { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
.db-sch-dot.done      { background: #22C55E; }
.db-sch-dot.progress  { background: #3B82F6; }
.db-sch-dot.scheduled { background: #CBD5E1; }
.db-sch-dot.delayed   { background: #EF4444; }
.db-sch-info  { flex: 1; min-width: 0; }
.db-sch-site  { font-size: 11px; font-weight: 600; color: #1E293B; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.db-sch-who   { font-size: 10px; color: #94A3B8; display: block; }
.db-sch-badge { font-size: 9px; font-weight: 600; padding: 2px 6px; border-radius: 999px; flex-shrink: 0; white-space: nowrap; margin-top: 1px; }
.db-sch-badge.done      { background: #DCFCE7; color: #22C55E; }
.db-sch-badge.progress  { background: #DBEAFE; color: #3B82F6; }
.db-sch-badge.scheduled { background: #F1F5F9; color: #64748B; }
.db-sch-badge.delayed   { background: #FEF2F2; color: #DC2626; }

.db-cal-footer { text-align: center; padding-top: 8px; border-top: 1px solid #F1F5F9; }

/* ─── 최근 공지 ─── */
.db-notice-list { list-style: none; padding: 0; margin: 0; }
.db-notice-item { display: flex; align-items: center; gap: 6px; padding: 8px 0; border-bottom: 1px solid #F5F5F5; cursor: pointer; font-size: 13px; }
.db-notice-item:last-child { border-bottom: none; }
.db-notice-item:hover { background: #F9F9F9; }
.notice-imp { background: #FFF0EE; color: #ED5C43; font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 8px; flex-shrink: 0; }
.notice-title { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.notice-date { font-size: 11px; color: #999; flex-shrink: 0; }

/* ─── 최근 활동 ─── */
.db-activity-list { list-style: none; padding: 0; margin: 0; max-height: 200px; padding-right: 4px; }
.db-act-item { display: flex; align-items: flex-start; gap: 9px; padding: 8px 0; border-bottom: 1px solid #F7F8FA; }
.db-act-item:last-child { border-bottom: none; }
.db-act-dot-wrap { width: 24px; height: 24px; border-radius: 50%; flex-shrink: 0; margin-top: 1px; display: flex; align-items: center; justify-content: center; background: #FFF0EE; color: #ED5C43; }
.db-act-dot-wrap.done     { background: #DCFCE7; color: #22C55E; }
.db-act-dot-wrap.delayed  { background: #FEF2F2; color: #EF4444; }
.db-act-dot-wrap.progress { background: #DBEAFE; color: #3B82F6; }
.db-act-body  { flex: 1; min-width: 0; }
.db-act-text  { font-size: 12px; color: #374151; line-height: 1.5; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.db-act-ago   { font-size: 10px; color: #94A3B8; margin-top: 2px; display: block; }

/* ─── 유틸 ─── */
.c-brand  { color: #ED5C43; }
.c-danger { color: #EF4444; }
.c-warn   { color: #F59E0B; }
.c-blue   { color: #3B82F6; }
.c-green  { color: #22C55E; }
.fw6      { font-weight: 600; }
</style>
