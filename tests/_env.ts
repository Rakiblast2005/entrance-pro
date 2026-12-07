// Import first: makes DATABASE_URL etc. available to modules that read env at import time.
try { (process as any).loadEnvFile?.(".env"); } catch { /* optional */ }
