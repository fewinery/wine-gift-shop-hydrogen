import { Image } from "@shopify/hydrogen";
import { useThemeSettings } from "@weaverse/hydrogen";
import clsx from "clsx";
import type { CSSProperties, ElementType } from "react";
import { useRouteLoaderData } from "react-router";
import { Link } from "~/components/link";
import { useShopMenu } from "~/hooks/use-shop-menu";
import type { RootLoader } from "~/root";
import { cn } from "~/utils/cn";

function LogoBadge({
  image,
  link,
  size,
}: {
  image: Parameters<typeof Image>[0]["data"];
  link?: string;
  size?: number;
}) {
  // Renders as a real link when a URL is set in Studio, otherwise as a plain
  // block so an unlinked badge is still shown.
  const Tag: ElementType = link ? "a" : "div";
  const linkProps = link
    ? { href: link, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <Tag
      {...linkProps}
      className="block w-auto shrink-0"
      style={{ height: size ? `${size}px` : "20px" }}
    >
      <Image
        data={image}
        sizes="auto"
        className="h-full w-auto object-contain"
        width={80}
      />
    </Tag>
  );
}

// Optional row of small clickable badge images, rendered by the header on its
// own line directly above the main header row. It is opt-in per site via the
// "logoWithBadges" layout, so every other storefront renders nothing here and
// its header is untouched.
export function LogoBadges({
  className,
  bleedClassName,
  isTransparent = true,
}: {
  className?: string;
  bleedClassName?: string;
  isTransparent?: boolean;
}) {
  const {
    headerLogoLayout,
    headerBadge1Image,
    headerBadge1ImageSolid,
    headerBadge1Link,
    headerBadge1Size,
    headerBadge2Image,
    headerBadge2ImageSolid,
    headerBadge2Link,
    headerBadge2Size,
    headerBadgeGap,
    headerBadgeBarHeight,
    headerBadgeLogoGap,
  } = useThemeSettings();

  // On inner pages the header is solid, so white badge marks would vanish.
  // Fall back to the main image when no solid-header version is uploaded.
  const badge1 = isTransparent
    ? headerBadge1Image
    : headerBadge1ImageSolid || headerBadge1Image;
  const badge2 = isTransparent
    ? headerBadge2Image
    : headerBadge2ImageSolid || headerBadge2Image;

  const showBadges =
    headerLogoLayout === "logoWithBadges" &&
    (headerBadge1Image || headerBadge2Image);

  if (!showBadges) {
    return null;
  }

  return (
    <div
      className="w-full"
      style={{
        marginBottom: headerBadgeLogoGap ? `${headerBadgeLogoGap}px` : "8px",
      }}
    >
      <div
        className={cn("flex items-center justify-start", className)}
        style={{
          height: headerBadgeBarHeight ? `${headerBadgeBarHeight}px` : "40px",
        }}
      >
        <div
          className="flex shrink-0 items-center"
          style={{ gap: headerBadgeGap ? `${headerBadgeGap}px` : "8px" }}
        >
          {badge1 && (
            <LogoBadge
              image={badge1}
              link={headerBadge1Link}
              size={headerBadge1Size}
            />
          )}
          {badge2 && (
            <LogoBadge
              image={badge2}
              link={headerBadge2Link}
              size={headerBadge2Size}
            />
          )}
        </div>
      </div>
      {/* bleedClassName cancels the header's own horizontal padding so the
          rule reaches both edges of the viewport. No "w-full" here: a fixed
          100% width ignores the negative right margin and stops short of the
          right edge, so the width is left to auto. */}
      <div className={cn("block h-px bg-current", bleedClassName)} />
    </div>
  );
}

export function Logo() {
  const { shopName } = useShopMenu();
  const {
    logoData: configuredLogo,
    transparentLogoData,
    logoWidth,
    customMobileLogoWidth,
    mobileLogoWidth,
    headerLogoLayout,
  } = useThemeSettings();
  const rootData = useRouteLoaderData<RootLoader>("root");
  // When the theme settings request fails, Weaverse answers with the schema's
  // own defaults - and the default logo is the stock Pilot mark. Showing
  // another company's logo on a wine brand's header is worse than showing no
  // logo, so fall through to the shop name instead.
  const settingsFailed = Boolean(rootData?.weaverseTheme?._loadFailed);
  const logoData = settingsFailed ? null : configuredLogo;
  // The badges layout mirrors the DTC header on mobile: the logo is pinned to
  // the left and "mr-auto" pushes the menu trigger and actions to the right
  // edge. Every other layout keeps the original centred mobile logo.
  const badgesLayout = headerLogoLayout === "logoWithBadges";
  // Below lg the header shows its mobile menu, and the logo can have a width
  // of its own there. Off, the logo keeps the one width on every screen.
  const mobileWidth =
    logoData && customMobileLogoWidth && mobileLogoWidth
      ? mobileLogoWidth
      : null;

  return (
    <Link
      to="/"
      prefetch="intent"
      className={cn(
        "z-30 flex h-full items-center",
        badgesLayout
          ? "-order-3 mr-auto w-fit justify-start lg:order-none lg:mr-0 lg:h-fit"
          : "w-full justify-center lg:h-fit lg:w-fit",
      )}
    >
      <div
        className={cn(
          "relative h-full",
          mobileWidth && "w-(--logo-width-mobile) lg:w-(--logo-width)",
        )}
        style={
          mobileWidth
            ? ({
                "--logo-width": `${logoWidth}px`,
                "--logo-width-mobile": `${mobileWidth}px`,
              } as CSSProperties)
            : { width: logoData ? logoWidth : "auto" }
        }
      >
        {logoData ? (
          <>
            <Image
              data={logoData}
              sizes="auto"
              className={clsx(
                "main-logo",
                "mx-auto h-full max-w-full object-contain",
                "transition-opacity duration-300 ease-in group-hover/header:opacity-100",
              )}
              width={500}
              style={{ width: "auto" }}
            />
            {transparentLogoData && (
              <Image
                data={transparentLogoData}
                sizes="auto"
                className={clsx(
                  "transparent-logo",
                  "absolute top-0 left-0 mx-auto h-full max-w-full object-contain",
                  "transition-opacity duration-300 ease-in group-hover/header:opacity-0",
                )}
                width={500}
                style={{ width: "auto" }}
              />
            )}
          </>
        ) : (
          <div className="line-clamp-1 font-medium text-lg sm:text-2xl">
            {shopName}
          </div>
        )}
      </div>
    </Link>
  );
}
