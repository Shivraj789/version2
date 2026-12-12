# Product Prices Folder

Edit `product-prices/prices.json` to change any product's `mrp`, `sellingPrice`, or `purchasePrice`.

1. Open `product-prices/prices.json`.
2. Find the product by its `PRD-...` ID or `name`.
3. Update `sellingPrice` (and `mrp` if needed) in INR (`₹`).
4. Save the file — the storefront, cart, Razorpay checkout total, and Supabase database automatically pick up the updated price.

You can also add products and update prices anytime from the `/admin` portal, which keeps `product-prices/prices.json` and Supabase in sync.
