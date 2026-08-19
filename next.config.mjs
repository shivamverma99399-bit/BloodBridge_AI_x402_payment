/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    if (process.env.NEXT_PUBLIC_IS_HOSPITAL_APP === 'true') {
      return [
        {
          source: '/',
          destination: '/hospital',
          permanent: false,
        },
      ];
    }
    return [];
  },
};

export default nextConfig;
