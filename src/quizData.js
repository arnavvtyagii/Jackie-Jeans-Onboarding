export const BRANDS = [
  "Levi's", "Wrangler", "Lee", "Gap", "H&M", "Zara", "Mango", "Uniqlo",
  "Calvin Klein", "Tommy Hilfiger", "Diesel", "Pepe Jeans", "Spykar",
  "Flying Machine", "Numero Uno", "Jack & Jones", "Only", "Vero Moda",
  "American Eagle", "Abercrombie & Fitch"
];

export const HEIGHTS = [];
for (let ft = 4; ft <= 6; ft++) {
  const maxIn = ft === 4 ? 10 : ft === 6 ? 2 : 11;
  const minIn = ft === 4 ? 10 : 0;
  for (let inch = minIn; inch <= maxIn; inch++) {
    HEIGHTS.push(`${ft}'${inch}"`);
  }
}

export const WAIST_SIZES = [];
for (let i = 24; i <= 52; i++) WAIST_SIZES.push(`${i}"`);

export const HIP_SIZES = [];
for (let i = 32; i <= 60; i++) HIP_SIZES.push(`${i}"`);

export const JEAN_SIZES = [
  "24", "25", "26", "27", "28", "29", "30", "31", "32", "33",
  "34", "36", "38", "40", "42", "XS", "S", "M", "L", "XL", "XXL"
];

export const QUESTIONS = [
  {
    id: "height",
    number: 1,
    text: "What is your height?",
    voiceText: "First, what's your height?",
    type: "dropdown",
    options: HEIGHTS,
    required: true,
  },
  {
    id: "weight",
    number: 2,
    text: "What is your weight?",
    voiceText: "What's your weight? You can skip this if you'd prefer.",
    type: "number",
    unit: "kg",
    required: false,
    skippable: true,
  },
  {
    id: "waist",
    number: 3,
    text: "Waist measurement",
    voiceText: "What's your waist measurement at the narrowest point, in inches?",
    subtitle: "At the narrowest point, in inches",
    type: "dropdown",
    options: WAIST_SIZES,
    required: true,
  },
  {
    id: "hip",
    number: 4,
    text: "Hip measurement",
    voiceText: "And your hip measurement at the fullest point, in inches?",
    subtitle: "At the fullest point, in inches",
    type: "dropdown",
    options: HIP_SIZES,
    required: true,
  },
  {
    id: "waistFit",
    number: 5,
    text: "How do you like jeans to fit at the waist?",
    voiceText: "How do you like your jeans to fit at the waist — snug, slightly relaxed, or relaxed?",
    type: "choice",
    options: ["Snug", "Slightly relaxed", "Relaxed"],
    required: true,
  },
  {
    id: "rise",
    number: 6,
    text: "Where should the waistband sit?",
    voiceText: "Where should the waistband sit — high rise, mid rise, or low rise?",
    type: "choice",
    options: ["High rise", "Mid rise", "Low rise"],
    required: true,
  },
  {
    id: "thighFit",
    number: 7,
    text: "How should jeans fit through the thighs?",
    voiceText: "How should the jeans fit through the thighs — fitted, relaxed, or loose?",
    type: "choice",
    options: ["Fitted", "Relaxed", "Loose"],
    required: true,
  },
  {
    id: "brands",
    number: 8,
    text: "Which denim brands have you bought before?",
    voiceText: "Which denim brands have you bought before? I'll read some out — just say the ones that apply.",
    type: "multiselect",
    options: BRANDS,
    required: false,
    skippable: true,
  },
  {
    id: "brandSizes",
    number: 9,
    text: "What size did you buy in those brands?",
    voiceText: "Great. For each brand you mentioned, what size did you usually buy?",
    type: "brandsizes",
    required: false,
    dependsOn: "brands",
  },
  {
    id: "frustration",
    number: 10,
    text: "Biggest fit frustration when buying jeans?",
    voiceText: "Last one — what's your biggest frustration when buying jeans?",
    type: "choice",
    options: ["Waist gap", "Hip tightness", "Wrong length", "Thigh fit", "Rise", "Other"],
    required: true,
  },
];
