/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    ADMIN_PASSWORD: string;
    SESSION_SECRET: string;
  }
}

declare namespace App {
  interface Locals {
    authed: boolean;
  }
}
