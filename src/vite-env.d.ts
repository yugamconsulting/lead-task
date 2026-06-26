/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_EMAILJS_SERVICE_ID: string
  readonly VITE_EMAILJS_TEMPLATE_ID: string
  readonly VITE_EMAILJS_PUBLIC_KEY: string
  readonly VITE_GA_TRACKING_ID: string
  readonly VITE_SENTRY_DSN: string
  readonly VITE_APP_SECRET: string
  readonly VITE_SESSION_TIMEOUT: string
  readonly VITE_RATE_LIMIT_MAX: string
  readonly VITE_RATE_LIMIT_WINDOW: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
