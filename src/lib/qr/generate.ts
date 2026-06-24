/**
 * QR code generation for the permanent /menu URL.
 *
 * Generates on-demand; nothing is persisted to disk or the database.
 * The QR always points to /menu — it never changes regardless of content updates.
 */

import QRCode from "qrcode";

/**
 * Returns a base64-encoded PNG data URL of the QR code.
 * Suitable for use in an <img src="..."> tag.
 */
export async function generateMenuQrDataUrl(siteUrl: string): Promise<string> {
  const menuUrl = `${siteUrl.replace(/\/$/, "")}/menu`;

  return QRCode.toDataURL(menuUrl, {
    errorCorrectionLevel: "M",
    type: "image/png",
    width: 400,
    margin: 2,
    color: {
      dark: "#1a1a1a",
      light: "#ffffff",
    },
  });
}

/**
 * Returns a raw PNG Buffer of the QR code.
 * Used when serving the QR as a downloadable image via an API route.
 */
export async function generateMenuQrBuffer(siteUrl: string): Promise<Buffer> {
  const menuUrl = `${siteUrl.replace(/\/$/, "")}/menu`;

  return QRCode.toBuffer(menuUrl, {
    errorCorrectionLevel: "M",
    type: "png",
    width: 800,
    margin: 2,
    color: {
      dark: "#1a1a1a",
      light: "#ffffff",
    },
  });
}
