import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://qrstudio.app";
  const routes = [
    "",
    "/create",
    "/customize",
    "/scan",
    "/bulk",
    "/history",
    "/templates",
    "/about",
    "/privacy",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));
}
