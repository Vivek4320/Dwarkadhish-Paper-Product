import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  BOOK_TEMPLATES,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  computePhotoPlacement,
  getBrandingBoxes,
  getPhotoSlotRect,
  getTemplate,
  isValidTemplateId,
  PRODUCT_LABEL_ASPECT,
  PRODUCT_LABEL_PATH,
  TEMPLATE_ART,
  WARRIOR_LOGO_PATH,
} from "../lib/templates.ts";
import { DEFAULT_DESIGN, sanitizeDesign } from "../lib/cart-design.ts";
import {
  buildPdfFromJpeg,
  COVER_HEIGHT_PX_300DPI,
  COVER_WIDTH_PX_300DPI,
  PRINT_DPI,
  setJpegDpi,
  SPREAD_HEIGHT_PX_300DPI,
  SPREAD_WIDTH_PX_300DPI,
} from "../lib/pdf-export.ts";

function existsCaseSensitive(baseDir: string, relPath: string) {
  const parts = relPath.replace(/^\/+/, "").split("/");
  let curr = baseDir;
  for (const part of parts) {
    if (!fs.existsSync(curr)) return false;
    const entries = fs.readdirSync(curr);
    if (!entries.includes(part)) return false;
    curr = path.join(curr, part);
  }
  return true;
}

test("all active classic, nature, and birthday templates have existing assets", () => {
  const publicDir = path.join(process.cwd(), "public");
  assert.ok(existsCaseSensitive(publicDir, WARRIOR_LOGO_PATH));
  assert.ok(existsCaseSensitive(publicDir, PRODUCT_LABEL_PATH));
  assert.equal(BOOK_TEMPLATES.length, 14);
  assert.ok(
    BOOK_TEMPLATES.every((template) => !/^Template \d+$/i.test(template.name)),
    "Template names must not be generic numbered labels",
  );

  for (const template of Object.values(TEMPLATE_ART)) {
    assert.ok(
      existsCaseSensitive(publicDir, template.image),
      `Missing base image for template ${template.id}: ${template.image}`,
    );
    assert.ok(
      existsCaseSensitive(publicDir, template.overlay),
      `Missing overlay image for template ${template.id}: ${template.overlay}`,
    );
    assert.ok(template.spine.start > 40 && template.spine.start < 50);
    assert.ok(template.spine.end > 50 && template.spine.end < 60);
    assert.ok(template.safeArea.top >= 10 && template.safeArea.top <= 35);
    assert.ok(template.safeArea.bottom >= 15 && template.safeArea.bottom <= 35);
  }

  for (const id of ["1", "nature-1", "bday-1", "bday-6"]) {
    assert.ok(isValidTemplateId(id), `Expected template ${id} to be valid`);
  }
});

test("branding boxes span full back-cover bottom width and stay in bounds", () => {
  for (const template of Object.values(TEMPLATE_ART)) {
    const { label, logo } = getBrandingBoxes(template.spine.start);
    const backEdge = (template.spine.start / 100) * CANVAS_WIDTH;
    const frontStart = (template.spine.end / 100) * CANVAS_WIDTH;

    assert.equal(label.x, 0);
    assert.ok(Math.abs(label.width - backEdge) < 0.01);
    assert.ok(
      Math.abs(label.width / label.height - PRODUCT_LABEL_ASPECT) < 0.01,
    );
    assert.ok(Math.abs(label.y + label.height - CANVAS_HEIGHT) < 0.01);

    assert.ok(logo.x >= frontStart);
    assert.ok(logo.x + logo.width <= CANVAS_WIDTH);
    assert.ok(logo.y >= 0);
  }
});

test("auto-fit placement keeps wide and tall photos fully inside the safe slot", () => {
  const template = getTemplate("14");
  const slot = getPhotoSlotRect(template, "front", "contain");

  // Wide landscape photo (16:9)
  const wide = computePhotoPlacement(
    slot,
    { width: 1600, height: 900 },
    "contain",
    1,
    { x: 50, y: 50 },
  );
  assert.ok(wide.width <= slot.width + 0.01);
  assert.ok(wide.height <= slot.height + 0.01);
  assert.ok(wide.x >= slot.x - 0.01);
  assert.ok(wide.y >= slot.y - 0.01);
  assert.ok(Math.abs(wide.width / wide.height - 16 / 9) < 0.001);

  // Tall portrait photo (9:16)
  const tall = computePhotoPlacement(
    slot,
    { width: 900, height: 1600 },
    "contain",
    1,
    { x: 50, y: 50 },
  );
  assert.ok(tall.width <= slot.width + 0.01);
  assert.ok(tall.height <= slot.height + 0.01);
  assert.ok(Math.abs(tall.width / tall.height - 9 / 16) < 0.001);
});

