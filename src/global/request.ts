import axios from 'axios'
import store from '../store'
import router from '../router'
import util from '~/global/util'

// create an axios instance
const request = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // url = base url + request url
  // withCredentials: true, // send cookies when cross-domain requests
  timeout: 1000 * 60 * 10, // request timeout
})

request.interceptors.request.use(
  async function (config: any) {
    config.headers.Authorization = 'Bearer ' + store.state.token

    if (config.data instanceof FormData) {
      try {
        const formData = config.data as FormData;
        const files: File[] = [];
        formData.forEach((value) => {
          if (value instanceof File) {
            files.push(value);
          }
        });

        if (files.length > 0) {
          await Promise.all(files.map(file => {
            return new Promise<void>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve();
              reader.onerror = () => reject(new Error('FileChanged'));
              reader.readAsArrayBuffer(file.slice(0, 1));
            });
          }));
        }
      } catch (e: any) {
        if (e.message === 'FileChanged') {
          util.loading(false);
          util.alert("파일 내용이 변경됐습니다. 다시 선택해주세요.");
          return new Promise(() => {}); // Abort request and hang caller
        }
      }
    }

    return config
  },
  function (error) {
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
request.interceptors.response.use(
  function (response) {
    const res = response.data;

    // if the custom code is not 20000, it is judged as an error.
    /*
    if (response.status !== 200) {
      Message({
        message: res.message || 'Error',
        type: 'error',
        duration: 5 * 1000
      })

      // 50008: Illegal token; 50012: Other clients logged in; 50014: Token expired;
      if (response.status === 50008 || response.status === 50012 || response.status === 50014) {
        // to re-login
        MessageBox.confirm('You have been logged out, you can cancel to stay on this page, or log in again', 'Confirm logout', {
          confirmButtonText: 'Re-Login',
          cancelButtonText: 'Cancel',
          type: 'warning'
        }).then(() => {
          store.dispatch('user/resetToken').then(() => {
            location.reload()
          })
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    } else {
      return res
    }
    */

    return res;
  },
  function (error) {
    if (error.config && error.config.skipErrorAlert) {
      util.loading(false);
      return Promise.reject(error);
    }

    if(error.response) {
      // const response = error.response;
      const status = error.response.status;
      if(status === 400) {
        store.commit('setLogout');
        router.push({ name: 'SignIn' });
      } else if(status === 500) {
        let msg = "서버 오류가 발생했습니다. \n관리자에게 문의하세요.";
        const data = error.response.data;
        let errorMsg = '';

        if (typeof data === 'string') {
          errorMsg = data;
        } else if (data && data.message) {
          errorMsg = data.message;
        }

        if (errorMsg) {
          const parts = errorMsg.split('nested exception is');
          if (parts.length > 1) {
            const lastPart = parts[parts.length - 1];
            const colonIndex = lastPart.indexOf(':');
            if (colonIndex !== -1) {
              let extracted = lastPart.substring(colonIndex + 1).trim();
              const tagIndex = extracted.indexOf('<');
              if (tagIndex !== -1) {
                extracted = extracted.substring(0, tagIndex);
              }
              const lineIndex = extracted.indexOf('\n');
              if (lineIndex !== -1) {
                extracted = extracted.substring(0, lineIndex);
              }
              if (extracted) {
                msg = extracted.trim();
              }
            }
          }
        }
        alert("서버 오류가 발생했습니다. \n" + msg);
      }
    } else if(error.request) {
      alert("응답이 없습니다. \n인터넷 연결 상태를 확인해주세요.");
    } else if (error instanceof Error) {
      if(error.name === "TimeoutError") {
        alert("응답시간이 초과 되었습니다. \n인터넷 연결상태를 확인하시고 다시 시도해주세요.");
      } else {
        alert("오류가 발생했습니다.");
      }
    }
    util.loading(false);

    // if (error.response && error.response.status === 401) {
    //   store.commit('clear')
    //   router.push({ name: 'SignIn' })
    // } else {
    //   alert("서버 오류가 발생했습니다. \n관리자에게 문의하세요.");
    //   util.loading(false)
    // }
    console.log('err' + error)
    
    return Promise.reject(error)
  }
);

export default request
