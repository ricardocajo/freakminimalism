/** Key of a colour/size in a counted piece's units (Stripe price metadata `stock`). */
export const stockKey = (color: string, size: string) => `${color}|${size}`;
