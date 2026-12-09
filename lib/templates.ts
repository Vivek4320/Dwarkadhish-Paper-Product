/** Template artwork + where the spine sits (percent of the full wrap-around). */
export const TEMPLATE_ART: Record<
  string,
  { image: string; overlay: string; spine: { start: number; end: number } }
> = {
  "1": {
    image: "/Templates/Template-1.png",
    overlay: "/Templates/Template-1-overlay.png",
    spine: { start: 47.1, end: 52.8 },
  },
  "2": {
    image: "/Templates/Template-2.png",
    overlay: "/Templates/Template-2-overlay.png",
    spine: { start: 48.0, end: 51.8 },
  },
  "5": {
    image: "/Templates/Template-5.png",
    overlay: "/Templates/Template-5.png",
    spine: { start: 48.5, end: 51.5 },
  },
  "6": {
    image: "/Templates/Template-6.png",
    overlay: "/Templates/Template-6.png",
    spine: { start: 48.5, end: 51.5 },
  },
  "7": {
    image: "/Templates/Template-7.png",
    overlay: "/Templates/Template-7.png",
    spine: { start: 48.5, end: 51.5 },
  },
  "9": {
    image: "/Templates/Template-9.png",
    overlay: "/Templates/Template-9.png",
    spine: { start: 48.5, end: 51.5 },
  },
};
