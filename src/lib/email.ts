/**
 * Plain-ASCII email check shared by the cart and the checkout route. Stripe
 * rejects addresses that are not valid ASCII emails (accented letters, a
 * trailing comma, two dots in a row), and a rejected `customer_email` fails the
 * whole Checkout Session, so typos must be caught before they reach Stripe.
 */
const EMAIL_RE = /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

export const isValidEmail = (value: string) => value.length <= 254 && EMAIL_RE.test(value);
