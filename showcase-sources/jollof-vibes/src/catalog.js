export const dishes = [
  {
    id: "chicken",
    name: "The Original",
    category: "Chicken",
    label: "The one that started the craving.",
    price: 85,
    image: "/showcases/jollof-vibes/food/chicken.webp",
    description:
      "Smoky jollof, chargrilled chicken, golden plantain, crunchy slaw and our little pot of shito.",
    colour: "#ffcf55",
  },
  {
    id: "beef",
    name: "The Firecracker",
    category: "Beef",
    label: "Big flavour. Zero shyness.",
    price: 95,
    image: "/showcases/jollof-vibes/food/beef.webp",
    description:
      "Pepper-grilled beef skewers over smoky jollof, with sweet plantain, crunchy slaw and shito.",
    colour: "#f4c2a0",
  },
  {
    id: "veggie",
    name: "Plantain Party",
    category: "Veggie",
    label: "All plants. All personality.",
    price: 70,
    image: "/showcases/jollof-vibes/food/veggie.webp",
    description:
      "Roasted mushrooms, peppers and courgette meet smoky jollof, extra golden plantain, slaw and red pepper sauce.",
    colour: "#dce5b3",
  },
];
export const heats = [
  {
    id: "mild",
    name: "Mild",
    title: "All flavour. Easy on the fire.",
    description: "A gentler pepper finish for a deliciously laid-back plate.",
  },
  {
    id: "medium",
    name: "Medium",
    title: "A happy little kick.",
    description: "A warm pepper finish that lets the smoky jollof shine.",
  },
  {
    id: "hot",
    name: "Extra hot",
    title: "You came for the heat.",
    description: "An extra punch of pepper. Bold, bright and very much awake.",
  },
];
export const extras = [
  { id: "plantain", name: "Extra plantain", price: 10 },
  { id: "sauce", name: "Extra pepper sauce", price: 5 },
];
export const money = (value) =>
  `GH₵${value.toLocaleString("en-GH", { maximumFractionDigits: 0 })}`;
export const getDish = (id) => dishes.find((dish) => dish.id === id);
export const getHeat = (id) => heats.find((heat) => heat.id === id);
export const unitPrice = (row) =>
  getDish(row.dish).price +
  row.extras.reduce(
    (sum, id) => sum + extras.find((extra) => extra.id === id).price,
    0,
  );
export const rowKey = (row) =>
  `${row.dish}:${row.heat}:${[...row.extras].sort().join(",")}`;
export function validateBasket(value) {
  if (!Array.isArray(value)) return [];
  const valid = [];
  for (const row of value.slice(0, 100)) {
    if (
      !row ||
      !getDish(row.dish) ||
      !getHeat(row.heat) ||
      !Number.isInteger(row.quantity) ||
      row.quantity < 1 ||
      row.quantity > 20 ||
      !Array.isArray(row.extras) ||
      row.extras.length > extras.length ||
      row.extras.some((id) => !extras.some((extra) => extra.id === id)) ||
      new Set(row.extras).size !== row.extras.length
    )
      continue;
    const clean = {
      dish: row.dish,
      heat: row.heat,
      quantity: row.quantity,
      extras: [...row.extras].sort(),
    };
    const existing = valid.find((item) => rowKey(item) === rowKey(clean));
    if (existing)
      existing.quantity = Math.min(20, existing.quantity + clean.quantity);
    else valid.push(clean);
  }
  return valid;
}
