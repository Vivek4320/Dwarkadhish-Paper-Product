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
  PRODUCT_LABEL_PATH,
  TEMPLATE_ART,
  WARRIOR_LOGO_PATH,
} from "../lib/templates.ts";
import { DEFAULT_DESIGN, sanitizeDesign } from "../lib/cart-design.ts";
import { buildPdfFromJpeg } from "../lib/pdf-export.ts";

test("all active and legacy templates have existing image and overlay assets", () => {
  const publicDir = path.join(process.cwd(), "public");
  assert.ok(fs.existsSync(path.join(publicDir, WARRIOR_LOGO_PATH)));
  assert.ok(fs.existsSync(path.join(publicDir, PRODUCT_LABEL_PATH)));
  assert.equal(BOOK_TEMPLATES.length, 12);
  assert.ok(
    BOOK_TEMPLATES.every(
      (template) => !/^Template \d+$/i.test(template.name),
    ),
    "Template names must not be generic numbered labels",
  );

  for (const template of Object.values(TEMPLATE_ART)) {
    assert.ok(
      fs.existsSync(path.join(publicDir, template.image)),
      `Missing base image for template ${template.id}: ${template.image}`,
    );
    assert.ok(
      fs.existsSync(path.join(publicDir, template.overlay)),
      `Missing overlay image for template ${template.id}: ${template.overlay}`,
    );
    assert.ok(template.spine.start > 40 && template.spine.start < 50);
    assert.ok(template.spine.end > 50 && template.spine.end < 60);
    assert.ok(template.safeArea.top >= 10 && template.safeArea.top <= 35);
    assert.ok(template.safeArea.bottom >= 15 && template.safeArea.bottom <= 35);
  }
});

test("branding boxes stay within back and front cover bounds", () => {
  for (const template of BOOK_TEMPLATES) {
    const { label, logo } = getBrandingBoxes(template.spine.start);
    const backEdge = (template.spine.start / 100) * CANVAS_WIDTH;
    const frontStart = (template.spine.end / 100) * CANVAS_WIDTH;

    assert.ok(label.x >= 0);
    assert.ok(label.x + label.width <= backEdge);
    assert.ok(label.y + label.height <= CANVAS_HEIGHT);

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
  const template = getTemplate("15");
  const slot = getPhotoSlotRect(template, "back", "cover");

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
    frontPhotoFit: "contain",
    backPhotoFit: "invalid",
    frontZoom: 4,
    backZoom: 0.1,
    frontPhotoPosition: { x: 120, y: -10 },
  });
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
