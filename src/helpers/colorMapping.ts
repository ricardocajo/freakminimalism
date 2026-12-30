interface ColorMapping {
  [key: string]: string;
}

export const colorMapping: ColorMapping = {
  Black: "#000",
  White: "#fff",
  Blue: "rgb(67, 77, 88)",
  "Mid-blue": "rgb(77, 107, 135)",
  "Dark-brown": "rgb(71, 60, 52)",
  "Light-blue": "rgb(170, 182, 187)",
  Grey: "#808080",
  "Navy-blue": "rgb(10, 8, 21)",
  "Dark Grey": "rgb(63, 63, 63)",
  "Dark Green": "#17303a",
  // Two-tone (cap with a white mesh back): half and half.
  "Black/White": "linear-gradient(135deg, #000 50%, #fff 50%)",
  "Black and White": "linear-gradient(135deg, #000 50%, #fff 50%)",
};
