/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Product images are stored on these hosts. Next.js fetches and resizes them
    // on the server, so the plain-http pharmint.net images are served over https.
    remotePatterns: [
      { protocol: "http", hostname: "pharmint.net" },
      { protocol: "https", hostname: "pharmint.net" },
      { protocol: "https", hostname: "media.pharmint.com" },
    ],
  },
  async redirects() {
    // The previous site put every page under /my. Keep those addresses working.
    return [
      { source: "/my", destination: "/", permanent: true },
      { source: "/my/:path*", destination: "/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
