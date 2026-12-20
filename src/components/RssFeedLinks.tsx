import { useUiText } from "@/lib/siteLang";
import { RSS_FEED_GROUPS } from "@/lib/rss";
import { SITE_URL } from "@/lib/sitemap";

/** Footer band listing every feed the site publishes, in the newspaper footer style. */
export function RssFeedLinks() {
  const t = useUiText();
  return (
    <section className="mt-8 border-t border-current/30 pt-6" data-testid="rss-feeds">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-current/30 pb-2">
        <h4 className="font-sans text-[11px] font-bold uppercase tracking-[0.25em]">{t("RSS feeds")}</h4>
        <p className="font-source-serif text-xs italic opacity-70">
          {t("Add any feed to your reader — Feedly, Outlook, Safari or a news app. No sign-up, no tracking.")}
        </p>
      </div>
      <div className="mt-4 grid gap-6 sm:grid-cols-3">
        {RSS_FEED_GROUPS.map((group, i) => (
          <div key={t(group.title)} className={i > 0 ? "sm:border-l sm:border-current/30 sm:pl-6" : ""}>
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] opacity-80">{t(group.title)}</p>
            <ul className="mt-2 font-serif text-[15px] leading-relaxed">
              {group.feeds.map((feed, j) => (
                <li key={feed.path} className="inline">
                  {j > 0 && <span aria-hidden className="mx-1.5 opacity-50">·</span>}
                  <a href={feed.path} type="application/rss+xml" title={SITE_URL + feed.path} className="hover:underline underline-offset-4">
                    {t(feed.label)}{feed.note && <span className="opacity-60"> ({t(feed.note)})</span>}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-1 font-source-serif text-xs italic opacity-60">{t(group.blurb)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
