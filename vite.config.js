import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Load env variables to process.env so our local API handler can access RESEND_API_KEY
  const env = loadEnv(mode, process.cwd(), '')
  process.env = { ...process.env, ...env }

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'api-server-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url === '/api/send-email' && req.method === 'POST') {
              try {
                // Parse request body
                let body = '';
                await new Promise((resolve) => {
                  req.on('data', chunk => { body += chunk; });
                  req.on('end', resolve);
                });
                
                const { handler } = await server.ssrLoadModule('./netlify/functions/send-email.js');
                const result = await handler({ httpMethod: req.method, body });
                res.statusCode = result.statusCode;
                res.setHeader('Content-Type', 'application/json');
                res.end(result.body);
              } catch (err) {
                console.error('Vite API Middleware Error:', err);
                res.statusCode = 500;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
              }
            } else {
              next();
            }
          });
        }
      }
    ]
  }
})
