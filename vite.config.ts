import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

const pathSrc = path.resolve(__dirname, 'src')

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    port: 4000,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        // target: 'https://site.zkeep.space',  // 운영서버
        target: 'http://zkeep.my-sharing.com',  // 테스트서버
        changeOrigin: true,
        secure: false,
      },
      '/webdata': {
        // target: 'https://site.zkeep.space',  // 운영서버
        target: 'http://zkeep.my-sharing.com',  // 테스트서버
        changeOrigin: true,
        secure: false,
      },
    },
  },
  resolve: {
    alias: {
      '~/': `${pathSrc}/`
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "~/styles/element/index.scss" as *;`,
      },
    },
  },
  plugins: [
    vue(),
    Components({
      // allow auto load markdown components under `./src/components/`
      extensions: ['vue', 'md'],
      // allow auto import and register components used in markdown
      include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
      resolvers: [
        ElementPlusResolver({
          importStyle: 'sass',
        }),
      ],
      dts: 'src/components.d.ts',
    }),
  ],
})
