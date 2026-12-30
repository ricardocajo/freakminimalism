const WHATSAPP_PHONE = "351963601750";

/** Link that opens a WhatsApp chat with the shop, with `message` already typed. */
export const whatsappHref = (message?: string) =>
  `https://api.whatsapp.com/send?phone=${WHATSAPP_PHONE}${message ? `&text=${encodeURIComponent(message)}` : ""}`;
