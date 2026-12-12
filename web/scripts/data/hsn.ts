export interface TaxClass {
  hsnCode: string;
  gstRate: number;
}

const LED_TABLE_LAMP: TaxClass = { hsnCode: "940521", gstRate: 18 };
const LED_WALL_LAMP: TaxClass = { hsnCode: "940511", gstRate: 18 };
const CANDLE: TaxClass = { hsnCode: "340600", gstRate: 5 };
const BOARD_GAME: TaxClass = { hsnCode: "950490", gstRate: 5 };
const TOY: TaxClass = { hsnCode: "950300", gstRate: 5 };
const ORNAMENT: TaxClass = { hsnCode: "392640", gstRate: 18 };
const DESK_SUPPLY: TaxClass = { hsnCode: "392610", gstRate: 18 };
const HOUSEHOLD: TaxClass = { hsnCode: "392490", gstRate: 18 };
const PLASTIC_ARTICLE: TaxClass = { hsnCode: "392690", gstRate: 18 };
const PLASTIC_FURNITURE: TaxClass = { hsnCode: "940370", gstRate: 18 };

export const HANDLE_RULES: readonly (readonly [RegExp, TaxClass])[] = [
  [/wall-lamp/, LED_WALL_LAMP],
  [/chess|four-in-a-row|balance-table-game/, BOARD_GAME],
  [/pen-holder|pencil-case|desk-organi[sz]er|organiser-pen/, DESK_SUPPLY],
  [/vase(?!.*coaster)/, ORNAMENT],
  [/magnetic-fridge-calendar/, PLASTIC_ARTICLE],
];

export const CATEGORY_RULES: readonly (readonly [string, TaxClass])[] = [
  ["lamps", LED_TABLE_LAMP],
  ["candles", CANDLE],
  ["games-toys", TOY],
  ["keychains", PLASTIC_ARTICLE],
  ["jewelry-boxes", PLASTIC_ARTICLE],
  ["coasters", HOUSEHOLD],
  ["incense-holders", ORNAMENT],
  ["piggy-banks", ORNAMENT],
  ["fridge-magnets", ORNAMENT],
  ["pet-furniture", PLASTIC_FURNITURE],
  ["planters-vases", PLASTIC_ARTICLE],
  ["photo-frames", PLASTIC_ARTICLE],
  ["gadget-stands", PLASTIC_ARTICLE],
  ["wall-decor", ORNAMENT],
  ["sculptures-figurines", ORNAMENT],
  ["storage-organizers", HOUSEHOLD],
];
