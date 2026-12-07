import type { AssetRef } from "./types.js";

export type LinkAsset = AssetRef | string;

function isContract(input: LinkAsset): input is string {
  return typeof input === "string" && /^C[A-Z2-7]{55}$/.test(input);
}

export function stellarExpertUrl(asset: LinkAsset): string {
  if (isContract(asset)) {
    return `https://stellar.expert/explorer/public/contract/${asset}`;
  }
  const { code, issuer } = typeof asset === "string" ? { code: asset, issuer: null } : asset;
  if (issuer === null) {
    return `https://stellar.expert/explorer/public/asset/native`;
  }
  return `https://stellar.expert/explorer/public/asset/${code}-${issuer}`;
}

export function stellarXUrl(asset: LinkAsset): string {
  if (isContract(asset)) return `https://stellarx.com/contract/${asset}`;
  const { code, issuer } = typeof asset === "string" ? { code: asset, issuer: null } : asset;
  if (issuer === null) return `https://stellarx.com/markets/XLM`;
  return `https://stellarx.com/markets/${code}:${issuer}`;
}

export function lobstrUrl(asset: LinkAsset): string {
  if (isContract(asset)) return `https://lobstr.co/contract/${asset}`;
  const { code, issuer } = typeof asset === "string" ? { code: asset, issuer: null } : asset;
  if (issuer === null) return `https://lobstr.co/trade/XLM`;
  return `https://lobstr.co/trade/${code}:${issuer}`;
}
