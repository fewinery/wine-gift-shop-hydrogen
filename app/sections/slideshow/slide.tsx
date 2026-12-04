import {
  createSchema,
  type HydrogenComponentProps,
  IMAGES_PLACEHOLDERS,
  type WeaverseImage,
} from "@weaverse/hydrogen";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import {
  BackgroundImage,
  type BackgroundImageProps,
  backgroundInputs,
} from "~/components/background-image";
import { Overlay, overlayInputs } from "~/components/overlay";
import type { OverlayAndBackgroundProps } from "~/components/overlay-and-background";
import { OverlayAndBackground } from "~/components/overlay-and-background";
import { layoutInputs } from "~/components/section";
import { useAnimation } from "~/hooks/use-animation";
import { useWeaverseStudioCheck } from "~/hooks/use-weaverse-studio-check";
import { cn } from "~/utils/cn";
import { describeSchedule } from "~/utils/schedule";

const variants = cva("flex h-full w-full flex-col [&_.paragraph]:mx-[unset]", {
  variants: {
    width: {
      full: "",
      // Capped so the slide text lines up with the header's content edge on
      // wide screens (Page width + the 4rem side padding on each side).
      stretch:
        "mx-auto max-w-[calc(var(--page-width)+8rem)] px-3 md:px-10 lg:px-16",
      fixed: "mx-auto max-w-(--page-width) px-3 md:px-10 lg:px-16",
    },
    verticalPadding: {
      none: "",
      small: "py-4 md:py-6 lg:py-8",
      medium: "py-8 md:py-12 lg:py-16",
      large: "py-12 md:py-24 lg:py-32",
    },
    gap: {
      0: "",
      4: "space-y-1",
      8: "space-y-2",
      12: "space-y-3",
      16: "space-y-4",
      20: "space-y-5",
      24: "space-y-3 lg:space-y-6",
      28: "space-y-3.5 lg:space-y-7",
      32: "space-y-4 lg:space-y-8",
      36: "space-y-4 lg:space-y-9",
      40: "space-y-5 lg:space-y-10",
      44: "space-y-5 lg:space-y-11",
      48: "space-y-6 lg:space-y-12",
      52: "space-y-6 lg:space-y-[52px]",
      56: "space-y-7 lg:space-y-14",
      60: "space-y-7 lg:space-y-[60px]",
    },
    contentPosition: {
      "top left": "items-start justify-start [&_.paragraph]:text-left",
      "top center": "items-center justify-start [&_.paragraph]:text-center",
      "top right": "items-end justify-start [&_.paragraph]:text-right",
      "center left": "items-start justify-center [&_.paragraph]:text-left",
      "center center": "items-center justify-center [&_.paragraph]:text-center",
      "center right": "items-end justify-center [&_.paragraph]:text-right",
      "bottom left": "items-start justify-end [&_.paragraph]:text-left",
      "bottom center": "items-center justify-end [&_.paragraph]:text-center",
      "bottom right": "items-end justify-end [&_.paragraph]:text-right",
    },
  },
  defaultVariants: {
    contentPosition: "bottom left",
  },
});

/*
 * A different layout on phones (below the md breakpoint). Used only when a
 * slide turns on "Different layout on mobile": the mobile classes apply
 * first, and the desktop ones take over from md up, so each class is written
 * out in full here for Tailwind to find. Slides with the option off keep
 * using `variants` above, exactly as before.
 */
