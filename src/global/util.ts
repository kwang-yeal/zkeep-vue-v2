import { getCurrentInstance, h } from 'vue'
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus'

import moment from 'moment'
import axios from 'axios'
import request from '~/global/request'

export default class util {
  static login(store: any, res: any) {
    console.log()
    store.commit('setLogin', { token: res.ssn, user: res.loginMember })
  }

  static isNull(value: string) {
    if (value == null || value == undefined || value == '') {
      return true
    } else {
      return false
    }
  }

  static toSnakeCase(str:string) {
    return str.replace(/([A-Z])/g, "_$1").toLowerCase();
  }
  

  static getExt(value: string) {
    return value.split('.').pop()
  }

  static forceUpdate() {
    const instance = getCurrentInstance()
    instance?.proxy?.$forceUpdate()
  }

  static money(num: number) {
    num = this.getInt(num)
    var regexp = /\B(?=(\d{3})+(?!\d))/g
    return num.toString().replace(regexp, ',')
  }

  static moneyfloat(num: any) {
    num = parseFloat(num)
    num = Math.floor(num * 100) / 100
    var regexp = /\B(?=(\d{3})+(?!\d))/g
    return num.toString().replace(regexp, ',')
  }

  static moneyempty(num: number) {
    num = this.getInt(num)

    if (num == 0) {
      return ''
    }

    var regexp = /\B(?=(\d{3})+(?!\d))/g
    return num.toString().replace(regexp, ',')
  }

  static makeDate(year: number, month: number, day: number) {
    return this.pad(year, 4) + '-' + this.pad(month, 2) + '-' + this.pad(day, 2)
  }

  static area(num: number) {
    num = Math.floor(num * 1000) / 1000
    var regexp = /\B(?=(\d{3})+(?!\d))/g
    return num.toString().replace(regexp, ',')
  }

  static clone(obj: any) {
    return JSON.parse(JSON.stringify(obj))
  }

  static replaceAll(str: string, searchStr: string, replaceStr: string) {
    return str.split(searchStr).join(replaceStr)
  }

  static nl2br(str: string) {
    if (this.isNull(str)) {
      return ''
    }
    return this.replaceAll(str, '\n', '<BR/>')
  }

  static getDate(d: any) {
    if (this.isNull(d) || d == '') {
      return ''
    }

    d.setTime(d.getTime() + 9 * 60 * 60 * 1000)
    return moment(d).format('YYYY.MM.DD')
  }

  static getYear(d: string) {
    if (this.isNull(d)) {
      return ''
    }

    let temp = d.split('-')
    return temp[0]
  }

  static alert(str: string) {
    // console.log(str)
    // console.log(str.replace(/(\n)/g, "<br/>"));
    ElMessageBox.alert(str.replace(/(\n)/g, "<br/>"), '', {
      // if you want to disable its autofocus
      // autofocus: false,
      dangerouslyUseHTMLString: true,
      confirmButtonText: '닫기',
    })
  }
  static info(str: string) {
    //ElMessage({message: str, duration: 1000})
  }

  static error(str: string) {
    ElMessage.error({ message: str, duration: 1000 })
  }

  static confirm(title: string, successFunc?: any, cancelFunc?: any) {
    const message = h('div', { style: { whiteSpace: 'pre-line' } }, title)
    ElMessageBox.confirm(message as any, '', {
      confirmButtonText: '확인',
      cancelButtonText: '취소',
      type: 'warning',
    })
      .then(() => {
        if (successFunc != undefined && successFunc != null) {
          successFunc()
        }
      })
      .catch(() => {
        if (cancelFunc != undefined && cancelFunc != null) {
          cancelFunc()
        }
      })
  }

  static messagebox(title: string, content: string, func: any) {
    ElMessageBox.alert(content, title, {
      confirmButtonText: '확인',
      callback: (action: any) => {
        if (func != undefined && func != null) {
          func()
        }
      },
    })
  }

