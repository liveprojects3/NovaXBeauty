import { siteConfig } from "@/config/site";

/** Slim, inset message bar above the header. */
export function AnnouncementBar() {
  const { message, detail } = siteConfig.announcement;
  return (
    <div className="px-[var(--gutter)] py-2">
      <div className="flex h-9 items-center justify-center gap-6 rounded-card bg-mint px-5 text-xs font-bold uppercase tracking-[0.08em] text-ink sm:justify-between">
        <p className="hidden sm:block">{message}</p>
        <p className="sm:hidden">{detail}</p>
        <p className="hidden text-slate sm:block">{detail}</p>
      </div>
    </div>
  );
}
