import type { HydrogenThemeSchema } from "@weaverse/hydrogen";
import { COUNTRIES } from "~/utils/const";
import { promoLabelInputs } from "~/weaverse/promo-label-inputs";
import { version } from "../../package.json";

export const themeSchema: HydrogenThemeSchema = {
  info: {
    version,
    author: "Weaverse",
    name: "Pilot",
    authorProfilePhoto:
      "https://cdn.shopify.com/s/files/1/0838/0052/3057/files/Weaverse_logo_-_3000x_e2fa8c13-dac2-4dcb-a2c2-f7aaf7a58169.png?v=1698245759",
    documentationUrl: "https://docs.weaverse.io",
    supportUrl: "https://help.weaverse.io/",
  },
  i18n: {
    urlStructure: "url-path",
    defaultLocale: {
      pathPrefix: "",
      label: "United States (USD $)",
      language: "EN",
      country: "US",
      currency: "USD",
    },
    shopLocales: Object.entries(COUNTRIES).map(
      ([pathPrefix, { label, language, country }]) => {
        return {
          pathPrefix: pathPrefix === "default" ? "" : pathPrefix,
          label,
          language,
          country,
        };
      },
    ),
  },
  settings: [
    {
      group: "Branding",
      inputs: [
        {
          type: "image",
          name: "favicon",
          label: "Favicon",
          helpText:
            "Icon displayed in the browser tab. Recommended size: 32x32px.",
        },
        {
          type: "text",
          name: "siteTitle",
          label: "Site title",
          defaultValue: "My Store",
          helpText: "Appears in browser tab as: Page Name | Site title",
        },
        {
          type: "textarea",
          name: "siteDescription",
          label: "Default share description",
          defaultValue: "",
          helpText:
            "Shown by Google and in link previews for pages without their own description. Keep it under 155 characters.",
        },
        {
          type: "image",
          name: "shareImage",
          label: "Default share image",
          defaultValue: "",
          helpText:
            "Shown in link previews for pages without their own image. Recommended size: 1200x630px.",
        },
        {
          type: "text",
          name: "googleSiteVerification",
          label: "Google Search Console verification",
          defaultValue: "",
          helpText:
            "In Search Console choose URL prefix, then the HTML tag method, and paste the tag or just its content code here. Leave empty if not used.",
        },
      ],
    },
    {
      group: "Layout",
      inputs: [
        {
          type: "range",
          label: "Page width",
          name: "pageWidth",
          configs: {
            min: 1000,
            max: 1600,
            step: 10,
            unit: "px",
          },
          defaultValue: 1280,
        },
        {
          type: "range",
          label: "Nav height (mobile)",
          name: "navHeightMobile",
          configs: {
            min: 2,
            max: 8,
            step: 1,
            unit: "rem",
          },
          defaultValue: 3,
        },
        {
          type: "range",
          label: "Nav height (tablet)",
          name: "navHeightTablet",
          configs: {
            min: 2,
            max: 8,
            step: 1,
            unit: "rem",
          },
          defaultValue: 4,
        },
        {
          type: "range",
          label: "Nav height (desktop)",
          name: "navHeightDesktop",
          configs: {
            min: 2,
            max: 8,
            step: 1,
            unit: "rem",
          },
          defaultValue: 6,
        },
      ],
    },
    {
      group: "Scrolling announcements",
      inputs: [
        {
          type: "heading",
          label: "Message 1",
        },
        {
          type: "richtext",
          name: "topbarText",
          label: "Content",
          defaultValue: "",
        },
        {
          type: "text",
          name: "topbarStartsAt",
          label: "Message 1 start (PT)",
          defaultValue: "",
          placeholder: "2026-11-01 09:00",
          helpText:
            "Pacific time (PT), format YYYY-MM-DD HH:mm, e.g. <strong>2026-11-01 09:00</strong>. Leave empty to show right away.",
        },
        {
          type: "text",
          name: "topbarEndsAt",
          label: "Message 1 end (PT)",
          defaultValue: "",
          placeholder: "2026-11-02 00:00",
          helpText:
            "Pacific time (PT). The message disappears at this exact time. Leave empty for no end. In the editor, messages outside their dates show faded.",
        },
        {
          type: "heading",
          label: "Message 2",
        },
        {
          type: "richtext",
          name: "topbarText2",
          label: "Content",
          defaultValue: "",
        },
        {
          type: "text",
          name: "topbarStartsAt2",
          label: "Message 2 start (PT)",
          defaultValue: "",
          placeholder: "2026-11-01 09:00",
          helpText:
            "Pacific time (PT), format YYYY-MM-DD HH:mm, e.g. <strong>2026-11-01 09:00</strong>. Leave empty to show right away.",
        },
        {
          type: "text",
          name: "topbarEndsAt2",
          label: "Message 2 end (PT)",
          defaultValue: "",
          placeholder: "2026-11-02 00:00",
          helpText:
            "Pacific time (PT). The message disappears at this exact time. Leave empty for no end. In the editor, messages outside their dates show faded.",
        },
        {
          type: "heading",
          label: "Message 3",
        },
        {
          type: "richtext",
          name: "topbarText3",
          label: "Content",
          defaultValue: "",
        },
        {
          type: "text",
          name: "topbarStartsAt3",
          label: "Message 3 start (PT)",
          defaultValue: "",
          placeholder: "2026-11-01 09:00",
          helpText:
            "Pacific time (PT), format YYYY-MM-DD HH:mm, e.g. <strong>2026-11-01 09:00</strong>. Leave empty to show right away.",
        },
        {
          type: "text",
          name: "topbarEndsAt3",
          label: "Message 3 end (PT)",
          defaultValue: "",
          placeholder: "2026-11-02 00:00",
          helpText:
            "Pacific time (PT). The message disappears at this exact time. Leave empty for no end. In the editor, messages outside their dates show faded.",
        },
        {
          type: "heading",
          label: "Bar settings",
        },
        {
          type: "range",
          label: "Content gap",
          name: "topbarScrollingGap",
          configs: {
            min: 0,
            max: 100,
            step: 1,
            unit: "px",
          },
          defaultValue: 44,
        },
        {
          type: "range",
          label: "Height",
          name: "topbarHeight",
          configs: {
            min: 10,
            max: 100,
            step: 1,
            unit: "px",
          },
          defaultValue: 36,
        },
        {
          type: "range",
          label: "Scrolling speed",
          name: "topbarScrollingSpeed",
          configs: {
            min: 1,
            max: 20,
            step: 1,
            unit: "x",
          },
          defaultValue: 1,
        },
      ],
    },
    {
      group: "Header",
      inputs: [
        {
          type: "select",
          name: "headerWidth",
          label: "Header width",
          configs: {
            options: [
              { value: "full", label: "Full page" },
              { value: "stretch", label: "Stretch" },
              { value: "fixed", label: "Fixed" },
            ],
          },
          defaultValue: "fixed",
        },
        {
          type: "switch",
          label: "Enable transparent header",
          name: "enableTransparentHeader",
          defaultValue: false,
          helpText: "Header is transparent in home page only.",
        },
        {
          type: "image",
          name: "logoData",
          label: "Logo",
          defaultValue: {
            id: "gid://shopify/MediaImage/34144817938616",
            altText: "Logo",
            url: "https://cdn.shopify.com/s/files/1/0623/5095/0584/files/Pilot_logo_b04f1938-06e5-414d-8a47-d5fcca424000.png?v=1697101908",
            width: 320,
            height: 116,
          },
        },
        {
          type: "image",
          name: "transparentLogoData",
          label: "Logo on transparent header",
          defaultValue: {
            id: "gid://shopify/MediaImage/34144817938616",
            altText: "Logo",
            url: "https://cdn.shopify.com/s/files/1/0838/0052/3057/files/transparent_Pilot_logo.png?v=1718763594",
            width: 320,
            height: 116,
          },
          condition: (theme) => theme.enableTransparentHeader === true,
        },
        {
          type: "range",
          name: "logoWidth",
          label: "Logo width",
          configs: {
            min: 50,
            max: 500,
            step: 1,
            unit: "px",
          },
          defaultValue: 150,
        },
        {
          type: "switch",
          name: "customMobileLogoWidth",
          label: "Different logo width on mobile",
          defaultValue: false,
          helpText:
            "Off: phones and tablets use the logo width above. On: set their own width below.",
        },
        {
          type: "range",
          name: "mobileLogoWidth",
          label: "Mobile logo width",
          configs: {
            min: 50,
            max: 500,
            step: 1,
            unit: "px",
          },
          defaultValue: 120,
          helpText:
            "Used below 1024px wide, where the header switches to its mobile menu.",
          condition: (theme) => theme.customMobileLogoWidth === true,
        },
        {
          type: "select",
          name: "headerLogoLayout",
          label: "Logo layout",
          configs: {
            options: [
              { value: "standard", label: "Standard (logo only)" },
              { value: "logoWithBadges", label: "Logo with badges above" },
            ],
          },
          defaultValue: "standard",
          helpText:
            '"Logo with badges" adds a row of up to two small clickable images inside the header, on their own line above the logo. The logo, menu, icons and cart all stay aligned together on the row below it.',
        },
        {
          type: "range",
          name: "headerBadgeBarHeight",
          label: "Badge bar height",
          configs: {
            min: 20,
            max: 100,
            step: 1,
            unit: "px",
          },
          defaultValue: 40,
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "image",
          name: "headerBadge1Image",
          label: "Badge 1 image",
          defaultValue: "",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "text",
          name: "headerBadge1Link",
          label: "Badge 1 link",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "range",
          name: "headerBadge1Size",
          label: "Badge 1 size",
          configs: {
            min: 10,
            max: 60,
            step: 1,
            unit: "px",
          },
          defaultValue: 20,
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "image",
          name: "headerBadge2Image",
          label: "Badge 2 image",
          defaultValue: "",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "text",
          name: "headerBadge2Link",
          label: "Badge 2 link",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "range",
          name: "headerBadge2Size",
          label: "Badge 2 size",
          configs: {
            min: 10,
            max: 60,
            step: 1,
            unit: "px",
          },
          defaultValue: 20,
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "range",
          name: "headerBadgeGap",
          label: "Space between badges",
          configs: {
            min: 0,
            max: 40,
            step: 1,
            unit: "px",
          },
          defaultValue: 8,
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "image",
          name: "headerBadge1ImageSolid",
          label: "Badge 1 image (solid header)",
          defaultValue: "",
          helpText:
            "Used on inner pages where the header is solid. Leave empty to reuse the image above.",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "image",
          name: "headerBadge2ImageSolid",
          label: "Badge 2 image (solid header)",
          defaultValue: "",
          helpText:
            "Used on inner pages where the header is solid. Leave empty to reuse the image above.",
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "range",
          name: "headerBadgeLogoGap",
          label: "Space between badges and logo row",
          configs: {
            min: 0,
            max: 40,
            step: 1,
            unit: "px",
        },
          defaultValue: 8,
          condition: (theme: any) =>
            theme.headerLogoLayout === "logoWithBadges",
        },
        {
          type: "select",
          name: "navAlignment",
          label: "Menu alignment",
          configs: {
            options: [
              { value: "left", label: "Left" },
              { value: "center", label: "Center" },
              { value: "right", label: "Right" },
            ],
          },
          defaultValue: "center",
        },
        {
          type: "select",
          name: "headerActionsStyle",
          label: "Account, search and cart style",
          configs: {
            options: [
              { value: "icons", label: "Icons" },
              { value: "text", label: "Text" },
            ],
          },
          defaultValue: "icons",
        },
        {
          type: "heading",
          label: "Typography",
        },
        {
          type: "select",
          label: "Letter spacing",
          name: "navBaseSpacing",
          configs: {
            options: [
              { label: "Tighter (-0.05em)", value: "-0.05em" },
              { label: "Tight (-0.025em)", value: "-0.025em" },
              { label: "Normal (inherit)", value: "0em" },
              { label: "Wide (0.025em)", value: "0.025em" },
              { label: "Wider (0.05em)", value: "0.05em" },
              { label: "Widest (0.1em)", value: "0.1em" },
              { label: "Extra wide (0.15em)", value: "0.15em" },
              { label: "Ultra wide (0.2em)", value: "0.2em" },
            ],
          },
          defaultValue: "0em",
        },
        {
          type: "select",
          label: "Word spacing",
          name: "navWordSpacing",
          configs: {
            options: [
              { label: "Normal", value: "normal" },
              { label: "Wide (0.1em)", value: "0.1em" },
              { label: "Wider (0.2em)", value: "0.2em" },
              { label: "Widest (0.3em)", value: "0.3em" },
              { label: "Extra wide (0.5em)", value: "0.5em" },
            ],
          },
          defaultValue: "normal",
          helpText:
            "Air between the words inside a single menu item, for example HOLIDAY GIFTS. The gap between separate menu items is part of the header layout, not this setting.",
        },
        {
          type: "select",
          label: "Size source",
          name: "navSizeSource",
          configs: {
            options: [
              { label: "Custom size", value: "custom" },
              { label: "Match heading 1", value: "h1" },
              { label: "Match heading 2", value: "h2" },
              { label: "Match heading 3", value: "h3" },
              { label: "Match heading 4", value: "h4" },
              { label: "Match heading 5", value: "h5" },
              { label: "Match heading 6", value: "h6" },
              { label: "Match body text", value: "body" },
            ],
          },
          defaultValue: "custom",
          helpText:
            "Match a heading level or body text to keep the menu on the same scale as the rest of the site, or pick Custom to set the sizes by hand below.",
        },
        {
          type: "range",
          label: "Desktop font size",
          name: "navBaseSize",
          configs: {
            min: 10,
            max: 32,
            step: 1,
            unit: "px",
          },
          defaultValue: 16,
          condition: (theme) =>
            !theme.navSizeSource || theme.navSizeSource === "custom",
        },
        {
          type: "range",
          label: "Mobile font size",
          name: "navMobileBaseSize",
          configs: {
            min: 10,
            max: 32,
            step: 1,
            unit: "px",
          },
          defaultValue: 16,
          condition: (theme) =>
            !theme.navSizeSource || theme.navSizeSource === "custom",
        },
        {
          type: "select",
          label: "Font weight",
          name: "navBaseWeight",
          configs: {
            options: [
              { label: "100", value: "100" },
              { label: "200", value: "200" },
              { label: "300", value: "300" },
              { label: "400", value: "400" },
              { label: "500", value: "500" },
              { label: "600", value: "600" },
              { label: "700", value: "700" },
              { label: "800", value: "800" },
              { label: "900", value: "900" },
            ],
          },
          defaultValue: "400",
        },
      ],
    },
    {
      group: "Colors",
      inputs: [
        {
          type: "heading",
          label: "General",
        },
        {
          type: "color",
          label: "Background",
          name: "colorBackground",
          defaultValue: "#fff9f1",
        },
        {
          type: "color",
          label: "Text",
          name: "colorText",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Text (subtle)",
          name: "colorTextSubtle",
          defaultValue: "#88847F",
        },
        {
          type: "color",
          label: "Text (inverse)",
          name: "colorTextInverse",
          defaultValue: "#fff",
        },
        {
          type: "color",
          label: "Borders",
          name: "colorLine",
          defaultValue: "#3B352C",
        },
        {
          type: "color",
          label: "Borders (subtle)",
          name: "colorLineSubtle",
          defaultValue: "#A19B91",
        },
        {
          type: "heading",
          label: "Announcement bar",
        },
        {
          type: "color",
          label: "Announcement text",
          name: "topbarTextColor",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Announcement background",
          name: "topbarBgColor",
          defaultValue: "#000000",
        },
        {
          type: "heading",
          label: "B2B location bar",
        },
        {
          type: "color",
          label: "B2B bar text",
          name: "b2bBarTextColor",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "B2B bar background",
          name: "b2bBarBgColor",
          defaultValue: "#1f2a44",
        },
        {
          type: "heading",
          label: "Header",
        },
        {
          type: "color",
          label: "Header background",
          name: "headerBgColor",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Header text",
          name: "headerText",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Transparent header text",
          name: "transparentHeaderText",
          defaultValue: "#ffffff",
        },
        {
          type: "heading",
          label: "Footer",
        },
        {
          type: "color",
          label: "Footer background",
          name: "footerBgColor",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Footer text",
          name: "footerText",
          defaultValue: "#ffffff",
        },
        {
          type: "heading",
          label: "Button (primary)",
        },
        {
          type: "color",
          label: "Background color",
          name: "buttonPrimaryBg",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Text color",
          name: "buttonPrimaryColor",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Border color",
          name: "buttonPrimaryBorder",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Background color (hover)",
          name: "buttonPrimaryBgHover",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Text color (hover)",
          name: "buttonPrimaryColorHover",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Border color (hover)",
          name: "buttonPrimaryBorderHover",
          defaultValue: "#000000",
        },
        {
          type: "heading",
          label: "Button (secondary)",
        },
        {
          type: "color",
          label: "Background color",
          name: "buttonSecondaryBg",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Text color",
          name: "buttonSecondaryColor",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Border color",
          name: "buttonSecondaryBorder",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Background color (hover)",
          name: "buttonSecondaryBgHover",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Text color (hover)",
          name: "buttonSecondaryColorHover",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          label: "Border color (hover)",
          name: "buttonSecondaryBorderHover",
          defaultValue: "#000000",
        },
        {
          type: "heading",
          label: "Button (outline)",
        },
        {
          type: "color",
          label: "Text and border",
          name: "buttonOutlineTextAndBorder",
          defaultValue: "#000000",
        },
        {
          type: "heading",
          label: "Badges / labels / tags",
        },
        {
          type: "color",
          label: "Discounts",
          name: "saleBadgeColor",
          defaultValue: "#c6512c",
        },
        {
          type: "color",
          label: "New",
          name: "newBadgeColor",
          defaultValue: "#67785d",
        },
        {
          type: "color",
          label: "Best seller / Hot",
          name: "bestSellerBadgeColor",
          defaultValue: "#000000",
        },
        {
          type: "color",
          label: "Bundle",
          name: "bundleBadgeColor",
          defaultValue: "#10804c",
        },
        {
          type: "color",
          label: "Sold out / unavailable",
          name: "soldOutBadgeColor",
          defaultValue: "#d4d4d4",
        },
        {
          type: "heading",
          label: "Others",
        },
        {
          type: "color",
          label: "Compare price text",
          name: "comparePriceTextColor",
          defaultValue: "#84807B",
        },
        {
          type: "color",
          label: "Product reviews",
          name: "productReviewsColor",
          defaultValue: "#108474",
        },
      ],
    },
    {
      group: "Blog",
      inputs: [
        {
          type: "text",
          name: "storefrontDomain",
          label: "Storefront domain",
          placeholder: "pergenapa.com",
          helpText:
            "This brand's public domain. Blog articles use it to decide which product to promote here. Leave empty to use the address the page was requested from, which does not match on Oxygen preview URLs.",
        },
      ],
    },
    {
      group: "Club member price",
      inputs: [
        {
          type: "switch",
          name: "clubPriceEnabled",
          label: "Show club member price",
          defaultValue: false,
          helpText:
            "Off by default. Turn this on only for brands that actually run a wine club — it adds a second price under every product price, on cards and on the product page. The club price is 20% off the retail price; that figure is fixed in code and can't be changed here.",
        },
        {
          type: "text",
          name: "clubPricingLabel",
          label: "Label",
          defaultValue: "Club & Loyalty from",
          placeholder: "Club & Loyalty from",
          helpText:
            "Shown under the price on product cards and on the product page.",
          condition: (theme) => theme.clubPriceEnabled === true,
        },
        {
          type: "switch",
          name: "clubInfoEnabled",
          label: "Show info icon",
          defaultValue: false,
          helpText:
            'Adds an "i" after the club price. Hover on desktop, or tap on mobile, shows a short message with a link to the club page.',
          condition: (theme) => theme.clubPriceEnabled === true,
        },
        {
          type: "textarea",
          name: "clubInfoText",
          label: "Info message",
          defaultValue:
            "If you join our club or loyalty program, you can get up to {discount}% off all your purchases, free shipping, and special offers.",
          helpText: "{discount} is replaced with the club discount (20).",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "text",
          name: "clubInfoLinkText",
          label: "Info link text",
          defaultValue: "Click here to check out club options.",
          placeholder: "Click here to check out club options.",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "text",
          name: "clubInfoLink",
          label: "Info link",
          defaultValue: "/club",
          placeholder: "/club",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "color",
          name: "clubInfoBgColor",
          label: "Pop-up background",
          defaultValue: "",
          helpText: "Leave empty to use the theme's text color.",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "color",
          name: "clubInfoTextColor",
          label: "Message text color",
          defaultValue: "",
          helpText: "Leave empty to use the theme's background color.",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "range",
          name: "clubInfoTextSize",
          label: "Message text size",
          defaultValue: 14,
          configs: {
            min: 10,
            max: 24,
            step: 1,
            unit: "px",
          },
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "color",
          name: "clubInfoButtonBgColor",
          label: "Link button background",
          defaultValue: "",
          helpText:
            "Leave empty to show the link as underlined text instead of a button.",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "color",
          name: "clubInfoButtonTextColor",
          label: "Link text color",
          defaultValue: "",
          helpText: "Leave empty to match the message text.",
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
        {
          type: "range",
          name: "clubInfoButtonTextSize",
          label: "Link text size",
          defaultValue: 14,
          configs: {
            min: 10,
            max: 24,
            step: 1,
            unit: "px",
          },
          condition: (theme) =>
            theme.clubPriceEnabled === true && theme.clubInfoEnabled === true,
        },
      ],
    },
    {
      group: "Typography",
      inputs: [
        {
          type: "heading",
          label: "Font assignment",
        },
        {
          type: "select",
          label: "Navigation font",
          name: "navFontFamily",
          configs: {
            options: [
              { label: "Heading font", value: "heading" },
              { label: "Body font", value: "body" },
            ],
          },
          defaultValue: "heading",
          helpText:
            "Header menu, dropdowns and mobile menu. Account, search and cart always use the body font.",
        },
        {
          type: "select",
          label: "Footer font",
          name: "footerFontFamily",
          configs: {
            options: [
              { label: "Heading font", value: "heading" },
              { label: "Body font", value: "body" },
            ],
          },
          defaultValue: "heading",
          helpText: "Applies to every text element in the footer.",
        },
        {
          type: "select",
          label: "Product title font",
          name: "productTitleFontFamily",
          configs: {
            options: [
              { label: "Body font", value: "body" },
              { label: "Heading font", value: "heading" },
            ],
          },
          defaultValue: "body",
          helpText:
            "Product titles in collection grids and on the product page. Prices are not affected.",
        },
        {
          type: "heading",
          label: "Headings",
        },
        {
          type: "select",
          label: "Letter spacing",
          name: "headingBaseSpacing",
          configs: {
            options: [
              { label: "-75", value: "-0.075em" },
              { label: "-50", value: "-0.05em" },
              { label: "-25", value: "-0.025em" },
              { label: "0", value: "0em" },
              { label: "25", value: "0.025em" },
              { label: "50", value: "0.05em" },
              { label: "75", value: "0.075em" },
              { label: "100", value: "0.1em" },
              { label: "150", value: "0.15em" },
              { label: "200", value: "0.2em" },
              { label: "250", value: "0.25em" },
            ],
          },
          defaultValue: "0.025em",
        },
        {
          type: "range",
          label: "Line height",
          name: "headingBaseLineHeight",
          configs: {
            min: 0.8,
            max: 2,
            step: 0.1,
          },
          defaultValue: 1.2,
        },
        {
          type: "range",
          label: "H1 size",
          name: "h1BaseSize",
          configs: {
            min: 48,
            max: 92,
            step: 1,
            unit: "px",
          },
          defaultValue: 60,
        },
        {
          type: "range",
          label: "H2 size",
          name: "h2BaseSize",
          configs: {
            min: 32,
            max: 72,
            step: 1,
            unit: "px",
          },
          defaultValue: 48,
        },
        {
          type: "range",
          label: "H3 size",
          name: "h3BaseSize",
          configs: {
            min: 24,
            max: 56,
            step: 1,
            unit: "px",
          },
          defaultValue: 36,
        },
        {
          type: "range",
          label: "H4 size",
          name: "h4BaseSize",
          configs: {
            min: 20,
            max: 48,
            step: 1,
            unit: "px",
          },
          defaultValue: 28,
        },
        {
          type: "range",
          label: "H5 size",
          name: "h5BaseSize",
          configs: {
            min: 18,
            max: 40,
            step: 1,
            unit: "px",
          },
          defaultValue: 24,
        },
        {
          type: "range",
          label: "H6 size",
          name: "h6BaseSize",
          configs: {
            min: 16,
            max: 32,
            step: 1,
            unit: "px",
          },
          defaultValue: 20,
        },
        {
          type: "heading",
          label: "Mobile font sizes",
        },
        {
          type: "range",
          label: "H1 mobile size",
          name: "h1MobileSize",
          configs: {
            min: 24,
            max: 60,
            step: 1,
            unit: "px",
          },
          defaultValue: 40,
        },
        {
          type: "range",
          label: "H2 mobile size",
          name: "h2MobileSize",
          configs: {
            min: 20,
            max: 48,
            step: 1,
            unit: "px",
          },
          defaultValue: 32,
        },
        {
          type: "range",
          label: "H3 mobile size",
          name: "h3MobileSize",
          configs: {
            min: 18,
            max: 40,
            step: 1,
            unit: "px",
          },
          defaultValue: 24,
        },
        {
          type: "range",
          label: "H4 mobile size",
          name: "h4MobileSize",
          configs: {
            min: 16,
            max: 32,
            step: 1,
            unit: "px",
          },
          defaultValue: 20,
        },
        {
          type: "range",
          label: "H5 mobile size",
          name: "h5MobileSize",
          configs: {
            min: 14,
            max: 28,
            step: 1,
            unit: "px",
          },
          defaultValue: 18,
        },
        {
          type: "range",
          label: "H6 mobile size",
          name: "h6MobileSize",
          configs: {
            min: 14,
            max: 24,
            step: 1,
            unit: "px",
          },
          defaultValue: 16,
        },
        {
          type: "heading",
          label: "Body text",
        },
        {
          type: "select",
          label: "Letter spacing",
          name: "bodyBaseSpacing",
          configs: {
            options: [
              { label: "-75", value: "-0.075em" },
              { label: "-50", value: "-0.05em" },
              { label: "-25", value: "-0.025em" },
              { label: "0", value: "0em" },
              { label: "25", value: "0.025em" },
              { label: "50", value: "0.05em" },
              { label: "75", value: "0.075em" },
              { label: "100", value: "0.1em" },
              { label: "150", value: "0.15em" },
              { label: "200", value: "0.2em" },
              { label: "250", value: "0.25em" },
            ],
          },
          defaultValue: "0.025em",
        },
        {
          type: "range",
          label: "Font size",
          name: "bodyBaseSize",
          configs: {
            min: 12,
            max: 48,
            step: 1,
            unit: "px",
          },
          defaultValue: 16,
        },
        {
          type: "range",
          label: "Line height",
          name: "bodyBaseLineHeight",
          configs: {
            min: 0.8,
            max: 2,
            step: 0.1,
          },
          defaultValue: 1.5,
        },
      ],
    },
    {
      group: "Product badges",
      inputs: [
        {
          type: "range",
          label: "Border radius",
          name: "badgeBorderRadius",
          configs: {
            min: 0,
            max: 10,
            step: 2,
            unit: "px",
          },
          defaultValue: 0,
        },
        {
          type: "select",
          label: "Text transform",
          name: "badgeTextTransform",
          configs: {
            options: [
              { value: "none", label: "None" },
              { value: "uppercase", label: "Uppercase" },
              { value: "lowercase", label: "Lowercase" },
              { value: "capitalize", label: "Capitalize" },
            ],
          },
          defaultValue: "Uppercase",
        },
        {
          type: "text",
          label: "Best Seller / Hot text",
          name: "bestSellerBadgeText",
          defaultValue: "Best Seller",
          placeholder: "Best Seller",
        },
        {
          type: "text",
          label: "New text",
          name: "newBadgeText",
          defaultValue: "New",
          placeholder: "New",
        },
        {
          type: "range",
          label: "Days old",
          name: "newBadgeDaysOld",
          configs: {
            min: 0,
            max: 365,
            step: 1,
          },
          defaultValue: 30,
          helpText:
            "The <strong>New</strong> badge will be shown if the product is published within the last days.",
        },
        {
          type: "text",
          label: "Bundle text",
          name: "bundleBadgeText",
          defaultValue: "Bundle",
          placeholder: "Bundle",
        },
        {
          type: "text",
          label: "Sold out text",
          name: "soldOutBadgeText",
          defaultValue: "Sold out",
          placeholder: "Sold out",
        },
        {
          type: "textarea",
          label: "Sale badge text",
          name: "saleBadgeText",
          defaultValue: "-[percentage]% Off",
          placeholder: "-[percentage]% Off, Saved [amount], or Sale",
          helpText: [
            "<p class='mb-1'>- Use <strong>[percentage]</strong> to display the discount percentage.</p>",
            "<p class='mb-1'>- Use <strong>[amount]</strong> to display the discount amount.</p>",
            "<p>E.g. <strong>-[percentage]% Off</strong>, <strong>Saved [amount]</strong>, or <strong>Sale</strong>.</p>",
          ].join(""),
        },
      ],
    },
    {
      group: "Promo labels",
      inputs: promoLabelInputs,
    },
    {
      group: "Product cards",
      inputs: [
        {
          type: "color",
          name: "pcardBackgroundColor",
          label: "Background color",
          defaultValue: "",
        },
        {
          type: "range",
          name: "pcardBorderRadius",
          label: "Border radius",
          configs: {
            min: 0,
            max: 40,
            step: 2,
            unit: "px",
          },
          defaultValue: 0,
        },
        {
          type: "heading",
          label: "Image",
        },
        {
          type: "switch",
          name: "pcardShowImageOnHover",
          label: "Show second image on hover",
          defaultValue: true,
        },
        {
          type: "select",
          name: "pcardImageRatio",
          label: "Image aspect ratio",
          defaultValue: "adapt",
          configs: {
            options: [
              { value: "adapt", label: "Adapt to image" },
              { value: "1/1", label: "Square (1/1)" },
              { value: "3/4", label: "Portrait (3/4)" },
              { value: "4/3", label: "Landscape (4/3)" },
              { value: "16/9", label: "Widescreen (16/9)" },
            ],
          },
          helpText:
            'Learn more about image <a href="https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio" target="_blank" rel="noopener noreferrer">aspect ratio</a> property.',
        },
        {
          type: "heading",
          label: "Content",
        },
        {
          type: "switch",
          label: "Show vendor",
          name: "pcardShowVendor",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show reviews (stars rating)",
          name: "pcardShowReviews",
          defaultValue: true,
        },
        {
          type: "range",
          label: "Title size",
          name: "pcardTitleSize",
          configs: {
            min: 0,
            max: 40,
            step: 1,
            unit: "px",
          },
          defaultValue: 0,
          helpText:
            "Product title size on product cards. Leave at 0 to use the body text size.",
        },
        {
          type: "switch",
          label: "Show lowest price",
          name: "pcardShowLowestPrice",
          defaultValue: false,
        },
        {
          type: "switch",
          label: "Show sale price",
          name: "pcardShowSalePrice",
          defaultValue: true,
          condition: (theme) => theme.pcardShowLowestPrice !== true,
        },
        {
          type: "text",
          label: "Sale price label",
          name: "salePriceLabel",
          defaultValue: "",
          placeholder: "Holiday Price:",
          helpText:
            "Shown before the sale price on product cards, product pages and product sections, only when a product has a compare-at price. Leave empty to show no label.",
        },
        {
          type: "switch",
          label: "Show option values",
          name: "pcardShowOptionValues",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Option to show",
          name: "pcardOptionToShow",
          defaultValue: "Color",
          placeholder: "Color",
          condition: (theme) => theme.pcardShowOptionValues === true,
        },
        {
          type: "range",
          label: "Max option values to show",
          name: "pcardMaxOptionValues",
          configs: {
            min: 2,
            max: 10,
          },
          defaultValue: 5,
          condition: (theme) => theme.pcardShowOptionValues === true,
        },
        {
          type: "heading",
          label: "Quick shop",
        },
        {
          type: "switch",
          label: "Enable quick shop",
          name: "pcardEnableQuickShop",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show when hovering product card",
          name: "pcardShowQuickShopOnHover",
          defaultValue: false,
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "select",
          label: "Quick shop button placement",
          name: "pcardQuickShopButtonPlacement",
          configs: {
            options: [
              { value: "image", label: "On product image" },
              { value: "bottom", label: "At card bottom" },
            ],
          },
          defaultValue: "bottom",
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "select",
          label: "Quick shop button type",
          name: "pcardQuickShopButtonType",
          configs: {
            options: [
              { value: "icon", label: "Icon button" },
              { value: "text", label: "Text button" },
            ],
          },
          defaultValue: "text",
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "text",
          label: "Quick shop button text",
          name: "pcardQuickShopButtonText",
          defaultValue: "Quick shop",
          placeholder: "Quick shop",
          condition: (theme) => {
            return (
              theme.pcardEnableQuickShop === true &&
              theme.pcardQuickShopButtonType === "text"
            );
          },
        },
        {
          type: "select",
          label: "Quick shop panel type",
          name: "pcardQuickShopPanelType",
          configs: {
            options: [
              { value: "modal", label: "Modal" },
              { value: "drawer", label: "Drawer" },
            ],
          },
          defaultValue: "modal",
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "color",
          label: "Button background color",
          name: "pcardQuickShopButtonBg",
          defaultValue: "#000000",
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "color",
          label: "Button text color",
          name: "pcardQuickShopButtonTextColor",
          defaultValue: "#ffffff",
          condition: (theme) => theme.pcardEnableQuickShop === true,
        },
        {
          type: "heading",
          label: "Badges",
        },
        {
          type: "switch",
          label: "Show sale badge",
          name: "pcardShowSaleBadge",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show bundle badge",
          name: "pcardShowBundleBadge",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show Hot / Best Seller badge",
          name: "pcardShowBestSellerBadge",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show New badge",
          name: "pcardShowNewBadge",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Show Out of stock badge",
          name: "pcardShowOutOfStockBadge",
          defaultValue: false,
        },
      ],
    },
    {
      group: "Animations and effects",
      inputs: [
        {
          type: "switch",
          label: "Enable view transition",
          name: "enableViewTransition",
          defaultValue: true,
          helpText:
            'Learn more about how <a href="https://developer.mozilla.org/en-US/docs/Web/API/View_Transitions_API" target="_blank" rel="noreferrer">View Transitions API</a> work.',
        },
        {
          type: "switch",
          label: "Reveal elements on scroll",
          name: "revealElementsOnScroll",
          defaultValue: true,
        },
      ],
    },
    {
      group: "Age verification popup",
      inputs: [
        {
          type: "text",
          name: "ageVerificationHeading",
          label: "Heading",
          defaultValue: "Are you 21 or older?",
          placeholder: "Are you 21 or older?",
        },
        {
          type: "text",
          name: "ageVerificationDescription",
          label: "Description",
          defaultValue:
            "You must be at least 21 years of age to view this site.",
          placeholder:
            "You must be at least 21 years of age to view this site.",
        },
        {
          type: "text",
          name: "ageVerificationYesButton",
          label: "Yes button text",
          defaultValue: "ENTER SITE",
          placeholder: "ENTER SITE",
        },
        {
          type: "text",
          name: "ageVerificationNoButton",
          label: "No button text",
          defaultValue: "EXIT",
          placeholder: "EXIT",
        },
        {
          type: "heading",
          label: "Typography",
        },
        {
          type: "range",
          name: "ageVerificationHeadingSize",
          label: "Heading font size",
          configs: {
            min: 16,
            max: 64,
            step: 1,
            unit: "px",
          },
          defaultValue: 32,
        },
        {
          type: "range",
          name: "ageVerificationHeadingMobileSize",
          label: "Heading mobile font size",
          configs: {
            min: 14,
            max: 48,
            step: 1,
            unit: "px",
          },
          defaultValue: 24,
        },
        {
          type: "range",
          name: "ageVerificationDescriptionSize",
          label: "Description font size",
          configs: {
            min: 12,
            max: 32,
            step: 1,
            unit: "px",
          },
          defaultValue: 16,
        },
        {
          type: "range",
          name: "ageVerificationDescriptionMobileSize",
          label: "Description mobile font size",
          configs: {
            min: 12,
            max: 24,
            step: 1,
            unit: "px",
          },
          defaultValue: 14,
        },
        {
          type: "heading",
          label: "Colors",
        },
        {
          type: "color",
          name: "ageVerificationBgColor",
          label: "Background color",
          defaultValue: "#000000",
        },
        {
          type: "color",
          name: "ageVerificationHeadingColor",
          label: "Heading color",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          name: "ageVerificationDescriptionColor",
          label: "Description color",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          name: "ageVerificationYesButtonBg",
          label: "Yes button background",
          defaultValue: "#e91220",
        },
        {
          type: "color",
          name: "ageVerificationYesButtonBgHover",
          label: "Yes button background (hover)",
          defaultValue: "#c0101b",
        },
        {
          type: "color",
          name: "ageVerificationYesButtonTextColor",
          label: "Yes button text color",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          name: "ageVerificationNoButtonBg",
          label: "No button background",
          defaultValue: "#ffffff",
        },
        {
          type: "color",
          name: "ageVerificationNoButtonBgHover",
          label: "No button background (hover)",
          defaultValue: "#e5e7eb",
        },
        {
          type: "color",
          name: "ageVerificationNoButtonTextColor",
          label: "No button text color",
          defaultValue: "#000000",
        },
      ],
    },
    {
      group: "Newsletter popup",
      inputs: [
        {
          type: "switch",
          label: "Enable newsletter popup",
          name: "newsletterPopupEnabled",
          defaultValue: true,
        },
        {
          type: "range",
          label: "Delay until popup appears",
          name: "newsletterPopupDelay",
          configs: {
            min: 0,
            max: 20,
            step: 1,
            unit: "s",
          },
          defaultValue: 5,
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "switch",
          label: "Show only on home page",
          name: "newsletterPopupHomeOnly",
          defaultValue: true,
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "switch",
          label: "Allow dismiss",
          name: "newsletterPopupAllowDismiss",
          defaultValue: false,
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "image",
          label: "Image",
          name: "newsletterPopupImage",
          defaultValue: "",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "select",
          label: "Image position",
          name: "newsletterPopupImagePosition",
          configs: {
            options: [
              { value: "top", label: "Top" },
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
            ],
          },
          defaultValue: "left",
          helpText: "Image position for desktop devices only",
          condition: (theme) =>
            theme.newsletterPopupEnabled === true && theme.newsletterPopupImage,
        },
        {
          type: "text",
          label: "Heading",
          name: "newsletterPopupHeading",
          defaultValue: "Stay in the loop!",
          placeholder: "Stay in the loop!",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "textarea",
          label: "Description",
          name: "newsletterPopupDescription",
          defaultValue:
            "Subscribe to our newsletter and get exclusive offers, new product updates, and more.",
          placeholder: "Subscribe to our newsletter...",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "text",
          label: "Button text",
          name: "newsletterPopupButtonText",
          defaultValue: "Get 15% Off Your First Order",
          placeholder: "Subscribe",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "select",
          label: "Popup position",
          name: "newsletterPopupPosition",
          configs: {
            options: [
              { value: "center", label: "Center" },
              { value: "top-left", label: "Top Left" },
              { value: "top-right", label: "Top Right" },
              { value: "bottom-left", label: "Bottom Left" },
              { value: "bottom-right", label: "Bottom Right" },
            ],
          },
          defaultValue: "center",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "heading",
          label: "Colors",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupBgColor",
          label: "Background color",
          defaultValue: "#000000",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupHeadingColor",
          label: "Heading color",
          defaultValue: "#ffffff",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupDescriptionColor",
          label: "Description color",
          defaultValue: "#ffffff",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupButtonBg",
          label: "Button background",
          defaultValue: "#e91220",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupButtonBgHover",
          label: "Button background (hover)",
          defaultValue: "#c0101b",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupButtonTextColor",
          label: "Button text color",
          defaultValue: "#ffffff",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupDismissButtonBg",
          label: "Dismiss button background",
          defaultValue: "#e91220",
          condition: (theme) =>
            theme.newsletterPopupEnabled === true &&
            theme.newsletterPopupAllowDismiss === true,
        },
        {
          type: "color",
          name: "newsletterPopupDismissButtonBgHover",
          label: "Dismiss button background (hover)",
          defaultValue: "#c0101b",
          condition: (theme) =>
            theme.newsletterPopupEnabled === true &&
            theme.newsletterPopupAllowDismiss === true,
        },
        {
          type: "color",
          name: "newsletterPopupDismissButtonTextColor",
          label: "Dismiss button text color",
          defaultValue: "#ffffff",
          condition: (theme) =>
            theme.newsletterPopupEnabled === true &&
            theme.newsletterPopupAllowDismiss === true,
        },
        {
          type: "color",
          name: "newsletterPopupEmailBg",
          label: "Email input background",
          defaultValue: "#ffffff",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupEmailTextColor",
          label: "Email input text color",
          defaultValue: "#000000",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupEmailBorderColor",
          label: "Email input border color",
          defaultValue: "#d1d5db",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
        {
          type: "color",
          name: "newsletterPopupCloseIconColor",
          label: "Close icon color",
          defaultValue: "#ffffff",
          condition: (theme) => theme.newsletterPopupEnabled === true,
        },
      ],
    },
    {
      group: "Search",
      inputs: [
        {
          type: "textarea",
          name: "popularSearchKeywords",
          label: "Popular search keywords",
          defaultValue: "sunglasses, hats, jackets, shoes",
          placeholder: "sunglasses, hats, jackets, shoes",
          helpText:
            "Enter popular search keywords separated by commas. E.g. <strong>sunglasses, hats, jackets, shoes</strong>",
        },
      ],
    },
    {
      group: "Customer account",
      inputs: [
        {
          type: "switch",
          name: "showCustomerPortalLink",
          label: "Show the customer portal link",
          defaultValue: true,
          helpText:
            "The link on My Account that opens the Winehub portal. On by default so nothing changes for the brands using it — turn it off for corporate sites and anywhere the portal is not for that customer.",
        },
        {
          type: "text",
          name: "customerPortalLabel",
          label: "Link text",
          defaultValue: "Customer Portal",
          placeholder: "Customer Portal",
          condition: (theme) => theme.showCustomerPortalLink === true,
        },
        {
          type: "text",
          name: "customerPortalUrl",
          label: "Link address",
          defaultValue: "https://winegiftshop.com/apps/winehub?country=US",
          placeholder: "https://winegiftshop.com/apps/winehub?country=US",
          helpText:
            "Where the link goes. The default is the shared Winehub portal on Wine Gift Shop.",
          condition: (theme) => theme.showCustomerPortalLink === true,
        },
      ],
    },
    {
      group: "Cart",
      inputs: [
        {
          type: "switch",
          label: "Enable cart note",
          name: "enableCartNote",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Cart note button text",
          name: "cartNoteButtonText",
          defaultValue: "Add a note",
          placeholder: "Add a note",
          condition: (theme) => theme.enableCartNote === true,
        },
        {
          type: "switch",
          label: "Enable discount code",
          name: "enableDiscountCode",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Discount code button text",
          name: "discountCodeButtonText",
          defaultValue: "Add a discount code",
          placeholder: "Add a discount code",
          condition: (theme) => theme.enableDiscountCode === true,
        },
        {
          type: "switch",
          label: "Enable gift card",
          name: "enableGiftCard",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Gift card button text",
          name: "giftCardButtonText",
          defaultValue: "Redeem a gift card",
          placeholder: "Redeem a gift card",
          condition: (theme) => theme.enableGiftCard === true,
        },
        {
          type: "text",
          label: "Checkout button text",
          name: "checkoutButtonText",
          defaultValue: "Continue to Checkout",
          placeholder: "Continue to Checkout",
        },
        {
          type: "switch",
          label: "Show Continue Shopping button",
          name: "cartShowContinueShopping",
          defaultValue: false,
          helpText:
            "Shown under the checkout button, in the cart drawer and on the cart page.",
        },
        {
          type: "text",
          label: "Continue Shopping text",
          name: "cartContinueShoppingText",
          defaultValue: "Continue Shopping",
          placeholder: "Continue Shopping",
          condition: (theme: any) => theme.cartShowContinueShopping === true,
        },
        {
          type: "text",
          label: "Continue Shopping link",
          name: "cartContinueShoppingLink",
          defaultValue: "/",
          placeholder: "/collections/all",
          helpText:
            "A path on this site, starting with /. Use <strong>/</strong> for the home page.",
          condition: (theme: any) => theme.cartShowContinueShopping === true,
        },
        {
          type: "color",
          label: "Continue Shopping background",
          name: "cartContinueShoppingBgColor",
          defaultValue: "",
          helpText: "Leave empty to match the Continue to Checkout button.",
          condition: (theme: any) => theme.cartShowContinueShopping === true,
        },
        {
          type: "color",
          label: "Continue Shopping text color",
          name: "cartContinueShoppingTextColor",
          defaultValue: "",
          condition: (theme: any) => theme.cartShowContinueShopping === true,
        },
        {
          type: "color",
          label: "Continue Shopping border color",
          name: "cartContinueShoppingBorderColor",
          defaultValue: "",
          condition: (theme: any) => theme.cartShowContinueShopping === true,
        },
        {
          type: "heading",
          label: "Multi-recipient checkout",
        },
        {
          type: "switch",
          label: "Offer sending to multiple recipients",
          name: "enableMultiRecipient",
          defaultValue: false,
          helpText:
            "Adds a button to the cart drawer and cart page that opens a page for sending one order to several addresses. The storefront also needs the Admin API variables (SHOPIFY_APP_CLIENT_ID and SHOPIFY_APP_CLIENT_SECRET, or SHOPIFY_ADMIN_API_TOKEN) in Oxygen - without them the button stays hidden.",
        },
        {
          type: "text",
          label: "Button text",
          name: "multiRecipientButtonText",
          defaultValue: "Send to multiple recipients",
          placeholder: "Send to multiple recipients",
          condition: (theme: any) => theme.enableMultiRecipient === true,
        },
        {
          type: "text",
          label: "Add-ons collection handle",
          name: "multiRecipientAddOnsCollection",
          defaultValue: "multi-recipient-add-ons",
          placeholder: "multi-recipient-add-ons",
          helpText:
            "Products from this collection are offered as extras on the multi-recipient page. The last part of the collection URL: /collections/<strong>handle</strong>. Use products that can be added without choosing options, and make sure they are available to this storefront. Clear the field to show no add-ons.",
          condition: (theme: any) => theme.enableMultiRecipient === true,
        },
        {
          type: "text",
          label: "Add-ons heading",
          name: "multiRecipientAddOnsHeading",
          defaultValue: "Recommended add-ons",
          placeholder: "Recommended add-ons",
          condition: (theme: any) => theme.enableMultiRecipient === true,
        },
        {
          type: "text",
          label: "Shipping methods to hide",
          name: "multiRecipientHiddenRates",
          defaultValue: "Local Pickup Point",
          placeholder: "Local Pickup Point",
          helpText:
            "Shipping methods that should not be offered on the multi-recipient page, by the name shoppers see at checkout. Separate several with commas.",
          condition: (theme: any) => theme.enableMultiRecipient === true,
        },
        {
          type: "heading",
          label: "Cart page recommendations",
        },
        {
          type: "switch",
          label: "Show products below the cart",
          name: "cartRecsEnabled",
          defaultValue: true,
        },
        {
          type: "text",
          label: "Heading",
          name: "cartRecsHeading",
          defaultValue: "More from our best sellers",
          placeholder: "More from our best sellers",
          condition: (theme: any) => theme.cartRecsEnabled !== false,
        },
        {
          type: "select",
          label: "Products to show",
          name: "cartRecsSource",
          configs: {
            options: [
              { value: "best-sellers", label: "Best sellers (all products)" },
              { value: "collection", label: "Best sellers from a collection" },
            ],
          },
          defaultValue: "best-sellers",
          condition: (theme: any) => theme.cartRecsEnabled !== false,
        },
        {
          type: "text",
          label: "Collection handle",
          name: "cartRecsCollection",
          defaultValue: "",
          placeholder: "best-sellers",
          helpText:
            "The last part of the collection URL: /collections/<strong>handle</strong>. If the collection is empty or not found, the section is hidden.",
          condition: (theme: any) =>
            theme.cartRecsEnabled !== false &&
            theme.cartRecsSource === "collection",
        },
        {
          type: "switch",
          label: "Compact cart drawer",
          name: "cartCompactDrawer",
          defaultValue: false,
          helpText:
            "Smaller items (72px images, one text size down), tighter totals and shorter buttons in the cart drawer, leaving more room for products and add-ons. The quantity and remove buttons keep their size. The cart page is not affected.",
        },
        {
          type: "switch",
          label: 'Show "View cart" link in the drawer',
          name: "cartShowViewCart",
          defaultValue: true,
        },
        {
          type: "switch",
          label: "Add-ons in the cart",
          name: "cartAddOnsEnabled",
          defaultValue: false,
          helpText:
            "Shows banners, merch and wood cards in the cart drawer and on the cart page, based on what is in the cart. Merch and wood cards come from the same product metafields as the product page. Nothing is added until the shopper presses Add.",
        },
        {
          type: "range",
          label: "Add-ons area height (drawer)",
          name: "cartAddOnsHeight",
          configs: { min: 0, max: 600, step: 10, unit: "px" },
          defaultValue: 0,
          helpText:
            "0 lets the add-ons scroll with the products. Set a height to give the add-ons their own area (that tall at most, scrolling inside) above the totals; the products get the rest of the drawer. Lower it for more product room, raise it for more add-on room.",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Add-ons spacing",
          name: "cartAddOnsSpacing",
          configs: { min: 0, max: 40, step: 2, unit: "px" },
          defaultValue: 24,
          helpText: "Space between the banners, merch and wood card blocks.",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Add-ons heading size",
          name: "cartAddOnsHeadingSize",
          configs: { min: 0, max: 20, step: 1, unit: "px" },
          defaultValue: 0,
          helpText:
            'The uppercase titles, like "Complete your gift". 0 keeps the standard size (14px).',
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Add-ons text size",
          name: "cartAddOnsTextSize",
          configs: { min: 0, max: 16, step: 1, unit: "px" },
          defaultValue: 0,
          helpText:
            "Product names, prices, buttons, banners and the gift message fields. 0 keeps the standard sizes (12-14px).",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Merch heading",
          name: "cartMerchHeading",
          defaultValue: "Complete your gift",
          placeholder: "Complete your gift",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Merch box width",
          name: "cartMerchBoxWidth",
          configs: { min: 0, max: 250, step: 5, unit: "px" },
          defaultValue: 0,
          helpText:
            "0 keeps the standard size (150px, 170px on larger screens).",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Merch box spacing",
          name: "cartMerchSpacing",
          configs: { min: 0, max: 40, step: 2, unit: "px" },
          defaultValue: 12,
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Wood card heading",
          name: "cartWoodCardHeading",
          defaultValue: "Add a wood gift card",
          placeholder: "Add a wood gift card",
          helpText:
            "The shopper can add one wood card from the cart; its gift message is then required before checkout.",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Wood card box width",
          name: "cartWoodCardBoxWidth",
          configs: { min: 0, max: 250, step: 5, unit: "px" },
          defaultValue: 0,
          helpText: "0 keeps the standard size (130px).",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "range",
          label: "Wood card box spacing",
          name: "cartWoodCardSpacing",
          configs: { min: 0, max: 40, step: 2, unit: "px" },
          defaultValue: 12,
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Banner 1 heading",
          name: "cartBanner1Heading",
          defaultValue: "",
          placeholder: "Buy 2 bottles of Sparkling Wine, get a set of flutes",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "textarea",
          label: "Banner 1 text",
          name: "cartBanner1Text",
          defaultValue: "",
          placeholder: "Use code 2FREEFLUTES. Add the set right here!",
          helpText: "Leave the heading and text empty to hide this banner.",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "select",
          label: "Banner 1 shows when the cart has",
          name: "cartBanner1Condition",
          configs: {
            options: [
              { value: "any", label: "Any product" },
              { value: "collection", label: "Products from a collection" },
              { value: "product", label: "A specific product" },
              { value: "tag", label: "Products with a tag" },
            ],
          },
          defaultValue: "any",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Banner 1 collection, product or tag",
          name: "cartBanner1Match",
          defaultValue: "",
          placeholder: "sparkling-wine",
          helpText:
            "A collection or product handle (the last part of its URL), or a tag. Separate several with commas.",
          condition: (theme: any) =>
            theme.cartAddOnsEnabled === true &&
            (theme.cartBanner1Condition ?? "any") !== "any",
        },
        {
          type: "range",
          label: "Banner 1 minimum quantity",
          name: "cartBanner1MinQuantity",
          configs: { min: 1, max: 12, step: 1 },
          defaultValue: 1,
          helpText:
            'How many of those items the cart must hold, e.g. 2 for "buy 2 bottles".',
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Banner 2 heading",
          name: "cartBanner2Heading",
          defaultValue: "",
          placeholder: "Buy 2 bottles of Sparkling Wine, get a set of flutes",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "textarea",
          label: "Banner 2 text",
          name: "cartBanner2Text",
          defaultValue: "",
          placeholder: "Use code 2FREEFLUTES. Add the set right here!",
          helpText: "Leave the heading and text empty to hide this banner.",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "select",
          label: "Banner 2 shows when the cart has",
          name: "cartBanner2Condition",
          configs: {
            options: [
              { value: "any", label: "Any product" },
              { value: "collection", label: "Products from a collection" },
              { value: "product", label: "A specific product" },
              { value: "tag", label: "Products with a tag" },
            ],
          },
          defaultValue: "any",
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
        {
          type: "text",
          label: "Banner 2 collection, product or tag",
          name: "cartBanner2Match",
          defaultValue: "",
          placeholder: "sparkling-wine",
          helpText:
            "A collection or product handle (the last part of its URL), or a tag. Separate several with commas.",
          condition: (theme: any) =>
            theme.cartAddOnsEnabled === true &&
            (theme.cartBanner2Condition ?? "any") !== "any",
        },
        {
          type: "range",
          label: "Banner 2 minimum quantity",
          name: "cartBanner2MinQuantity",
          configs: { min: 1, max: 12, step: 1 },
          defaultValue: 1,
          helpText:
            'How many of those items the cart must hold, e.g. 2 for "buy 2 bottles".',
          condition: (theme: any) => theme.cartAddOnsEnabled === true,
        },
      ],
    },
    {
      group: "Footer",
      inputs: [
        {
          type: "heading",
          label: "Typography",
        },
        {
          type: "range",
          name: "footerDesktopFontSize",
          label: "Desktop font size",
          defaultValue: 16,
          configs: {
            min: 12,
            max: 32,
            step: 1,
            unit: "px",
          },
        },
        {
          type: "range",
          name: "footerMobileFontSize",
          label: "Mobile font size",
          defaultValue: 16,
          configs: {
            min: 12,
            max: 32,
            step: 1,
            unit: "px",
          },
        },
        {
          type: "select",
          label: "Letter spacing",
          name: "footerLetterSpacing",
          configs: {
            options: [
              { label: "Tighter (-0.05em)", value: "-0.05em" },
              { label: "Tight (-0.025em)", value: "-0.025em" },
              { label: "Normal (0em)", value: "0em" },
              { label: "Wide (0.025em)", value: "0.025em" },
              { label: "Wider (0.05em)", value: "0.05em" },
              { label: "Widest (0.1em)", value: "0.1em" },
            ],
          },
          defaultValue: "0em",
        },
        {
          type: "select",
          label: "Font weight",
          name: "footerFontWeight",
          configs: {
            options: [
              { label: "100", value: "100" },
              { label: "200", value: "200" },
              { label: "300", value: "300" },
              { label: "400", value: "400" },
              { label: "500", value: "500" },
              { label: "600", value: "600" },
              { label: "700", value: "700" },
              { label: "800", value: "800" },
              { label: "900", value: "900" },
            ],
          },
          defaultValue: "400",
        },
        {
          type: "select",
          name: "footerWidth",
          label: "Footer width",
          configs: {
            options: [
              { value: "full", label: "Full page" },
              { value: "stretch", label: "Stretch" },
              { value: "fixed", label: "Fixed" },
            ],
          },
          defaultValue: "fixed",
                },
        {
          type: "select",
          name: "footerLayout",
          label: "Footer layout",
          configs: {
            options: [
              { value: "standard", label: "Standard" },
              { value: "twoLogoColumns", label: "Two logos + columns" },
            ],
          },
          defaultValue: "standard",
          helpText:
            '"Two logos + columns" puts a second logo beside the first, shows the address, phone and email as links, and moves the social icons into the bottom bar next to the copyright and policy links.',
        },
        {
          type: "image",
          name: "footerLogoData",
          label: "Logo",
          defaultValue: "",
        },
        {
          type: "image",
          name: "footerLogo2Data",
          label: "Second logo",
          defaultValue: "",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "range",
          name: "footerLogo2Width",
          label: "Second logo width",
          configs: { min: 50, max: 400, step: 1, unit: "px" },
          defaultValue: 150,
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "range",
          name: "footerLogoGap",
          label: "Space between logos",
          configs: { min: 0, max: 120, step: 1, unit: "px" },
          defaultValue: 40,
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "text",
          name: "footerAddressUrl",
          label: "Address link (optional)",
          helpText: "Paste a map URL to make the address clickable.",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "text",
          name: "footerPrivacyLabel",
          label: "Privacy link label",
          defaultValue: "Privacy policy",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "text",
          name: "footerPrivacyUrl",
          label: "Privacy link URL",
          defaultValue: "/policies/privacy-policy",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "text",
          name: "footerAccessibilityLabel",
          label: "Accessibility link label",
          defaultValue: "Accessibility Statement",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "text",
          name: "footerAccessibilityUrl",
          label: "Accessibility link URL",
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "switch",
          name: "footerShowBottomDivider",
          label: "Show divider above bottom row",
          defaultValue: true,
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "range",
          name: "footerBottomFontSize",
          label: "Bottom row font size",
          helpText: "Copyright, privacy and accessibility text.",
          configs: { min: 8, max: 24, step: 1, unit: "px" },
          defaultValue: 14,
          condition: (theme: any) => theme.footerLayout === "twoLogoColumns",
        },
        {
          type: "range",
          name: "footerLogoWidth",
          label: "Logo width",
          configs: {
            min: 20,
            max: 200,
            step: 1,
            unit: "px",
          },
          defaultValue: 80,
        },
        {
          type: "richtext",
          name: "bio",
          label: "Store bio",
          defaultValue:
            "<p>We are a team of designers, developers, and creatives who are passionate about creating beautiful and functional products.</p>",
        },
        {
          type: "image",
          name: "footerBackgroundImage",
          label: "Background image",
        },
        {
          type: "heading",
          label: "Social links",
        },
        {
          type: "text",
          name: "socialInstagram",
          label: "Instagram",
          defaultValue: "https://www.instagram.com/",
        },
        {
          type: "text",
          name: "socialX",
          label: "X (formerly Twitter)",
          defaultValue: "https://x.com/i/communities/1636383560197373952",
        },
        {
          type: "text",
          name: "socialLinkedIn",
          label: "LinkedIn",
          defaultValue: "https://www.linkedin.com/company/weaverseio",
        },
        {
          type: "text",
          name: "socialFacebook",
          label: "Facebook",
          defaultValue: "https://www.facebook.com/weaverse",
        },
        {
          type: "heading",
          label: "Store information",
        },
        {
          type: "text",
          name: "addressTitle",
          label: "Title",
          defaultValue: "OUR SHOP",
          placeholder: "Our shop",
        },
        {
          type: "text",
          name: "storeAddress",
          label: "Address",
          defaultValue: "301 Front St W, Toronto, ON M5V 2T6, Canada",
          placeholder: "301 Front St W, Toronto, ON M5V 2T6, Canada",
        },
        {
          type: "text",
          name: "storeEmail",
          label: "Email",
          defaultValue: "contact@my-store.com",
          placeholder: "contact@my-store.com",
        },
        {
          type: "text",
          name: "storePhone",
          label: "Phone",
          defaultValue: "+1 (123) 456-7890",
          placeholder: "+1 (123) 456-7890",
        },
        {
          type: "richtext",
          name: "copyright",
          label: "Copyright text",
          defaultValue:
            "© 2025 1883 Reserve Napa Valley. Drink Responsibly. Calistoga, CA.",
        },
        {
          type: "switch",
          name: "showFooterBranding",
          label: "Show footer branding",
          defaultValue: false,
        },
        {
          type: "image",
          name: "footerBrandingImage",
          label: "Footer branding image",
          condition: (theme: any) => theme.showFooterBranding === true,
        },
      ],
    },
  ],
};
