import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {

  const env = loadEnv(mode, process.cwd(), '');

  const frontendURL = env.VITE_API_FRONTEND;
  const backendURL = env.VITE_API_BACKEND;

  const allowedHosts = [backendURL, frontendURL]

  return {
    plugins: [
      react({
        babel: {
          plugins: [['babel-plugin-react-compiler']],
        },
      }),
    ],
    server: {
      allowedHosts,
      port: 5173,
      open: true,
    },
  };
});