test("cover placement fills the entire cover slot without white gaps", () => {
  const template = getTemplate("bday-1");
  const slot = getPhotoSlotRect(template, "front", "cover");

  // Wide landscape photo (16:9)
  const wide = computePhotoPlacement(
    slot,
    { width: 1600, height: 900 },
    "cover",
    1,
    { x: 50, y: 50 },
  );
  assert.ok(wide.width >= slot.width - 0.01);
  assert.ok(wide.height >= slot.height - 0.01);
  assert.ok(wide.x <= slot.x + 0.01);
  assert.ok(wide.y <= slot.y + 0.01);

  // Tall portrait photo (9:16)
  const tall = computePhotoPlacement(
    slot,
    { width: 900, height: 1600 },
    "cover",
    1,
    { x: 50, y: 50 },
  );
  assert.ok(tall.width >= slot.width - 0.01);
  assert.ok(tall.height >= slot.height - 0.01);
  assert.ok(tall.x <= slot.x + 0.01);
  assert.ok(tall.y <= slot.y + 0.01);
});

test("sanitizeDesign preserves fit mode, photo position, and clamps zoom", () => {
  const clean = sanitizeDesign({
    category: "birthday",
    frontPhotoFit: "contain",
    backPhotoFit: "invalid",
    frontZoom: 4,
    backZoom: 0.1,
    frontPhotoPosition: { x: 120, y: -10 },
  });
  assert.equal(clean.category, "birthday");
  assert.equal(clean.frontPhotoFit, "contain");
  assert.equal(clean.backPhotoFit, DEFAULT_DESIGN.backPhotoFit);
  assert.equal(clean.frontZoom, 2.5);
  assert.equal(clean.backZoom, 0.5);
  assert.deepEqual(clean.frontPhotoPosition, { x: 100, y: 0 });
});

test("buildPdfFromJpeg emits a valid PDF 1.4 structure with xref and EOF", async () => {
  const fakeJpeg = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9,
  ]);
  const blob = buildPdfFromJpeg(fakeJpeg, 2880, 2000);
  const text = await blob.text();
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.includes("/MediaBox [0 0 841.89 584.65]"));
  assert.ok(text.includes("/Width 2880 /Height 2000"));
  assert.ok(text.includes("xref\n0 6\n"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});

test("300 DPI print dimensions match 29.5 x 21.5 cm landscape and setJpegDpi writes APP0 DPI", () => {
  assert.equal(COVER_WIDTH_PX_300DPI, 2539);
  assert.equal(COVER_HEIGHT_PX_300DPI, 3484);
  assert.equal(SPREAD_WIDTH_PX_300DPI, 3484);
  assert.equal(SPREAD_HEIGHT_PX_300DPI, 2539);

  // JPEG with existing JFIF APP0 header (72 DPI initially)
  const jfifJpeg = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xd9,
  ]);
  const updated = setJpegDpi(jfifJpeg, PRINT_DPI);
  assert.equal(updated[13], 1); // inches
  assert.equal((updated[14] << 8) | updated[15], 300);
  assert.equal((updated[16] << 8) | updated[17], 300);

  // JPEG without APP0 header gets one spliced after SOI
  const rawJpeg = new Uint8Array([
    0xff, 0xd8, 0xff, 0xda, 0x00, 0x02, 0xff, 0xd9,
  ]);
  const spliced = setJpegDpi(rawJpeg, PRINT_DPI);
  assert.equal(spliced[2], 0xff);
  assert.equal(spliced[3], 0xe0);
  assert.equal((spliced[14] << 8) | spliced[15], 300);
  assert.equal((spliced[16] << 8) | spliced[17], 300);
});
