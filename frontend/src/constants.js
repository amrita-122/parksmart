// Display-only rate. The server computes the real price when a reservation is made.
export const PRICE_PER_HOUR = 5;

export const formatRate = () => `$${PRICE_PER_HOUR}/hr`;
