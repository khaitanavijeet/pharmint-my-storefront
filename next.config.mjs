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
    return [{ source: "/", destination: "/my", permanent: false }];
  },
};

export default nextConfig;
