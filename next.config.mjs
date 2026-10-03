/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // A stray lockfile in the home directory makes Next guess the wrong workspace root.
  outputFileTracingRoot: import.meta.dirname,
  // Hidden page: a static HTML file under public/, reachable only by typing the URL.
  rewrites: async () => [{ source: '/caged', destination: '/caged/index.html' }],
};

export default nextConfig;
