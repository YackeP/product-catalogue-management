import { defineConfig } from 'kubb/config'
import { adapterOas } from '@kubb/adapter-oas'
import { pluginAxios } from '@kubb/plugin-axios'
import { pluginReactQuery } from '@kubb/plugin-react-query'
import { pluginTs } from '@kubb/plugin-ts'

export default defineConfig({
  input: '../backend/openapi/openapi.yaml',
  output: {
    path: './src/gen',
    clean: true,
  },
  adapter: adapterOas({ integerType: 'number' }),
  plugins: [pluginAxios(), pluginReactQuery({ hooks: true }), pluginTs()],
})
