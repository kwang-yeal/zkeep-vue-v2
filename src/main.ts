import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import store from './store'
import { setupGlobalDirectives } from './directives'
import v3ImgPreview from 'v3-img-preview'

// import '~/styles/element/index.scss'
//


import ElementPlus from 'element-plus'
// import all element css, uncommented next line
import 'element-plus/dist/index.css'

// or use cdn, uncomment cdn link in `index.html`

import '~/styles/index.scss'

// If you want to use ElMessage, import it.
import 'element-plus/theme-chalk/src/message.scss'
import koKR from 'element-plus/es/locale/lang/ko'

import * as ElementPlusIconsVue from '@element-plus/icons-vue'

Date.prototype.format = function(dd) {
	var year = this.getFullYear();
	var month = (this.getMonth()+1) + "";
	if(month.length==1)
		month = "0" + month;
	var date = this.getDate() + "";
	if(date.length==1)
		date = "0" + date;
	var hour = this.getHours() + "";
	if(hour.length==1)
		hour = "0" + hour;
	var min = this.getMinutes() + "";
	if(min.length==1)
		min = "0" + min;
	var sec = this.getSeconds() + "";
	if(sec.length==1)
		sec = "0" + sec;
	
	if(dd == undefined || dd == null) {
		return year + "." + month + "." + date + " " + hour + ":" + min + ":" + sec;
	} else {
		dd = dd.replace(/yyyy/i, year);
		dd = dd.replace(/MM/, month);
		dd = dd.replace(/dd/i, date);
		dd = dd.replace(/hh/i, hour);
		dd = dd.replace(/mm/, min);
		dd = dd.replace(/ss/i, sec);
		return dd;
	}
}

const app = createApp(App)
setupGlobalDirectives(app)

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

app.use(router)
app.use(store)
app.use(ElementPlus, {
  locale: koKR,
})
app.use(v3ImgPreview, {  
})
app.mount('#app')
