// app/robots.ts
import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/app-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/admin"] },
    sitemap: `${APP_URL}/sitemap.xml`,
  };
}