  static prompt(title: string, successFunc: any, cancelFunc: any) {
    ElMessageBox.prompt(title, '', {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '확인',
      cancelButtonText: '취소',
    })
      .then(({ value }) => {
        if (successFunc != undefined && successFunc != null) {
          successFunc(value)
        }
      })
      .catch(({ value }) => {
        if (cancelFunc != undefined && cancelFunc != null) {
          cancelFunc(value)
        }
      })
  }


  static getInt(value: any) {
    if (util.isEmpty(value)) {
      return 0
    }

    if (typeof value == 'string') {
      value = value.replace(/,/g, '')
    }

    /*
        if (typeof value == 'number') {
            return value
        }
        */

    const ret = parseInt(value)
    if (isNaN(ret)) {
      return 0
    }

    return ret
  }

  static getFloat(value: any) {
    if (value == undefined || value == null) {
      return 0
    }

    if (typeof value == 'string') {
      value = value.replace(/,/g, '')
    }

    /*
        if (typeof value == 'number') {
            return value
        }
        */

    const ret = parseFloat(value)
    if (isNaN(ret)) {
      return 0
    }

    return ret
  }

  static fixed(value: number, size: number) {
    const mul = Math.pow(10, size)
    let num = Math.floor(value * mul) / mul

    return num
  }

  private static _loading: any = null

  static loading(value: boolean) {
    if (value == true) {
      this._loading = ElLoading.service({
        lock: true,
        text: 'Loading',
        background: 'rgba(0, 0, 0, 0.7)',
      })
    } else {
      this._loading.close()
    }
  }

  static pad(value: any, width: number) {
    let str = '' + value
    return str.length >= width ? str : new Array(width - str.length + 1).join('0') + str
  }

  static async download(store: any, url: string, filename: string) {
    // console.log("url::" + url)
    // console.log(filename)
    util.loading(true);
    axios.get(import.meta.env.VITE_REPORT_URL + url, {
      responseType: 'blob',
      headers: {
        Authorization: 'Bearer ' + store.state.token,
      },
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', filename)
      document.body.appendChild(link)
      link.click()
    })
    .catch(exception => {
      console.log(exception)
      alert('파일 다운로드 실패')
    });
    util.loading(false);
  }

  static convertDate(value: any): string {
    if (this.isNull(value) || value == '') {
      return ''
    }

    if (typeof value == 'string' || typeof value == 'number') {
      let d = new Date(value)
      return util.getDate(d)
    }

    if (!this.isNull(value) && value != 0) {
      return util.getDate(value)
    }

    return ''
  }

  static convertDBDate(value: any) {
    if (this.isNull(value) || value == '') {
      return '1000-01-01'
    }

    if (typeof value == 'string' || typeof value == 'number') {
      let d = new Date(value)
      return util.getDate(d)
    }

    if (!this.isNull(value) && value != 0) {
      return util.getDate(value)
    }

    return '1000-01-01'
  }
  
  /**
   * unix timestamp를 날짜형으로 변환
   * @param row 
   * @param col 
   * @param value 
   */
  static timestampToDate(str: string) {
    // console.log(str)
    if(this.isEmpty(str)) {
      return ''
    }
    const date = new Date(Number(str))
    return moment(date).format('YYYY.MM.DD')
  }

  static isEmpty(str: any) {
    return(str === undefined || str === null || str === "" || str.length === 0)
  }

  /**
   * from 값이 isEmpty일 경우 to로 치환
   * @param from 
   * @param to 
   */
  static emptyTo(from: any, to: any) {
    // console.log(`@@util.emptyTo => ${from} -> ${to}`)
    if(util.isEmpty(from)) {
      // console.log(`${from}이 empty이므로 ${to} 반환`)
      return to
    }
    return from
  }

  static stringToDate(str:string) {
    const yyyy = Number(str.substring(0, 4))
    let mm = Number(str.substring(4, 6)) - 1
    return new Date(yyyy, mm)
  }

