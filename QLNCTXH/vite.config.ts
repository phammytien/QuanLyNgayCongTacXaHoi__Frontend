import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // Đặt cổng cố định, bạn có thể đổi thành số khác
    strictPort: true // Nếu cổng bị chiếm, Vite sẽ không tự chọn cổng mới
  }
})
