import { createTheme, type MantineColorsTuple } from "@mantine/core";

const brand: MantineColorsTuple = [
  "#e6f2f1",
  "#cce5e3",
  "#b3d9d6",
  "#99ccc8",
  "#80bfbb",
  "#66b3ad",
  "#4da6a0",
  "#339993",
  "#00857e",
  "#006e68",
];

export const theme = createTheme({
  primaryColor: "brand",
  colors: { brand },
  fontFamily: '"Noto Sans KR", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: {
    fontFamily: '"Noto Serif KR", Georgia, serif',
  },
  defaultRadius: "md",
});
