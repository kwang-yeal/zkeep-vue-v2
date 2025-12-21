<!-- 점검결과 다이얼로그 -->
<template>
    <div>
        <Title :title="`${schedule.insName} (${schedule.insStatName})`"/>
        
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
        [종합의견]
        <div style="border: 1px solid #ccc; padding: 5px; min-height: 50px;">
            {{ schedule.insResult }}
        </div>
        <div v-for="grp in schedule.inspectGroupList" :key="grp.grpSeq">
            <div v-if="grp.preGrpSeq == 0"><p style="font-weight: bold; font-size: 16px; padding-top: 15px;">[ {{ grp.grpName }} ]</p></div>
            <div v-else><span v-if="grp.dispFlag == '01'" style="padding-left: 12px;">{{ grp.grpName }}</span></div>
                <p style="text-align: center;">
                <y-table style="text-align: right;">
                    <y-tr v-for="item in grp.inspectItemList">
                    <y-th style="width: 50%;">{{ item.itemName }}</y-th>
                    <y-td>{{ item.applyValue }} {{ item.unit }}</y-td>
                    </y-tr>
                </y-table>
                </p>
            
        </div>
    </div>
</template>
  
<script>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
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
        insSeq: 0,
        schedule: {
            type: Object,
            required: false,
        },
        visible: false,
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
};



// const route = useRoute();

// const data = reactive({
//     insSeq: 0,
//     schedule: {},
// });

const getItems = async () => {
    util.loading(true);
    console.log("getItems");
    const res = await Facility.selectInspect(props.insSeq);
    if(util.checkResponse(res)) {
        console.log(res);
        data.schedule = res.schedule;
        console.log(data.schedule);
    }
    util.loading(false);
}

// onMounted(async () => {
//     console.log(props.insSeq);
//     console.log(route.params);
//     data.insSeq = Number(props.insSeq);
//     await getItems();
    
// });

// const closeDialog = () => {

// };
</script>
<style>
</style>