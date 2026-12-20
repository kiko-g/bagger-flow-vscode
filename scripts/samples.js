module.exports = {
  "Price.tsx": ["source.tsx", `import { format } from "./money"

type Props = { cents: number; sale?: boolean }

// Discounts apply before rounding
export function Price({ cents, sale }: Props) {
  const total = sale ? cents * 0.85 : cents

  return (
    <span className="font-bold text-sky-400">
      {format(total, "EUR")}
    </span>
  )
}`],
  "query.ts": ["source.ts", `interface Item {
  id: string
  tags: string[]
}

// Return matching items in source order
export async function search(tag: string) {
  const data = await fetch("/api/items")
  if (!data.ok) throw new Error("Offline")

  const items: Item[] = await data.json()
  return items.filter(item =>
    item.tags.includes(tag)
  ).slice(0, 10)
}`],
  "badge.css": ["source.css", `/* Compact price label */
.price[data-sale="true"] {
  --accent: #38bdf8;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--accent);
  transition: opacity 160ms ease;
}

.price:hover {
  opacity: 0.85;
}`],
  "card.html": ["text.html.basic", `<!doctype html>
<html lang="en">
  <title>Featured items</title>
  <body>
    <!-- Product tile -->
    <article data-sku="423">
      <h2>Field Notes</h2>
      <p class="price">€12</p>
      <a href="/cart">Add to cart</a>
    </article>
  </body>
</html>`],
  "theme.json": ["source.json", `{
  "name": "Bagger Flow",
  "type": "dark",
  "semanticHighlighting": true,
  "colors": {
    "editor.background": "#1d2532"
  },
  "editor": {
    "fontSize": 14,
    "rulers": [80, 120],
    "readOnly": false
  }
}`],
  "cart.js": ["source.js", `// Ignore entries without a quantity
export const subtotal = (cart = []) => {
  const sum = cart
    .filter(({ qty }) => qty > 0)
    .reduce((acc, item) => {
      return acc + item.qty * item.price
    }, 0)

  return new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
  }).format(sum)
}`],
  "tile.jsx": ["source.js.jsx", `import { Price } from "./Price"

export function Tile({ item }) {
  // Avoid empty states
  if (!item) return null

  return (
    <article key={item.id}>
      <h2>{item.name}</h2>
      <Price cents={item.cents} sale />
    </article>
  )
}`],
  "banner.scss": ["source.css.scss", `$brand: #60a5fa;
$gap: 0.75rem;

@mixin inset($size) {
  padding: $size * 2;
}

.banner {
  @include inset($gap);
  color: $brand;

  &:hover { opacity: 0.9; }
}`],
  "price.rb": ["source.ruby", `class Price
  attr_reader :cents

  def initialize(cents)
    @cents = cents
  end

  # Round at the end
  def discounted(rate = 0.15)
    total = cents * (1 - rate)
    format("€%.2f", total / 100.0)
  end
end`],
  "price.py": ["source.python", `from dataclasses import dataclass

@dataclass(frozen=True)
class Price:
    cents: int
    currency: str = "EUR"

    # Round at the end
    def discounted(self, rate: float = 0.15):
        total = self.cents * (1 - rate)
        return f"{total / 100:.2f} {self.currency}"`],
  "changes.diff": ["source.diff", `diff --git a/price.ts b/price.ts
--- a/price.ts
+++ b/price.ts
@@ -1,3 +1,3 @@
 export function price(cents: number) {
-  return cents / 10
+  return cents / 100
 }`],
  "build.log": ["text.log", `[debug] Loading pricing rules
[info] Loaded 12 products
[warn] Currency missing, using EUR
[error] Invalid discount
[info] Recovered using base price`],
  "status.ts": ["source.ts", [
    "enum Status { Ready, Waiting }",
    "const state = Status.Ready",
    "",
    "outer: for (const item of items) {",
    "  if (item.price === 0) break outer",
    "  console.log(`Price: ${item.price}`)",
    "}",
  ].join("\n")],
  "Dockerfile": ["source.dockerfile", `# UI preview
FROM node:22
WORKDIR /app
COPY . .
RUN npm ci
ENV NODE_ENV="production"
CMD ["node", "app.js"]`],
}
