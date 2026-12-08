import type { MetadataRoute } from "next";

// Makes the app installable: Chrome (desktop and Android) shows "Install",
// and it then opens in its own window with its own icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Top Marketer Toolkit",
    short_name: "Top Marketer",
    description: "The companion app for Top Producer = Top Marketer by Krista Mashore.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    orientation: "portrait",
    background_color: "#F5F2EB",
    theme_color: "#F5F2EB",
    categories: ["business", "productivity", "education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Read the book", url: "/#book", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Ask the coach", url: "/#ask", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
