/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a second copy (e.g. a test run) build into its own folder.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The app page is read from shell/app.html at request time; ship it with the function.
  outputFileTracingIncludes: { "/": ["./shell/**"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
        ],
      },
    ];
  },
};

export default nextConfig;
