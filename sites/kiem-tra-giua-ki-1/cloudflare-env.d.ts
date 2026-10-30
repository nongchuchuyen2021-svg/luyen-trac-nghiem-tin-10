declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    MIDTERM_ADMIN_PASSWORD?: string;
    MIDTERM_SESSION_SECRET?: string;
    GEMINI_API_KEY?: string;
    OPENAI_API_KEY?: string;
    MIDTERM_AI_MODEL?: string;
    MIDTERM_AI_PROVIDER?: string;
    MIDTERM_GEMINI_RELAY_URL?: string;
    MIDTERM_GEMINI_RELAY_SECRET?: string;
    BUCKET?: R2Bucket;
  }
}
