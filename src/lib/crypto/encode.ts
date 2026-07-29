export type EncodingType = "base64" | "url" | "hex" | "ascii" | "binary" | "unicode";

export function encodeText(type: EncodingType, text: string): string {
  switch (type) {
    case "base64":
      return btoa(unescape(encodeURIComponent(text)));
    case "url":
      return encodeURIComponent(text);
    case "hex":
      return [...new TextEncoder().encode(text)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
    case "ascii":
      return [...text].map((c) => c.charCodeAt(0)).join(" ");
    case "binary":
      return [...new TextEncoder().encode(text)].map((b) => b.toString(2).padStart(8, "0")).join(" ");
    case "unicode":
      return [...text].map((c) => "U+" + c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")).join(" ");
  }
}

export function decodeText(type: EncodingType, text: string): string {
  switch (type) {
    case "base64":
      return decodeURIComponent(escape(atob(text.trim())));
    case "url":
      return decodeURIComponent(text);
    case "hex":
      return new TextDecoder().decode(new Uint8Array(text.trim().split(/\s+/).map((h) => parseInt(h, 16))));
    case "ascii":
      return text.trim().split(/\s+/).map((n) => String.fromCharCode(parseInt(n, 10))).join("");
    case "binary":
      return new TextDecoder().decode(new Uint8Array(text.trim().split(/\s+/).map((b) => parseInt(b, 2))));
    case "unicode":
      return text.trim().split(/\s+/).map((u) => String.fromCodePoint(parseInt(u.replace(/^U\+/i, ""), 16))).join("");
  }
}
