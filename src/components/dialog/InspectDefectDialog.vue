<!-- 결함현황 다이얼로그 -->
<template>
    <div>
        <Title :title="`${defectList[0].inspectResult.insName} 이상소견`"/>
        
        <!-- <div v-for="fcl in data.facilList" :key="fcl.fcSeq">
            <div v-if="fcl.preFcSeq == 0 && fcl.useFlag == '01'"><p style="font-weight: bold; font-size: 12px; padding-top: 15px;">[ {{ fcl.fcName }} ]</p></div>
            <div v-if="fcl.preFcSeq > 0 && fcl.useFlag == '01'"><span style="padding-left: 12px;">{{ fcl.fcName }}</span>
            <p style="text-align: center;">
            <y-table style="width: 550px; text-align: right;">
                <y-tr v-for="item in fcl.fclItemList">
                <y-th style="width: 100px;">{{ item.itemName }}</y-th>
                <y-td>{{ item.applyValue }} {{ item.unit }}</y-td>
                </y-tr>
            </y-table>
            </p>
            </div>
        </div> -->
        <div v-for="item in defectList" :key="item.itemSeq">
            
                <p>
                    <!-- 점검항목: {{ item.inspectResult.itemName }} -->
                    이슈관리번호: {{ item.treatSeq }}
                    <y-table style="text-align: right;">
                    <colgroup>
                        <col width="15%" />
                        <col width="35%" />
                        <col width="15%" />
                        <col width="35%" />
                    </colgroup>
                        <y-tr>
                            <y-th>설비 구분</y-th>
                            <y-td colspan="3">{{ item.inspectResult.preGrpName }} > {{ item.inspectResult.grpName }}</y-td>
                        </y-tr>
                        <y-tr>
                            <y-th>점검항목</y-th>
                            <y-td>{{ item.inspectResult.itemName }}</y-td>
                            <y-th>점검결과</y-th>
                            <y-td>{{ item.inspectResult.applyValue }}</y-td>
                        </y-tr>
                        <y-tr>
                            <y-th>판정사유</y-th>
                            <y-td>{{ item.inspectResult.applyRsn }}</y-td>
                            <y-th>조치내용</y-th>
                            <y-td>{{ item.inspectResult.treatValue }}</y-td>
                            
                        </y-tr>
                        <y-tr>
                            <y-th>첨부사진</y-th>
                            <y-td colspan="3">
                                <img v-if="item.inspectResult.img" :src="API_URL + item.inspectResult.img" style="width: 200px;">
                            </y-td>
                        </y-tr>
                    </y-table>
                    <br/>
                    <y-table v-if="editable" style="text-align: right;">
                    <colgroup>
                        <col width="17%" />
                        <col width="33%" />
                        <col width="17%" />
                        <col width="33%" />
                    </colgroup>
                        <y-tr>
                            <y-th>조치 담당자</y-th>
                            <y-th><div v-if="item.treatMember">{{ item.treatMember?.memName }} ({{ item.treatMember?.memTel }})</div>
                                <el-button size="small" @click="openMemSearch(item, true)"><span v-if="item.treatMember">담당자변경</span><span v-else>담당자지정</span></el-button>
                            </y-th>
                            <y-th>중요도</y-th>
                            <y-td>
                                <el-select v-model="item.priority" placeholder="중요도 선택" size="small" style="width: 140px" @change="onChangePriority(item)">
                                    <el-option
                                        v-for="opt in item.priorityOptions || PRIORITY_OPTIONS"
                                        :key="opt.value"
                                        :label="opt.name"
                                        :value="opt.value"
                                    />
                                </el-select>
                            </y-td>
                        </y-tr>
                        <y-tr>
                            <y-th>요청 사항</y-th>
                            <y-td colspan="3">
                                <el-input :rows="3" type="textarea" v-model="item.reqMsg" />
                            </y-td>
                        </y-tr>
                        <y-tr>
                            <y-th>처리 상태</y-th>
                            <y-th>
                                <template v-if="item.initialTreatStat === '02' || item.initialTreatStat === '03' || item.initialTreatStat === '10'">
                                    {{ item.treatStatName }}
                                </template>
                                <template v-else>
                                    <el-select v-model="item.treatStat" placeholder="처리 상태 선택" size="small" style="width: 140px" @change="onChangeTreatStat(item)">
                                        <el-option
                                            v-for="opt in item.treatStatOptions"
                                            :key="opt.value"
                                            :label="opt.name"
                                            :value="opt.value"
                                        />
                                    </el-select>
                                </template>
                            </y-th>
                            <y-th>예상처리기간</y-th>
                            <y-td>
                                {{util.stringToDtm(item.treatSdate)}} ~ {{util.stringToDtm(item.treatEdate)}}
                            </y-td>
                        </y-tr>
                        <y-tr>
                            <y-th>처리 내용</y-th>
                            <y-td>
                                {{item.treatMsg}}
                            </y-td>
                            <y-th>처리 후 사진</y-th>
                            <y-td>
                                <div v-for="(img, index) in item.fileList" :key="index">
                                    <img v-if="img && img.fileName" :src="API_URL + img.fileName" style="width: 200px;">
                                </div>
                            </y-td>
                        </y-tr>
                    </y-table>
                    <br/>
                </p>
            
        </div>
    </div>
    <!-- 직원 검색 팝업 -->
    <el-dialog v-model="data.visibleInspectors" width="800px">
        <div style="display: flex; justify-content: space-between; gap: 5px; margin-bottom: 10px; margin-top: 30px;">
        <el-input v-model="data.member.memName" placeholder="직원명을 입력하세요." style="width: 250px"
            @keyup.enter="searchMember(true)" />
        <el-button size="small" class="filter-item" style="margin-right: 20px;" type="primary"
            @click="searchMember(true)">검색</el-button>
        <el-input type="hidden" v-model="data.memRoleType" />
        </div>
        <!-- <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef" @current-change="changeInspectorList" style="height: 600px" v-infinite="getInspectors"> -->
        <el-table :data="data.memberList" highlight-current-row border :height="height(170)" ref="listRef"
        @row-click="clickSubmitInspector" style="height: 600px" v-infinite="searchMember">
        <el-table-column prop="memId" label="로그인아이디" align="left" />
        <el-table-column prop="memName" label="이름" align="left" width="80" />
        <!-- <el-table-column label="팀" align="left" width="100">
            <template #default="scope">
            {{ getDepartment(scope.row.department) }}
            </template>
        </el-table-column> -->
        <el-table-column prop="memEmail" label="이메일" align="left" />
        <el-table-column prop="memTel" label="연락처" align="left" width="100" />
        <!-- <el-table-column label="권한" align="center" width="70">
            <template #default="scope">
            {{ getLevel(scope.row.level) }}
            </template>
        </el-table-column> -->
        </el-table>
        <template #footer>
        <el-button size="small" @click="data.visibleInspectors = false">닫기</el-button>
        <!--<el-button size="small" type="primary" @click="clickSubmitInspector">등록</el-button>-->
        </template>
    </el-dialog>