const mobileLayout = cva(
  "flex h-full w-full flex-col [&_.paragraph]:mx-[unset]",
  {
    variants: {
      width: {
        full: "",
        stretch: "mx-auto max-w-[calc(var(--page-width)+8rem)] px-3",
        fixed: "mx-auto max-w-(--page-width) px-3",
      },
      verticalPadding: {
        none: "",
        small: "py-4",
        medium: "py-8",
        large: "py-12",
      },
      gap: {
        0: "",
        4: "space-y-1",
        8: "space-y-2",
        12: "space-y-3",
        16: "space-y-4",
        20: "space-y-5",
        24: "space-y-3",
        28: "space-y-3.5",
        32: "space-y-4",
        36: "space-y-4",
        40: "space-y-5",
        44: "space-y-5",
        48: "space-y-6",
        52: "space-y-6",
        56: "space-y-7",
        60: "space-y-7",
      },
      contentPosition: {
        "top left": "items-start justify-start [&_.paragraph]:text-left",
        "top center": "items-center justify-start [&_.paragraph]:text-center",
        "top right": "items-end justify-start [&_.paragraph]:text-right",
        "center left": "items-start justify-center [&_.paragraph]:text-left",
        "center center":
          "items-center justify-center [&_.paragraph]:text-center",
        "center right": "items-end justify-center [&_.paragraph]:text-right",
        "bottom left": "items-start justify-end [&_.paragraph]:text-left",
        "bottom center": "items-center justify-end [&_.paragraph]:text-center",
        "bottom right": "items-end justify-end [&_.paragraph]:text-right",
      },
    },
    defaultVariants: {
      contentPosition: "center center",
    },
  },
);

/* The desktop layout from md up, for slides with a mobile layout of their
 * own. Each value also resets what a different mobile value may have set. */
const desktopLayout = cva("", {
  variants: {
    width: {
      full: "md:mx-0 md:max-w-none md:px-0",
      stretch:
        "md:mx-auto md:max-w-[calc(var(--page-width)+8rem)] md:px-10 lg:px-16",
      fixed: "md:mx-auto md:max-w-(--page-width) md:px-10 lg:px-16",
    },
    verticalPadding: {
      none: "md:py-0",
      small: "md:py-6 lg:py-8",
      medium: "md:py-12 lg:py-16",
      large: "md:py-24 lg:py-32",
    },
    gap: {
      0: "md:space-y-0",
      4: "md:space-y-1",
      8: "md:space-y-2",
      12: "md:space-y-3",
      16: "md:space-y-4",
      20: "md:space-y-5",
      24: "md:space-y-3 lg:space-y-6",
      28: "md:space-y-3.5 lg:space-y-7",
      32: "md:space-y-4 lg:space-y-8",
      36: "md:space-y-4 lg:space-y-9",
      40: "md:space-y-5 lg:space-y-10",
      44: "md:space-y-5 lg:space-y-11",
      48: "md:space-y-6 lg:space-y-12",
      52: "md:space-y-6 lg:space-y-[52px]",
      56: "md:space-y-7 lg:space-y-14",
      60: "md:space-y-7 lg:space-y-[60px]",
    },
    contentPosition: {
      "top left": "md:items-start md:justify-start md:[&_.paragraph]:text-left",
      "top center":
        "md:items-center md:justify-start md:[&_.paragraph]:text-center",
      "top right": "md:items-end md:justify-start md:[&_.paragraph]:text-right",
      "center left":
        "md:items-start md:justify-center md:[&_.paragraph]:text-left",
      "center center":
        "md:items-center md:justify-center md:[&_.paragraph]:text-center",
      "center right":
        "md:items-end md:justify-center md:[&_.paragraph]:text-right",
      "bottom left":
        "md:items-start md:justify-end md:[&_.paragraph]:text-left",
      "bottom center":
        "md:items-center md:justify-end md:[&_.paragraph]:text-center",
      "bottom right":
        "md:items-end md:justify-end md:[&_.paragraph]:text-right",
    },
  },
  defaultVariants: {
    contentPosition: "bottom left",
  },
});

type MobileLayoutProps = VariantProps<typeof mobileLayout>;

export interface SlideProps
  extends VariantProps<typeof variants>,
    HydrogenComponentProps,
    OverlayAndBackgroundProps {
  ref: React.Ref<HTMLDivElement>;
  backgroundColor: string;
  startsAt?: string;
  endsAt?: string;
  /** Optional. Shown on phones instead of the background image. */
  mobileBackgroundImage?: WeaverseImage | string;
  mobileBackgroundFit?: BackgroundImageProps["backgroundFit"];
  mobileBackgroundPosition?: BackgroundImageProps["backgroundPosition"];
  /** When on, phones use the mobile layout settings below. */
  customizeMobileLayout?: boolean;
  mobileContentPosition?: MobileLayoutProps["contentPosition"];
  mobileWidth?: MobileLayoutProps["width"];
  mobileGap?: MobileLayoutProps["gap"];
  mobileVerticalPadding?: MobileLayoutProps["verticalPadding"];
}

