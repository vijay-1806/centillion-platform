import { test, expect } from "@playwright/test";

for (const width of [375, 768, 1024, 1280, 1440]) {
  test("light monochrome layout and interactions at " + width, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (["error", "warning"].includes(m.type())) errors.push(m.text());
    });

    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    // Hero display title, canvas fallback, and /videos/centillion-hero-architecture.mp4 source
    const displayTitle = page.locator("h1.hero-display-title");
    await expect(displayTitle).toBeVisible();
    await expect(displayTitle).toHaveText("CENTILLION");
    await expect(page.locator("#top canvas.hero-canvas")).toBeVisible();

    // Zero horizontal overflow
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);

    // Big bar CENTILLION fits cleanly inside viewport
    const titleBox = await displayTitle.boundingBox();
    expect(titleBox).not.toBeNull();
    expect(titleBox!.x).toBeGreaterThanOrEqual(0);
    expect(titleBox!.x + titleBox!.width).toBeLessThanOrEqual(width + 1);

    // Verify strictly white / warm-paper backgrounds & black text across every section
    const themeCheck = await page.evaluate(() => {
      const allowedBg = new Set([
        "rgb(255, 255, 255)",
        "rgb(243, 244, 237)",
        "rgb(233, 233, 226)",
      ]);
      const els = Array.from(
        document.querySelectorAll("main > section, footer"),
      );
      return els.map((el) => {
        const cs = getComputedStyle(el);
        return {
          id: el.id || el.tagName.toLowerCase(),
          bg: cs.backgroundColor,
          color: cs.color,
          validBg: allowedBg.has(cs.backgroundColor),
          validColor: cs.color === "rgb(8, 10, 9)",
        };
      });
    });
    for (const item of themeCheck) {
      expect(item.validBg).toBe(true);
      expect(item.validColor).toBe(true);
    }

    // Mobile drawer navigation on narrow viewports
    if (width <= 820) {
      await page.locator("button.menu-btn").click();
      await expect(page.locator(".mobile-drawer")).toBeVisible();
      await page.locator(".mobile-drawer a").first().click();
      await expect(page.locator(".mobile-drawer")).toBeHidden();
    }

    // Offerings 4 cells + verbatim intro
    await page.locator("#offerings").scrollIntoViewIfNeeded();
    await expect(page.locator(".offering-cell")).toHaveCount(4);
    await expect(page.locator("#offerings")).toContainText(
      "We help organizations move from ambition to execution.",
    );
    await expect(page.locator(".offering-cell").last()).toHaveCSS(
      "opacity",
      "1",
    );

    // Pharma, BFSI, SAP/ERP, and 3-column Stack Index
    await expect(page.locator("#pharma")).toContainText(
      "38% faster patient cohort stratification",
    );
    await expect(page.locator("#bfsi")).toContainText(
      "Sub-50ms scoring, 44% fewer false positives",
    );
    await expect(page.locator("#architecture")).toContainText(
      "SAP S/4HANA Real-Time CDC & Ontology Sync",
    );
    await page.locator("#stack").scrollIntoViewIfNeeded();
    await expect(page.locator(".stack-col")).toHaveCount(3);
    await expect(page.locator(".stack-col").last()).toHaveCSS("opacity", "1");

    // Advisory 3 qualification columns & 4 rows
    await page.locator("#advisory").scrollIntoViewIfNeeded();
    await expect(page.locator(".qual-col")).toHaveCount(3);
    await expect(page.locator(".advisory-row")).toHaveCount(4);
    await expect(page.locator(".advisory-row").last()).toHaveCSS(
      "opacity",
      "1",
    );

    // White Contact Band & inline assessment drawer
    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(page.locator("#contact")).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
    await expect(page.locator("#contact")).toHaveCSS(
      "color",
      "rgb(8, 10, 9)",
    );
    await expect(page.locator("#contact h2")).toContainText(
      "INITIATE CENTILLION ENGAGEMENT",
    );

    await page
      .getByRole("button", { name: "Request Advisory Assessment" })
      .click();
    await expect(page.locator("#assessment-drawer")).toBeVisible();

    await page.locator("form button.submit-btn").click();
    await expect(page.locator("#emailError")).toBeVisible();

    await page.fill("#name", "Test User");
    await page.fill("#email", "test@centillionlabs.com");
    await page.fill("#company", "Example Corp");
    await page.selectOption("#industry", "BFSI");
    await page.fill("#decision", "Unify core banking ledgers with Foundry");
    await page.locator("form button.submit-btn").click();
    await expect(page.getByRole("status")).toContainText("validated");

    expect(errors).toEqual([]);
  });
}

test("reduced motion renders static SVG blueprint without video or canvas", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#top video, #top canvas")).toHaveCount(0);
  await expect(page.locator("#top svg.hero-static-blueprint")).toBeVisible();
});

test("reject invalid discovery requests and honeypot", async ({ request }) => {
  for (const data of [
    {},
    {
      name: "Test",
      email: "test@example.com",
      company: "Example",
      industry: "BFSI",
      decision: "Review credit decisions",
      website: "spam",
    },
  ]) {
    expect((await request.post("/api/discovery", { data })).status()).toBe(400);
  }
});
