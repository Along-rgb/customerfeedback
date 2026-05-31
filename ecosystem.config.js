/**
 * PM2 Ecosystem Configuration for VPS Deployment (Non-Docker)
 *
 * Usage:
 *   pm2 start ecosystem.config.js
 *   pm2 save
 *   pm2 startup
 */
module.exports = {
  apps: [
    {
      name: 'survey-svc',
      script: './node_modules/next/dist/bin/next',
      args: 'start',
      cwd: '/var/www/survey-svc',
      instances: 1, // Set to 'max' for cluster mode (uses all CPU cores)
      exec_mode: 'fork', // Use 'cluster' if instances > 1
      autorestart: true,
      max_restarts: 10,
      min_uptime: '10s',
      restart_delay: 4000,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        NEXT_TELEMETRY_DISABLED: '1',
      },
      // Log configuration
      log_file: '/var/log/pm2/survey-svc/combined.log',
      out_file: '/var/log/pm2/survey-svc/out.log',
      error_file: '/var/log/pm2/survey-svc/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      // Ensure .env file is loaded (Next.js auto-loads .env.local or .env.production)
      // Make sure .env file exists in cwd before starting
    },
  ],
};
