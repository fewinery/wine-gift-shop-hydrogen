import { useState } from "react";

/**
 * Recipient form for gift card products. Shopify reads these exact line
 * attribute keys and emails the gift card to the recipient instead of the
 * buyer. Only products tagged `gift-card-recipient` show it, so every other
 * product page is unaffected.
 */

export const GIFT_CARD_RECIPIENT_TAG = "gift-card-recipient";

export interface GiftCardRecipient {
  enabled: boolean;
  email: string;
  name: string;
  message: string;
  sendOn: string;
}

/** Editor settings from the Buy buttons section. Sections saved before these
 * settings existed have no values, so empty means "as before": form shown,
 * send date shown, standard wording. */
export interface GiftCardRecipientSettings {
  show?: boolean;
  label?: string;
  selfNote?: string;
  allowSchedule?: boolean;
}

const DEFAULT_LABEL = "Send this gift card to someone else";
const DEFAULT_SELF_NOTE =
  "The gift card will be emailed to you after purchase.";

function resolveSettings(settings: GiftCardRecipientSettings = {}) {
  return {
    show: settings.show !== false,
    label: settings.label?.trim() || DEFAULT_LABEL,
    selfNote: settings.selfNote?.trim() || DEFAULT_SELF_NOTE,
    allowSchedule: settings.allowSchedule !== false,
  };
}

export const EMPTY_GIFT_CARD_RECIPIENT: GiftCardRecipient = {
  enabled: false,
  email: "",
  name: "",
  message: "",
  sendOn: "",
};

const MESSAGE_LIMIT = 200;
const MAX_DAYS_AHEAD = 90;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** True when the form is off, or on with a valid email and date. */
export function isGiftCardRecipientValid(recipient: GiftCardRecipient) {
  if (!recipient.enabled) {
    return true;
  }
  if (!EMAIL_PATTERN.test(recipient.email.trim())) {
    return false;
  }
  if (recipient.sendOn) {
    const today = toDateInputValue(new Date());
    const latest = new Date();
    latest.setDate(latest.getDate() + MAX_DAYS_AHEAD);
    if (
      recipient.sendOn < today ||
      recipient.sendOn > toDateInputValue(latest)
    ) {
      return false;
    }
  }
  return true;
}

/** The line attributes Shopify needs, or nothing when the form is off. */
export function getGiftCardRecipientAttributes(
  recipient: GiftCardRecipient,
): Array<{ key: string; value: string }> | undefined {
  if (!recipient.enabled || !isGiftCardRecipientValid(recipient)) {
    return undefined;
  }
  const attributes = [
    { key: "Recipient email", value: recipient.email.trim() },
  ];
  if (recipient.name.trim()) {
    attributes.push({ key: "Recipient name", value: recipient.name.trim() });
  }
  if (recipient.message.trim()) {
    attributes.push({ key: "Message", value: recipient.message.trim() });
  }
  if (recipient.sendOn) {
    attributes.push({ key: "Send on", value: recipient.sendOn });
  }
  attributes.push({
    key: "__shopify_send_gift_card_to_recipient",
    value: "true",
  });
  attributes.push({
    key: "__shopify_offset",
    value: String(new Date().getTimezoneOffset()),
  });
  return attributes;
}

/**
 * Everything the buy buttons need for a gift card's recipient. On a product
 * without the gift-card-recipient tag it does nothing: no form, no
 * attributes, Shop Pay unchanged.
 */
export function useGiftCardRecipient(
  tags: string[] | undefined,
  settings?: GiftCardRecipientSettings,
) {
  const [state, setRecipient] = useState<GiftCardRecipient>(
    EMPTY_GIFT_CARD_RECIPIENT,
  );
  const resolved = resolveSettings(settings);
  const tagged = Boolean(tags?.includes(GIFT_CARD_RECIPIENT_TAG));
  const active = resolved.show && tagged;
  // With the send date switched off, a date picked earlier is never sent.
  const recipient = resolved.allowSchedule ? state : { ...state, sendOn: "" };
  const attributes = active
    ? getGiftCardRecipientAttributes(recipient)
    : undefined;
  return {
    active,
    // Tagged gift cards never show the To / From / Message gift note, even
    // with the recipient form hidden.
    tagged,
    settings: resolved,
    recipient,
    setRecipient,
    // Spread into the cart line: adds the attributes only when there are any.
    lineProps: attributes ? { attributes } : {},
    valid: !active || isGiftCardRecipientValid(recipient),
    // Shop Pay skips the cart, so it can't carry the recipient details.
    hideShopPay: active && recipient.enabled,
  };
}

