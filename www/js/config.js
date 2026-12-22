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

export const PROFILE_KEY = 'bypass-profile-v1';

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

export function isPlaceholderClientId(clientId) {
  return !clientId || clientId.includes('YOUR_');
}
