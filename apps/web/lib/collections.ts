import type { Product } from "../../../packages/shared";

type Collection = { title: string; intro: string; copy: [string, string, string]; matches: (product: Product) => boolean };

export const collections: Record<string, Collection> = {
  paisley: {
    title: "Paisley Ties in Pakistan",
    intro: "Curved motifs, layered colour and a little movement at the collar.",
    copy: [
      "Paisley is a pattern with a recognisable curved shape, but no two ties in this collection tell quite the same story. Some designs are closely packed; others leave room for a single motif to stand out. Look at each listing to see the actual colours, scale and condition of the tie available now. A sold piece remains visible as a reference, while the current stock is marked clearly.",
      "If you are choosing a paisley tie for a wedding, begin with the shirt and jacket you plan to wear. A quieter shirt gives a detailed pattern space to breathe. For a smaller gathering or an everyday outfit, a paisley can bring warmth to a plain jacket without making the whole look formal. Compare the photographs rather than relying on a colour name alone, because every screen shows shades a little differently.",
      "Almost Formal selects individual ties in Lahore and delivers across Pakistan. Each product page gives the price, available measurements and condition notes for that particular piece. Cash on delivery is available, and the final delivery amount appears before you place an order. If a tie has already sold, explore another motif below instead of waiting for a copy we cannot promise.",
    ],
    matches: (p) => p.pattern.toLowerCase() === "paisley",
  },
  striped: {
    title: "Striped Ties in Pakistan",
    intro: "A familiar line can still make a look entirely your own.",
    copy: [
      "A striped tie is a straightforward way to add direction to an outfit. The angle, width and spacing of the stripes can make one piece feel quiet and another feel bold. This collection gathers ties recorded as striped in the Almost Formal catalogue. Browse their actual photographs to compare them, and read the condition notes before deciding which one belongs in your wardrobe.",
      "For an office outfit, try a stripe against a plain or lightly textured shirt. A wider stripe can carry a little more presence, while a finer repeat often works when the rest of your clothes already have detail. You can also wear a stripe to a dinner or celebration; the occasion depends on how you put the full outfit together. There is no fixed uniform here.",
      "Every Almost Formal listing is for the individual tie pictured, selected in Lahore and available for delivery across Pakistan. Measurements are shown where they have been recorded, and fabric is named only when verified. Sold ties stay on the site so you can see what was in the collection, but the Add to Bag button is disabled for them. The live price and shipping total appear before checkout.",
    ],
    matches: (p) => p.pattern.toLowerCase() === "striped",
  },
  floral: {
    title: "Floral Ties in Pakistan",
    intro: "Florals with character, from subtle repeats to expressive colour.",
    copy: [
      "Floral ties can bring softness and personality to a shirt and jacket. The word floral covers many different looks, so the photos matter more than a label: one piece may have a tiny repeat, while another may use large shapes and stronger contrast. This page shows products entered as floral in our catalogue, with the exact tie, price and stock displayed on each card.",
      "A floral can suit a daytime wedding, a dinner or a gift for someone who enjoys colour. Choose a shirt that leaves the pattern enough space, then look for a shade in the tie that connects with your jacket or accessories. You need not match every colour exactly. The best combination is often one that feels considered without looking arranged down to the last detail.",
      "Almost Formal is based in Lahore and sends orders across Pakistan. We inspect and photograph individual ties and describe their condition openly. A one-of-one tie cannot be restocked in identical form; when it sells, its page remains visible with a Sold label. Cash on delivery is available, and you can review delivery charges at checkout before placing your order.",
    ],
    matches: (p) => p.pattern.toLowerCase() === "floral",
  },
  geometric: {
    title: "Geometric Ties in Pakistan",
    intro: "Shape, rhythm and contrast in a small but noticeable detail.",
    copy: [
      "Geometric ties use repeated shapes to create rhythm. The pattern can be sharp and orderly or small and intricate, depending on the tie. This collection uses the pattern recorded for each Almost Formal product, and every card links to photographs of the actual piece. You can inspect the colour, condition and available measurements on its product page before adding it to your bag.",
      "A geometric design can add structure to a plain shirt, especially when you want an outfit to feel finished without a loud print. For work, consider the distance between shapes and the contrast in the colours; a closer repeat usually reads differently from a large motif. For a more expressive look, let the tie be the detail that draws the eye and keep nearby patterns simple.",
      "These are individual finds chosen in Lahore, with delivery across Pakistan. Each piece has its own price and stock status. We leave sold pieces visible because they can help you identify a look you like, although they can no longer be ordered. Cash on delivery is available, and delivery charges are shown before you confirm checkout.",
    ],
    matches: (p) => p.pattern.toLowerCase() === "geometric",
  },
  burgundy: {
    title: "Burgundy Ties in Pakistan",
    intro: "A deep red note that can anchor a simple outfit.",
    copy: [
      "Burgundy is useful when you want colour without an especially bright finish. This page collects ties whose catalogue colour or product name actually identifies burgundy, rather than assigning the shade to every red tie. Look closely at each photograph: lighting and screens can change how a deep red appears. The product page shows the individual tie and its condition notes.",
      "A burgundy tie can sit comfortably with a pale shirt, a dark jacket or a neutral waistcoat. It can also work for a wedding guest who wants a richer colour while keeping the rest of the outfit simple. Pattern changes the feel: a small repeat reads differently from a sweeping motif. Choose according to the clothes you will wear, not only the colour name.",
      "Almost Formal selects one-of-one ties in Lahore and delivers across Pakistan. The price, available measurements and stock shown belong to the piece pictured. Sold ties remain on the site for reference with ordering disabled, because an identical replacement is not guaranteed. Cash on delivery is available; the delivery amount and full total are shown before you submit an order.",
    ],
    matches: (p) => /burgundy/i.test(`${p.color} ${p.title}`),
  },
  navy: {
    title: "Navy Ties in Pakistan",
    intro: "A deep blue detail with room for personality.",
    copy: [
      "Navy can be a calm starting point for an outfit, but pattern and texture still make every tie distinct. This collection includes products identified as navy in their catalogue colour or actual product title. It does not assume that every blue tie is navy. Compare the photographs in the listings to understand the tone, pattern and condition of the piece you are considering.",
      "A navy tie can work with a light shirt for the office, or with a different jacket and pocket detail for a celebration. When a pattern is already busy, let it be the main accent. A simple design gives more room to play with the shirt. These are ideas to help you choose, not rules that limit how you dress.",
      "The ties shown here are individual Almost Formal finds chosen in Lahore. Each product page shows its own price, stock and available measurements, along with notes about condition. We keep sold pieces visible so you can see their design, but they cannot be added to a bag. Orders can be delivered across Pakistan, with cash on delivery available and shipping shown at checkout.",
    ],
    matches: (p) => /navy/i.test(`${p.color} ${p.title}`),
  },
  "wedding-ties": {
    title: "Wedding Ties in Pakistan",
    intro: "A considered finishing touch for a day worth remembering.",
    copy: [
      "A wedding tie can help define the mood of an outfit without asking to be the whole story. This collection brings together the paisley and floral patterns in our catalogue as styling ideas for weddings. It is not a claim that a piece was made for a particular ceremony. Browse the real photographs and choose a tie that works with your shirt, jacket and the setting of the event.",
      "For a groom, a richer pattern can add detail to a simple suit. A groomsman may prefer a shared colour family while choosing an individual motif; guests can keep things easy with a tie that complements rather than copies the wedding party. Consider daylight, evening light and the colours around you, then decide how much contrast you want at the collar.",
      "Almost Formal is based in Lahore and delivers across Pakistan. Each tie is a one-of-one piece with its own condition notes, price and stock status. Sold ties remain visible but cannot be ordered. Cash on delivery is available, and delivery charges are displayed before checkout. If timing matters for your event, ask us about dispatch before placing an order.",
    ],
    matches: (p) => ["paisley", "floral"].includes(p.pattern.toLowerCase()),
  },
  "office-ties": {
    title: "Office Ties in Pakistan",
    intro: "Clear details for the workday and whatever follows it.",
    copy: [
      "An office tie does not have to look like every other office tie. Here we gather striped, geometric and solid patterns from the Almost Formal catalogue as options for a workday outfit. The collection is based on recorded pattern data; a product's photographs and condition notes remain the best way to judge the individual piece. Look for a colour that works with shirts you already own.",
      "A stripe can bring direction to a plain shirt, a small geometric repeat can add interest from close up, and a solid tie can leave room for a more textured jacket. The same piece may also work after hours with a change of shirt or shoes. Think about the impression you want to make and how comfortable you feel wearing the pattern.",
      "These ties are selected one by one in Lahore and shipped across Pakistan. Product pages show their actual price, stock and available measurements. When a piece sells, it stays visible with ordering disabled; another identical copy may not exist. Cash on delivery is available, and the full delivery charge is shown before you place an order.",
    ],
    matches: (p) => ["striped", "geometric", "solid"].includes(p.pattern.toLowerCase()),
  },
};
