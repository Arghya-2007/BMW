const isProduction = process.env.NODE_ENV === "production";

export function getSiteUrl(): URL {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const deploymentHost = process.env.VERCEL_URL?.trim();
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? productionHost ?? deploymentHost
      : deploymentHost ?? productionHost;
  const value =
    configuredUrl ??
    (vercelHost ? `https://${vercelHost}` : undefined) ??
    (isProduction ? undefined : "http://localhost:3000");

  if (!value) {
    throw new Error(
      "Set NEXT_PUBLIC_SITE_URL to the public HTTPS origin before building for production."
    );
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an absolute URL, for example https://bmw.devarghya.in."
    );
  }

  if (
    (url.protocol !== "https:" && url.protocol !== "http:") ||
    url.pathname !== "/" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin without a path, credentials, query, or fragment."
    );
  }

  if (isProduction && url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
  }

  return new URL(url.origin);
}