  static stringToDtm(str:string) {
    if(util.isEmpty(str)) {
      return ''
    }
    str = str.replace(/[^0-9]/g, '');
    let date = str.substring(0, 4) + "." + str.substring(4, 6) + "." + str.substring(6, 8);
    if(str.length > 8) {
      date += " " + str.substring(8, 10) + ":" + str.substring(10, 12);
    }
    return date;
  }

  /**
   * 서버 response 결과 체크
   * @param result 
   * @returns 
   */
  static checkResult(result: any) {
    if(util.isEmpty(result)) {
      alert("오류가 발생했습니다. 관리자에게 문의하세요.")
      return false
    } else if(result.code != 1) {
      alert(result.msg)
      return false
    }
    return true
  }

  /**
   * 서버 response 결과 체크
   * @param response 
   * @returns 
   */
  static checkResponse(response: any) {
    // console.log(response);
    if(util.isEmpty(response)) {
      alert("오류가 발생했습니다. 관리자에게 문의하세요.");
      return false;
    }
    const result = response.result;
    if(util.isEmpty(result)) {
      alert("오류가 발생했습니다. 관리자에게 문의하세요.")
      return false
    } else if(result.code != 1) {
      alert(result.msg)
      return false
    }
    return true
  }

  static async logout() {
    const res = await request({
      method: 'GET',
      url: "/api/v1/member/logout"
    })
    return res;
  }

  static async get(url: string, params?: Record<string, any>) {
    return request({ method: 'GET', url, params }) as any
  }

  static async post(url: string, data?: Record<string, any>) {
    return request({ method: 'POST', url, data }) as any
  }

  static autoBizNoHyphen = (val: string) => {
    //console.log(event.target.value)
    return(val.replace(/[^0-9]/g, '').replace(/^(\d{0,3})(\d{0,2})(\d{0,5})$/g, "$1-$2-$3").replace(/(\-{1,2})$/g, ""));
    // val = val + "adf"
  }

  /** 숫자만 추출 (검색·저장 정규화용) */
  static normalizeDigits = (val: any): string => {
    if (val === null || val === undefined) return ''
    return ('' + val).replace(/[^0-9]/g, '')
  }

  /** 저장용 사업자번호 정규화: 숫자 10자리면 숫자만, 아니면 원본 보존 */
  static normalizeBizForSave = (val: any): string => {
    if (val === null || val === undefined) return val
    const s = '' + val
    const d = s.replace(/[^0-9]/g, '')
    return d.length === 10 ? d : s
  }

  /** 저장용 전화 정규화: 숫자 8~11자리면 숫자만, 아니면 원본 보존 */
  static normalizeTelForSave = (val: any): string => {
    if (val === null || val === undefined) return val
    const s = '' + val
    const d = s.replace(/[^0-9]/g, '')
    return (d.length >= 8 && d.length <= 11) ? d : s
  }

  /** 사업자번호 표시 포맷. 10자리면 000-00-00000, 아니면 원본 그대로 */
  static formatBizNo = (val: any): string => {
    if (val === null || val === undefined || val === '') return ''
    const s = '' + val
    const d = s.replace(/[^0-9]/g, '')
    if (d.length !== 10) return s
    return d.substring(0, 3) + '-' + d.substring(3, 5) + '-' + d.substring(5)
  }

  /** 전화번호 표시 포맷. 정규화 가능한 자리수면 하이픈, 아니면 원본 그대로 */
  static formatTel = (val: any): string => {
    if (val === null || val === undefined || val === '') return ''
    const s = '' + val
    const d = s.replace(/[^0-9]/g, '')
    if (d.length === 11) return d.substring(0, 3) + '-' + d.substring(3, 7) + '-' + d.substring(7)
    if (d.length === 10) {
      if (d.startsWith('02')) return '02-' + d.substring(2, 6) + '-' + d.substring(6)
      return d.substring(0, 3) + '-' + d.substring(3, 6) + '-' + d.substring(6)
    }
    if (d.length === 9 && d.startsWith('02')) return '02-' + d.substring(2, 5) + '-' + d.substring(5)
    if (d.length === 8) return d.substring(0, 4) + '-' + d.substring(4)
    return s // 정규화 불가 → 원본 그대로
  }

