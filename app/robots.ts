import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://elevore.web.id";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/private/", "/admin/", "/api/", "/go/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
