import type { Metadata } from "next";
import { IconExternalLink, IconDownload } from "@tabler/icons-react";
import { formatDate } from "@/lib/format";
import { getPressReleases, getPressKitAssets } from "@/lib/queries/press";
import { getSiteSettings } from "@/lib/queries/home";

const FALLBACK_PRESS_EMAIL = "press@slafurrystudios.com";

const ASSET_TYPE_LABEL: Record<string, string> = {
  LOGO: "Logo",
  BANNER: "Banner",
  CHARACTER: "Character",
};

export const metadata: Metadata = {
  title: "Press - Slafurry Studios",
  description: "Press releases and press kit downloads for Slafurry Studios.",
};

// ISR: press release/asset baru muncul tanpa rebuild (maks. 60 detik).
export const revalidate = 60;

export default async function PressPage() {
  
  const [releases, assets, settings] = await Promise.all([
    getPressReleases(),
    getPressKitAssets(),
    getSiteSettings(),
  ]);
  const pressEmail = settings?.contactEmail || FALLBACK_PRESS_EMAIL;

  const releasesByOutlet = groupBy(releases, (r) => r.outlet);
  const assetsByLabel = groupBy(assets, (a) => a.label);

  return (
    <div className="px-6 py-16 md:px-10">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2">
        <div>
          <h1 className="font-display text-4xl tracking-wide">Press Releases</h1>
          <div className="mt-6 space-y-8">
            {Object.entries(releasesByOutlet).map(([outlet, releases]) => (
              <div key={outlet}>
                <h2 className="font-display text-lg font-bold">{outlet}</h2>
                <ul className="mt-2 space-y-2">
                  {releases.map((release) => (
                    <li key={release.id}>
                      <a
                        href={release.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group flex items-start gap-1.5 font-display text-lg text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                      >
                        <IconExternalLink
                          size={14}
                          className="mt-0.5 shrink-0 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200"
                        />
                        <span>
                          {release.title}
                          <span className="ml-1.5 text-xs text-neutral-400">
                            — {formatDate(release.publishedAt)}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h1 className="font-display text-4xl tracking-wide">&ldquo;Press Kit&rdquo;</h1>
          <div className="mt-6 space-y-8">
            {Object.entries(assetsByLabel).map(([label, assets]) => (
              <div key={label}>
                <h2 className="font-display text-lg font-bold">{label}</h2>
                <ul className="mt-2 space-y-1.5">
                  {assets.map((asset) => (
                    <li key={label + asset.type}>
                      <a
                        href={getAssetDownloadUrl(asset.fileUrl)}
                        download
                        className="inline-flex items-center gap-1.5 font-display text-lg text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                      >
                        <IconDownload size={14} className="text-neutral-400" />
                        <span className="font-medium">{ASSET_TYPE_LABEL[asset.type]}:</span>
                        <span className="text-neutral-500 dark:text-neutral-400">
                          &ldquo;Download&rdquo;
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="mx-auto mt-16 max-w-7xl border-t border-neutral-200 pt-8 text-center font-display text-lg text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        &ldquo;For press inquiries, contact us at&rdquo;{" "}
        <a
          href={`mailto:${pressEmail}`}
          className="break-all font-semibold text-neutral-900 underline underline-offset-2 dark:text-white"
        >
          {pressEmail}
        </a>
      </p>
    </div>
  );
}

function getAssetDownloadUrl(fileUrl: string): string {
  if (!fileUrl.includes("/storage/v1/object/public/")) return fileUrl;

  const url = new URL(fileUrl);
  url.searchParams.set("download", "");
  return url.toString();
}

function groupBy<T, K extends string>(items: T[], keyFn: (item: T) => K): Record<K, T[]> {
  return items.reduce(
    (acc, item) => {
      const key = keyFn(item);
      (acc[key] ??= []).push(item);
      return acc;
    },
    {} as Record<K, T[]>
  );
}