  /**
   * 문자 혼합 입력에서 전화번호 + 잔여문자(담당자명 등) 분리.
   *  "010-9430-2217 유광열" → { tel: '01094302217', name: '유광열' }
   *  번호 못 찾으면 { tel: '', name: 원본 } (입력 버리지 않음)
   */
  static splitTelAndName = (val: any): { tel: string; name: string } => {
    if (val === null || val === undefined || ('' + val).trim() === '') return { tel: '', name: '' }
    const s = '' + val
    const m = s.match(/(01[016789][-\s]?\d{3,4}[-\s]?\d{4}|0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{4}|1\d{3}[-\s]?\d{4})/)
    if (m && m.index !== undefined) {
      const tel = m[0].replace(/[^0-9]/g, '')
      const name = (s.substring(0, m.index) + ' ' + s.substring(m.index + m[0].length)).trim().replace(/\s+/g, ' ')
      return { tel, name }
    }
    return { tel: '', name: s.trim() }
  }

  // static autoBizNoHyphen(val) {
  //   console.log(val);
  // }


  /**
   * json 객체를 get 호출용 쿼리스트링으로 변환. 
   * get 호출시 request의 url에 이어서 붙이고 params, data부분은 빼고 보낼 것
   * @param initialObj 
   * @returns 
   */
  static objectToQueryString = (initialObj: any) => {
    if(this.isEmpty(initialObj))
      return ""
    const reducer = (obj: any, parentPrefix = null) => (prev: any, key: any) => {
      const val = obj[key];
      // console.log("key::" + key + ", val::" + val)
      
      key = encodeURIComponent(key);
      // const prefix = parentPrefix ? `${parentPrefix}[${key}]` : key;
      const prefix = parentPrefix ? `${parentPrefix}.${key}` : key;

      if (val == null || typeof val === 'function') {
        prev.push(`${prefix}=`);
        return prev;
      }

      if (['number', 'boolean', 'string'].includes(typeof val)) {
        prev.push(`${prefix}=${encodeURIComponent(val)}`);
        // prev.push(`${prefix}=${val}`);
        return prev;
      }

      prev.push(Object.keys(val).reduce(reducer(val, prefix), []).join('&'));
      return prev;
    };

    return Object.keys(initialObj).reduce(reducer(initialObj), []).join('&');
  };

  // static jsonToQueryString = (payload: any) => {
  //   const str = Object.entries(payload).map(e => {
  //     if (['number', 'boolean', 'string'].includes(typeof e)) {
  //       e.join("=")
  //     } else {
  //       this.jsonToQueryString(e)
  //     }
  //     // e.join("=")
  //   }).join("&");
  //   // console.log(str)
  //   // const str = new URLSearchParams(payload).toString()
  //   console.log("jsonToQueryString => " + str)
  // }


  static tableDate(row: any, col: any, value: string) {
    if (util.isEmpty(value) || value == '0000-00-00' || value == '1000-01-01') {
      return ''
    }

    // let temp = value.split('-')
    let str = `${value.substring(0, 4)}.${value.substring(4, 6)}`
    if(value.length === 8) {
      str += "." + value.substring(6, 8)
    }
    
    return str
  }

  static tableDatetime(row: any, col: any, value: string) {
    return value.replaceAll('-', '.')
  }
  