const inputClass =
  "w-full border border-neutral-400 px-3 py-2 text-sm text-neutral-900 outline-none transition-colors focus:border-black placeholder:text-neutral-500";
const labelClass =
  "block text-xs font-bold uppercase tracking-wide text-neutral-900";

export function GiftCardRecipientForm({
  active,
  settings,
  value,
  onChange,
}: {
  active: boolean;
  settings: ReturnType<typeof resolveSettings>;
  value: GiftCardRecipient;
  onChange: (next: GiftCardRecipient) => void;
}) {
  if (!active) {
    return null;
  }
  const update = (fields: Partial<GiftCardRecipient>) =>
    onChange({ ...value, ...fields });

  const today = new Date();
  const latest = new Date();
  latest.setDate(latest.getDate() + MAX_DAYS_AHEAD);

  const emailTyped = value.email.trim().length > 0;
  const emailInvalid = emailTyped && !EMAIL_PATTERN.test(value.email.trim());

  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer select-none items-center gap-2">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => update({ enabled: e.target.checked })}
          className="h-4 w-4 rounded-none border border-neutral-400 accent-black focus:ring-0 focus:ring-offset-0"
        />
        <span className="text-sm font-semibold uppercase tracking-wide text-neutral-900">
          {settings.label}
        </span>
      </label>

      {!value.enabled && (
        <p className="text-sm text-neutral-600">{settings.selfNote}</p>
      )}

      {value.enabled && (
        <div className="space-y-4 border border-neutral-400 p-4">
          <p className="text-sm font-bold uppercase tracking-wide text-neutral-900">
            RECIPIENT
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label htmlFor="gift-card-recipient-email" className={labelClass}>
                EMAIL <span className="text-red-500">*</span>
              </label>
              <input
                id="gift-card-recipient-email"
                type="email"
                autoComplete="off"
                placeholder="recipient@email.com"
                value={value.email}
                onChange={(e) => update({ email: e.target.value })}
                className={inputClass}
              />
              {emailInvalid && (
                <p className="text-sm text-red-600">
                  Please enter a valid email address.
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="gift-card-recipient-name" className={labelClass}>
                NAME
              </label>
              <input
                id="gift-card-recipient-name"
                type="text"
                maxLength={50}
                placeholder="Recipient name"
                value={value.name}
                onChange={(e) => update({ name: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="gift-card-recipient-message" className={labelClass}>
              MESSAGE
            </label>
            <textarea
              id="gift-card-recipient-message"
              rows={4}
              maxLength={MESSAGE_LIMIT}
              placeholder="Write a personal message..."
              value={value.message}
              onChange={(e) => update({ message: e.target.value })}
              className={`${inputClass} resize-none`}
            />
            <div className="text-right text-sm text-neutral-500">
              {value.message.length}/{MESSAGE_LIMIT}
            </div>
          </div>

          {settings.allowSchedule && (
            <div className="space-y-1">
              <label
                htmlFor="gift-card-recipient-send-on"
                className={labelClass}
              >
                SEND ON
              </label>
              <input
                id="gift-card-recipient-send-on"
                type="date"
                min={toDateInputValue(today)}
                max={toDateInputValue(latest)}
                value={value.sendOn}
                onChange={(e) => update({ sendOn: e.target.value })}
                className={inputClass}
              />
              <p className="text-sm text-neutral-500">
                Leave empty to send right after purchase. Up to {MAX_DAYS_AHEAD}{" "}
                days ahead.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
