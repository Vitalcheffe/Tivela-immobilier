/**
 * Public rent catalogue.
 * listing_intent = 'rent' exists on rows and in import, but the public
 * collection, buyer workspace and map sale path do not publish rent stock.
 * Keep Louer / Rent / إيجار closed until a real rent inventory is live.
 */
export const RENT_STOCK_PATH_OPEN = false;

export function rentStockPathOpen(): boolean {
  return RENT_STOCK_PATH_OPEN;
}
