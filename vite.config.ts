import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// 폰 등 다른 기기가 연결을 갑자기 끊으면(ECONNRESET) 소켓 에러가 처리되지 않아
// 개발 서버가 통째로 죽는 문제 방지
function ignoreSocketResets(): Plugin {
  const isReset = (err: NodeJS.ErrnoException) =>
    err?.code === 'ECONNRESET' || err?.code === 'EPIPE' || err?.code === 'ECONNABORTED';
  return {
    name: 'ignore-socket-resets',
    configureServer(server) {
      server.httpServer?.on('connection', (socket) => {
        socket.on('error', (err: NodeJS.ErrnoException) => {
          if (!isReset(err)) console.error(err);
        });
      });
      server.httpServer?.on('clientError', (err: NodeJS.ErrnoException, socket) => {
        if (!isReset(err)) console.error(err);
        socket.destroy();
      });
      process.on('uncaughtException', (err: NodeJS.ErrnoException) => {
        if (isReset(err)) return;
        console.error(err);
        process.exit(1);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), ignoreSocketResets()],
  server: {
    // 같은 Wi-Fi의 폰에서도 접속할 수 있도록 모든 네트워크 주소에서 열기
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    open: true,
  },
});