export default function Slide(props: SlideProps) {
  const {
    ref,
    contentPosition,
    width,
    gap,
    verticalPadding,
    backgroundColor,
    backgroundImage,
    enableOverlay,
    overlayOpacity,
    overlayColor,
    overlayColorHover,
    backgroundFit,
    backgroundPosition,
    startsAt,
    endsAt,
    mobileBackgroundImage,
    mobileBackgroundFit,
    mobileBackgroundPosition,
    customizeMobileLayout,
    mobileContentPosition,
    mobileWidth,
    mobileGap,
    mobileVerticalPadding,
    children,
    ...rest
  } = props;
  const [scope] = useAnimation(ref);
  const isDesignMode = useWeaverseStudioCheck();
  const scheduleNote = isDesignMode ? describeSchedule(startsAt, endsAt) : "";

  return (
    <div ref={scope} {...rest} className="relative h-full w-full">
      {scheduleNote ? (
        <div className="absolute top-3 left-3 z-10 bg-black/80 px-2 py-1 text-white text-xs">
          {scheduleNote} (only visible in the editor)
        </div>
      ) : null}
      {mobileBackgroundImage ? (
        <>
          {/* Two images, one shown per screen size. Both load lazily, so a
              phone does not download the desktop image, nor the reverse. */}
          <div className="hidden md:block">
            <BackgroundImage
              backgroundImage={backgroundImage}
              backgroundFit={backgroundFit}
              backgroundPosition={backgroundPosition}
            />
          </div>
          <div className="md:hidden">
            <BackgroundImage
              backgroundImage={mobileBackgroundImage}
              backgroundFit={mobileBackgroundFit}
              backgroundPosition={mobileBackgroundPosition}
            />
          </div>
          <Overlay
            enableOverlay={enableOverlay}
            overlayOpacity={overlayOpacity}
            overlayColor={overlayColor}
            overlayColorHover={overlayColorHover}
          />
        </>
      ) : (
        <OverlayAndBackground
          backgroundImage={backgroundImage}
          backgroundFit={backgroundFit}
          backgroundPosition={backgroundPosition}
          enableOverlay={enableOverlay}
          overlayOpacity={overlayOpacity}
          overlayColor={overlayColor}
          overlayColorHover={overlayColorHover}
        />
      )}
      <div
        className={
          customizeMobileLayout
            ? cn(
                mobileLayout({
                  contentPosition: mobileContentPosition,
                  width: mobileWidth,
                  gap: mobileGap,
                  verticalPadding: mobileVerticalPadding,
                }),
                desktopLayout({ contentPosition, width, gap, verticalPadding }),
              )
            : variants({ contentPosition, width, gap, verticalPadding })
        }
      >
        {children}
      </div>
    </div>
  );
}