  static viewDate(value: string) {
    if (this.isNull(value) || value == '' || value == '0000-00-00' || value == '1000-01-01') {
      return ''
    }
    if(value.length === 6) {
      return `${value.substring(0, 4)}.${value.substring(4, 6)}`
    } else if(value.length === 8) {
      return `${value.substring(0, 4)}.${value.substring(4, 6)}.${value.substring(6, 8)}`
    }

    let temp = value.split('-')

    return `${temp[0]}.${temp[1]}.${temp[2]}`
  }

  static viewDatetime(value: string): string {
    return value.replaceAll('-', '.')    
  }

  static getImagePath(filename: string, dir: string) {
    if (dir != undefined && dir != '') {
      filename = `${dir}/${filename}`
    }

    return import.meta.env.VITE_REPORT_URL + '/webdata/' + filename
  }

  static getCurrentDate() {
    let d = new Date()
    return this.makeDate(d.getFullYear(), d.getMonth() + 1, d.getDate())
  }

  /**
   * key의 값과 target과 같은 글자가 많은 순으로 정렬
   * arr: json array, key: 비교할 field의 key, target: 비교할 문자열
   */
  static sortByMatchingKey(arr: any[], key: string, target: string) {
    // 두 문자열에서 일치하는 문자의 수를 계산하는 함수
    // const getMatchCount = (str, target) => {
    //     const targetChars = new Set(target); // 대상 문자열의 문자 집합
    //     const matchCnt = str.split('').filter(char => targetChars.has(char)).length;
    //     // if(matchCnt > 3) {
    //     //   console.log("str: " + str + ", target: " + target + ", matchCnt: " + matchCnt);
    //     // }
    //     return matchCnt;
    // };
    // 두 문자열 간의 최장 공통 부분 문자열 길이를 계산하는 함수
    const getMatchCount = (str1:string, str2:string) => {
      const len1 = str1.length;
      const len2 = str2.length;
      const dp = Array.from({ length: len1 + 1 }, () => Array(len2 + 1).fill(0));
      let maxLength = 0;

      for (let i = 1; i <= len1; i++) {
          for (let j = 1; j <= len2; j++) {
              if (str1[i - 1] === str2[j - 1]) {
                  dp[i][j] = dp[i - 1][j - 1] + 1;
                  maxLength = Math.max(maxLength, dp[i][j]);
              }
          }
      }
      return maxLength;
    };

    // 배열을 일치하는 문자 수에 따라 정렬
    return arr.sort((a: any, b: any) => {
        const aValue = a[key] || ""; // key가 없으면 빈 문자열
        const bValue = b[key] || ""; // key가 없으면 빈 문자열
        const aMatchCount = getMatchCount(aValue, target);
        const bMatchCount = getMatchCount(bValue, target);
        a.matchCnt = aMatchCount;
        b.matchCnt = bMatchCount;
        
        return bMatchCount - aMatchCount;
        // return getMatchCount(bValue, target) - getMatchCount(aValue, target);
    });
}
  static getScore(value: number): number {
    let rate: number = 0

    if (value <= 100) {
      rate = 1
    } else if (value > 100 && value <= 200) {
      rate = 1.2
    } else if (value > 200 && value <= 300) {
      rate = 1.3
    } else if (value > 300 && value <= 400) {
      rate = 1
    } else if (value > 400 && value <= 500) {
      rate = 1.2
    } else if (value > 500 && value <= 600) {
      rate = 1
    } else if (value > 600 && value <= 700) {
      rate = 1.35
    } else if (value > 700 && value <= 800) {
      rate = 1.25
    } else if (value > 800 && value <= 900) {
      rate = 1.5
    } else if (value > 900 && value <= 1000) {
      rate = 1.85
    } else if (value > 1000 && value <= 1250) {
      rate = 2.5
    } else if (value > 1250 && value <= 1500) {
      rate = 3
    } else if (value > 1500 && value <= 2000) {
      rate = 3
    } else if (value > 2000 && value <= 2499) {
      rate = 3.35
    }

    return rate
  }

  static makeArray(arr: any) {
    return arr.join(',')
  }
}
