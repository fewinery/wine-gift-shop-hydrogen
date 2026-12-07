import { useThemeSettings } from "@weaverse/hydrogen";
import clsx from "clsx";
import { useEffect } from "react";
import { useLocation, useRouteLoaderData } from "react-router";
import Link from "~/components/link";
import { useWeaverseStudioCheck } from "~/hooks/use-weaverse-studio-check";
import type { RootLoader } from "~/root";
import { getScheduleStatus } from "~/utils/schedule";

const MAX_DURATION = 80;

type AnnouncementMessage = {
  html: string;
  live: boolean;
};

/**
 * Up to 3 announcement messages from theme settings, in order.
 * Message 1 is the original "topbarText" field, so existing stores keep
 * their content. Each message can have its own Start/End (PT) schedule.
 * Empty messages are skipped. `live` is false for a message outside its
 * dates (the live site hides it; Studio shows it dimmed).
 */
export function getAnnouncementMessages(
  themeSettings: Record<string, any>,
): AnnouncementMessage[] {
  const slots = [
    {
      html: themeSettings.topbarText,
      startsAt: themeSettings.topbarStartsAt,
      endsAt: themeSettings.topbarEndsAt,
    },
    {
      html: themeSettings.topbarText2,
      startsAt: themeSettings.topbarStartsAt2,
      endsAt: themeSettings.topbarEndsAt2,
    },
    {
      html: themeSettings.topbarText3,
      startsAt: themeSettings.topbarStartsAt3,
      endsAt: themeSettings.topbarEndsAt3,
    },
  ];
  return slots
    .filter(
      (slot) =>
        typeof slot.html === "string" &&
        slot.html.replace(/<[^>]*>/g, "").trim() !== "",
    )
    .map((slot) => ({
      html: slot.html as string,
      live: getScheduleStatus(slot.startsAt, slot.endsAt) === "active",
    }));
}

/** True when the live site shows at least one announcement message. */
export function hasLiveAnnouncement(themeSettings: Record<string, any>) {
  return getAnnouncementMessages(themeSettings).some((m) => m.live);
}

export function ScrollingAnnouncement() {
  const themeSettings = useThemeSettings();
  const {
    topbarHeight,
    topbarTextColor,
    topbarBgColor,
    topbarScrollingGap,
    topbarScrollingSpeed,
    b2bBarTextColor,
    b2bBarBgColor,
  } = themeSettings;
  const isDesignMode = useWeaverseStudioCheck();
  // Live site: only messages inside their dates. Studio: every message with
  // content, so editors can still see and edit scheduled ones (dimmed).
  const messages = getAnnouncementMessages(themeSettings).filter(
    (m) => isDesignMode || m.live,
  );
  // B2B storefronts only: a logged-in buyer sees "Ordering for <location>"
  // in this bar instead of the scrolling text. Everyone else is unchanged.
  const b2bLocation = useRouteLoaderData<RootLoader>("root")?.b2bLocation;
  const { pathname, search } = useLocation();
  const showBar = Boolean(b2bLocation) || messages.length > 0;

  function updateStyles() {
    if (showBar) {
      document.body.style.setProperty(
        "--topbar-height",
        `${Math.max(topbarHeight - window.scrollY, 0)}px`,
      );
    } else {
      document.body.style.setProperty("--topbar-height", "0px");
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: <explanation> --- IGNORE ---
  useEffect(() => {
    updateStyles();
    window.addEventListener("scroll", updateStyles);
    return () => window.removeEventListener("scroll", updateStyles);
  }, [showBar]);

  if (b2bLocation) {
    return (
      <div
        id="announcement-bar"
        className="relative flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap px-3 text-center"
        style={{
          height: `${topbarHeight}px`,
          backgroundColor: b2bBarBgColor || topbarBgColor,
          color: b2bBarTextColor || topbarTextColor,
        }}
      >
        {b2bLocation.companyName && (
          <>
            <span className="font-medium">{b2bLocation.companyName}</span>
            <span aria-hidden="true">·</span>
          </>
        )}
        <span>
          Ordering for <strong>{b2bLocation.locationName}</strong>
        </span>
        {b2bLocation.canSwitch && (
          <>
            <span aria-hidden="true">·</span>
            <Link
              to={`/account/locations?${new URLSearchParams({ return_to: pathname + search })}`}
              className="underline underline-offset-2"
            >
              Change
            </Link>
          </>
        )}
      </div>
    );
  }

  if (messages.length === 0) {
    return null;
  }

  // Each repeat holds all messages, so more messages = a longer strip.
  // Stretch the duration by the number of messages so the text moves at
  // the same pace whether there are 1, 2 or 3.
  const duration = (MAX_DURATION / topbarScrollingSpeed) * messages.length;

  return (
    <div
      id="announcement-bar"
      className="relative flex items-center overflow-hidden whitespace-nowrap text-center"
      style={
        {
          height: `${topbarHeight}px`,
          backgroundColor: topbarBgColor,
          color: topbarTextColor,
          "--marquee-duration": `${duration}s`,
          "--gap": `${topbarScrollingGap}px`,
        } as React.CSSProperties
      }
    >
      {new Array(10).fill("").map((_, idx) => {
        return (
          <div
            className="animate-marquee [animation-duration:var(--marquee-duration)] px-[calc(var(--gap)/2)]"
            key={idx}
          >
            <div className="flex items-center gap-(--gap) whitespace-nowrap">
              {messages.map((message, msgIdx) => (
                <div
                  key={msgIdx}
                  className={clsx(
                    "flex items-center gap-(--gap) whitespace-nowrap [&_p]:flex [&_p]:items-center [&_p]:gap-2",
                    !message.live && "opacity-50",
                  )}
                  dangerouslySetInnerHTML={{ __html: message.html }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