export const schema = createSchema({
  title: "Slide",
  type: "slideshow-slide",
  childTypes: ["subheading", "heading", "paragraph", "button"],
  settings: [
    {
      group: "Slide",
      inputs: [
        {
          type: "position",
          label: "Content position",
          name: "contentPosition",
          defaultValue: "center center",
        },
        ...layoutInputs.filter(
          (inp) => inp.name !== "divider" && inp.name !== "borderRadius",
        ),
      ],
    },
    {
      group: "Background",
      inputs: backgroundInputs.filter((inp) =>
        ["backgroundImage", "backgroundFit", "backgroundPosition"].includes(
          inp.name as string,
        ),
      ),
    },
    {
      group: "Mobile",
      inputs: [
        {
          type: "image",
          name: "mobileBackgroundImage",
          label: "Mobile background image",
          defaultValue: "",
          helpText:
            "Optional. Shown on phones instead of the background image above. Leave empty to use the same image on every screen.",
        },
        {
          type: "select",
          name: "mobileBackgroundFit",
          label: "Mobile background fit",
          configs: {
            options: [
              { value: "fill", label: "Fill" },
              { value: "cover", label: "Cover" },
              { value: "contain", label: "Contain" },
            ],
          },
          defaultValue: "cover",
          condition: (data: SlideProps) => Boolean(data.mobileBackgroundImage),
        },
        {
          type: "position",
          name: "mobileBackgroundPosition",
          label: "Mobile background position",
          defaultValue: "center center",
          condition: (data: SlideProps) => Boolean(data.mobileBackgroundImage),
        },
        {
          type: "switch",
          name: "customizeMobileLayout",
          label: "Different layout on mobile",
          defaultValue: false,
          helpText:
            "Off: phones use the content position, width, spacing and padding from the Slide group.",
        },
        {
          type: "position",
          name: "mobileContentPosition",
          label: "Mobile content position",
          defaultValue: "center center",
          condition: (data: SlideProps) => data.customizeMobileLayout === true,
        },
        {
          type: "select",
          name: "mobileWidth",
          label: "Mobile content width",
          configs: {
            options: [
              { value: "full", label: "Full page" },
              { value: "stretch", label: "Stretch" },
              { value: "fixed", label: "Fixed" },
            ],
          },
          defaultValue: "fixed",
          condition: (data: SlideProps) => data.customizeMobileLayout === true,
        },
        {
          type: "range",
          name: "mobileGap",
          label: "Mobile items spacing",
          configs: {
            min: 0,
            max: 60,
            step: 4,
            unit: "px",
          },
          defaultValue: 20,
          condition: (data: SlideProps) => data.customizeMobileLayout === true,
        },
        {
          type: "select",
          name: "mobileVerticalPadding",
          label: "Mobile vertical padding",
          configs: {
            options: [
              { value: "none", label: "None" },
              { value: "small", label: "Small" },
              { value: "medium", label: "Medium" },
              { value: "large", label: "Large" },
            ],
          },
          defaultValue: "medium",
          condition: (data: SlideProps) => data.customizeMobileLayout === true,
        },
      ],
    },
    { group: "Overlay", inputs: overlayInputs },
    {
      group: "Schedule",
      inputs: [
        {
          type: "text",
          name: "startsAt",
          label: "Start (PT)",
          defaultValue: "",
          placeholder: "2026-11-01 09:00",
          helpText:
            "Pacific time (PT), format YYYY-MM-DD HH:mm, e.g. <strong>2026-11-01 09:00</strong>. Leave empty to show right away.",
        },
        {
          type: "text",
          name: "endsAt",
          label: "End (PT)",
          defaultValue: "",
          placeholder: "2026-11-02 00:00",
          helpText:
            "Pacific time (PT). The slide disappears at this exact time, e.g. <strong>2026-11-02 00:00</strong> = gone at midnight Sunday night. Leave empty for no end.",
        },
      ],
    },
  ],
  presets: {
    verticalPadding: "large",
    contentPosition: "center center",
    backgroundImage: IMAGES_PLACEHOLDERS.banner_1,
    backgroundFit: "cover",
    enableOverlay: true,
    overlayOpacity: 50,
    children: [
      {
        type: "subheading",
        content: "Subheading",
        color: "#fff",
      },
      {
        type: "heading",
        content: "Slide with text overlay",
        color: "#fff",
        size: "scale",
        minSize: 16,
        maxSize: 56,
      },
      {
        type: "paragraph",
        content:
          "Use this text to share information about your brand with your customers. Describe a product, share announcements, or welcome customers to your store.",
        color: "#fff",
      },
      {
        type: "button",
        content: "Shop all",
        variant: "custom",
        backgroundColor: "#00000000",
        textColor: "#fff",
        borderColor: "#fff",
        backgroundColorHover: "#fff",
        textColorHover: "#000",
        borderColorHover: "#fff",
      },
    ],
  },
});
