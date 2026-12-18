/**
 * Capacitor configuration for future Android & iOS native packaging.
 * To build a static bundle for Capacitor:
 *   1. Add `output: "export"` to next.config.ts
 *   2. Run `npm run build`
 *   3. Run `npx cap add android` / `npx cap add ios`
 *   4. Run `npx cap sync`
 */
const config = {
  appId: "app.qrstudio.universal",
  appName: "QR Studio",
  webDir: "out",
  server: {
    androidScheme: "https",
  },
};

export default config;
