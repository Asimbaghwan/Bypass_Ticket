/**
 * App-wide configuration and constants.
 *
 * GOOGLE WEB CLIENT ID
 * --------------------
 * Create an OAuth 2.0 "Web application" client in Google Cloud Console:
 *   APIs & Services -> Credentials -> Create credentials -> OAuth client ID -> Web application
 *
 * Add every origin you open the web app from under "Authorized JavaScript origins"
 * (scheme + host + port, no trailing slash), for example:
 *   http://localhost:5173
 *
 * The same Web client ID is also used as the server (audience) client ID for
 * native Android Google Sign-In. Android additionally requires an Android OAuth
 * client (package name `com.asimbaghwan.bypassticket` + signing SHA-1) in the
 * same Google Cloud project — its client ID value is not used in the code.
 */
export const GOOGLE_WEB_CLIENT_ID =
  '1005085884078-7l3vpd6tdbgl7ceckph10dfcqgm9hufg.apps.googleusercontent.com';

/**
 * Native iOS sign-in uses an iOS-type OAuth client from the same Google Cloud
 * project. Create it for bundle ID `com.asimbaghwan.bypassticket`, then paste
 * its client ID here and its reversed client ID into the URL scheme in
 * `ios/App/App/Info.plist`. The web/PWA build on iPhone does not need this.
 */
export const IOS_GOOGLE_CLIENT_ID = 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com';
export const IOS_GOOGLE_URL_SCHEME = 'YOUR_REVERSED_IOS_CLIENT_ID';

export const PROFILE_KEY = 'bypass-profile-v1';
export const DEMO_MODE_KEY = 'bypass-demo-mode-v1';

export const OCR_REGION_WIDTH = 240;
export const OCR_REGION_HEIGHT = 100;
export const OCR_UPSCALE = 2;
export const PDF_PAGE_WIDTH = 794;

export const capacitor = window.Capacitor;
export const isNativeApp = Boolean(
  capacitor &&
  typeof capacitor.isNativePlatform === 'function' &&
  capacitor.isNativePlatform(),
);
export const isAndroidApp =
  isNativeApp &&
  typeof capacitor.getPlatform === 'function' &&
  capacitor.getPlatform() === 'android';
export const isIOSApp =
  isNativeApp &&
  typeof capacitor.getPlatform === 'function' &&
  capacitor.getPlatform() === 'ios';

export function isPlaceholderClientId(clientId) {
  return !clientId || clientId.includes('YOUR_');
}