</template>
  
<script lang="ts">
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import router from '~/router'
import { util, size } from '~/global'
import { Company, Facility, Building } from '~/models'
import Extra from '~/models/extra'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { ElTable } from 'element-plus'

export default {
    // name: 'In',
    props: {
        editable: {
            type: Boolean,
            default: false,
        },
        insSeq: {
            type: Number,
            default: 0,
        },
        defectList: {
            type: Array,
            required: true,
            default: () => [],
        },
        visible: {
            type: Boolean,
            default: false,
        },
        visibleInspectors: {
            type: Boolean,
            default: false,
        },
    },
    // watch: {
    //   visible(val) {
    //     console.log('Dialog visibility changed:', val);
    //   },
    // },
    methods: {
        closeDialog() {
        this.$emit('update:visible', false);
        },
    },
    setup(props) {
        const { height } = size();

        const data = reactive({
            visibleInspectors: false,
            memRoleType: '',
            currentItem: null as any,
            member: {
                memName: '',
                page: { pageNo: 1, pageSize: 50, totalCnt: 0 },
            },
            memberList: [] as any[],
        });

        const STATUS_MAP: Record<string, string> = {
            '00': '신규',
            '01': '내용확인',
            '02': '조치요청',
            '03': '조치중',
            '04': '조치완료',
            '10': '확인완료',
        };

        const PRIORITY_MAP: Record<number, string> = {
            1: '긴급',
            2: '보통',
            3: '낮음',
        };
        const PRIORITY_OPTIONS: Array<{ value: number; name: string }> = [
            { value: 1, name: PRIORITY_MAP[1] },
            { value: 2, name: PRIORITY_MAP[2] },
            { value: 3, name: PRIORITY_MAP[3] },
        ];

        const statusName = (code?: string) => {
            if (!code) return STATUS_MAP['00'];
            return STATUS_MAP[code] || code;
        };

        const availableOptions = (code?: string) => {
            if (!code || code === '00') {
                return [
                    { value: '00', name: STATUS_MAP['00'] },
                    { value: '01', name: STATUS_MAP['01'] },
                    { value: '02', name: STATUS_MAP['02'] },
                ];
            }
            if (code === '01') {
                return [
                    { value: '01', name: STATUS_MAP['01'] },
                    { value: '02', name: STATUS_MAP['02'] },
                ];
            }
            if (code === '04') {
                return [
                    { value: '04', name: STATUS_MAP['04'] },
                    { value: '10', name: STATUS_MAP['10'] },
                ];
            }
            // 02, 03, 10: no options (text-only)
            return [] as Array<{ value: string; name: string }>;
        };

        const onChangeTreatStat = (item: any) => {
            item.treatStatName = statusName(item.treatStat);
        };

        const onChangePriority = (item: any) => {
            const val = Number(item.priority);
            item.priorityName = PRIORITY_MAP[val] || String(item.priority);
        };

        // props.defectList가 교체될 때마다 초기 상태와 옵션을 재계산하여 고정
        watch(
            () => props.defectList,
            (list) => {
                if (Array.isArray(list)) {
                    for (const item of list as any[]) {
                        // 숫자형 코드가 올 경우 문자열로 변환 및 기본값 보정
                        const cur = item && item.treatStat != null && item.treatStat !== ''
                            ? String(item.treatStat)
                            : '00';
                        item.treatStat = cur;
                        // 표시 이름 동기화
                        item.treatStatName = statusName(cur);
                        // 초기 옵션 고정(초기 상태 기준으로 계산)
                        item.treatStatOptions = availableOptions(cur);
                        // 최초 상태 저장(다음 저장/재조회 전까지 셀렉트 표시 판단 기준)
                        item.initialTreatStat = cur;

                        // 우선순위 기본값 및 옵션/표시 동기화
                        const pri = item && item.priority != null && item.priority !== ''
                            ? Number(item.priority)
                            : 2;
                        item.priority = [1, 2, 3].includes(pri) ? pri : 2;
                        item.priorityName = PRIORITY_MAP[item.priority] || String(item.priority);
                        item.priorityOptions = PRIORITY_OPTIONS;
                    }
                }
            },
            { immediate: true }
        );

        const searchMember = async (reset: boolean = false) => {
            if (reset === true) {
                data.member.page = {
                    pageNo: 1,
                    pageSize: 50,
                    totalCnt: 0,
                };
            }

            const res = await Extra.usersearch({
                memName: data.member.memName,
                memStat: '02',
                page: data.member.page,
            });
            const result = (res as any).result;
            if (util.checkResult(result)) {
                const page = (res as any).page;
                const memList = (res as any).memberList;

                if (reset === true || page.pageNo === 1) {
                    data.memberList = memList;
                } else {
                    data.memberList.push(...memList);
                }

                data.member.page.pageNo++;
                data.member.page.totalCnt = page.totalCnt;
            }
        };

        const openMemSearch = (item: any, reset: boolean = true) => {
            data.currentItem = item;
            searchMember(reset);
            data.visibleInspectors = true;
        };

        const clickSubmitInspector = (row: any) => {
            if (data.currentItem) {
                (data.currentItem as any).treatMember = row;
            }
            data.visibleInspectors = false;
        };

        const API_URL = import.meta.env.VITE_API_URL as string;

        return { data, height, util, searchMember, openMemSearch, clickSubmitInspector, API_URL, STATUS_MAP, statusName, availableOptions, onChangeTreatStat, PRIORITY_OPTIONS, onChangePriority };
    },
};
</script>
<style>
</style>