<template>
    <el-dialog @close="closeDialog" width="30%">
      <div class="member-detail">
        <h2>{{ building.bdName }}</h2>
        <p>seq: {{ building.bdSeq }}</p>
      </div>
    </el-dialog>
  </template>
  
  <script>
  import { Facility } from '~/models';
  export default {
    name: 'MemberDetail',
    props: {
      building: {
        type: Object,
        required: true,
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
  const listFacility = async(params) => {
    const res = await Facility.find(params);
    console.log(res);
  }
  </script>
  
  <style scoped>
  .member-detail {
    padding: 20px;
  }
  </style>
  