import { test, expect } from "@playwright/test";

test("data, mobile and AI showcases connect to the matching project enquiry", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page
    .locator(".ax-industry-tabs")
    .getByRole("button", { name: "Aluminium", exact: true })
    .click();
  await expect(page.locator(".ax-industry-copy")).toContainText(
    "AKORA Aluminium",
  );
  await page
    .locator(".ax-industry-tabs")
    .getByRole("button", { name: "Manufacturing", exact: true })
    .click();
  await expect(page.locator(".ax-industry-copy")).toContainText(
    "AXIS Plant Operations",
  );
  const dashboard = page.locator(".ax-dashboard");
  await page
    .getByText("Try an interactive analytics prototype", { exact: true })
    .click();
  await dashboard.getByRole("button", { name: "90 days" }).click();
  await expect(dashboard.locator(".ax-metrics")).toContainText("GH₵246,180");
  await dashboard.getByRole("button", { name: "View sample insight" }).click();
  await expect(dashboard.getByRole("status")).toContainText(
    "synthetic dataset",
  );
  await dashboard
    .getByRole("button", { name: "Model health", exact: true })
    .click();
  await expect(dashboard.locator(".ax-metrics")).toContainText(
    "Validation error",
  );
  const phone = page.locator(".ax-phone");
  await phone.getByRole("button", { name: "Fitness", exact: true }).click();
  await phone.getByRole("button", { name: "Try a sample booking" }).click();
  await phone.getByRole("button", { name: "Bookings", exact: true }).click();
  await expect(phone.locator(".ax-booking-card")).toContainText("Fitness");
  const ai = page.locator(".ax-ai-window");
  await ai.getByRole("button", { name: "Returns", exact: true }).click();
  await expect(ai.locator(".ax-ai-response")).toContainText("within 14 days");
  await ai
    .getByRole("button", { name: "Sample returns policy · Section 1" })
    .click();
  await expect(ai.locator(".ax-ai-source-text")).toContainText(
    "not a live model response",
  );
  await page.getByRole("link", { name: "Explore your AI idea" }).click();
  await expect(
    page.getByRole("combobox", { name: "What are we building?" }),
  ).toHaveValue("AI-powered software");
  await page
    .getByRole("textbox", { name: "Your name", exact: true })
    .fill("Sample Client");
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill("test@example.com");
  await page
    .getByRole("textbox", { name: "Business or brand name" })
    .fill("Example business");
  await page
    .getByRole("textbox", { name: "What do you have in mind?" })
    .fill("An assistant for our sample knowledge base and support workflow.");
  await page.getByRole("button", { name: "Prepare my project brief" }).click();
  await expect(page.locator(".af-brief-review pre")).toContainText(
    "Service: AI-powered software",
  );
  expect(errors).toEqual([]);
});

test("3D motion can pause and all cinematic chapters remain reachable", async ({
  page,
}) => {
  await page.goto("/");
  const canvas = page.locator(".ax-sculpture canvas");
  await expect(page.locator(".ax-sculpture")).toHaveClass(/is-ready/);
  const first = await canvas.screenshot();
  await page.waitForTimeout(250);
  expect((await canvas.screenshot()).equals(first)).toBeFalsy();
  await page.getByRole("button", { name: "Pause preview motion" }).click();
  await expect(page.locator(".ax-home")).toHaveClass(/ax-still/);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const paused = await canvas.screenshot();
  await page.waitForTimeout(250);
  expect((await canvas.screenshot()).equals(paused)).toBeTruthy();
  await page.getByRole("button", { name: "Play preview motion" }).click();
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.locator(".ax-world-controls").scrollIntoViewIfNeeded();
  for (const name of ["OFFSCRIPT", "Lincoln Hotel", "Jollof Vibes"]) {
    await page.getByRole("button", { name: `View ${name} chapter` }).click();
    const chapter = page.locator(".ax-world").filter({
      has: page.locator(".ax-world-bottom strong", { hasText: name }),
    });
    await expect(chapter).not.toHaveAttribute("inert");
    await expect
      .poll(async () => Math.abs((await chapter.boundingBox())!.x), {
        timeout: 5000,
      })
      .toBeLessThan(2);
    await expect(
      chapter.getByRole("link", { name: "Enter the experience" }),
    ).toBeVisible();
  }
});

test("brand fallback remains visible without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (
        this: HTMLCanvasElement,
        type: string,
        options?: unknown,
      ) {
        if (
          type === "webgl" ||
          type === "webgl2" ||
          type === "experimental-webgl"
        )
          return null;
        return Reflect.apply(original, this, [type, options]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".ax-sculpture-fallback")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Find your next website" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Find your next website" }).click();
  await expect(page.locator(".af-design-card")).toHaveCount(3);
});

test("discovery, filters, favourites, preview and an editable project brief", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (
      response.status() >= 400 &&
      response.url().startsWith("http://127.0.0.1:4174/")
    )
      errors.push(`${response.status()} ${response.url()}`);
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Make them.*look twice/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Find your next website" }).click();
  await expect(page.locator(".af-design-card")).toHaveCount(3);
  await page.getByRole("button", { name: "Hospitality", exact: true }).click();
  await expect(page.locator(".af-design-card")).toHaveCount(1);
  await expect(page.locator(".af-design-card h3")).toHaveText("Lincoln Hotel");
  await page
    .getByRole("button", { name: "Save Lincoln Hotel", exact: true })
    .click();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Unsave Lincoln Hotel", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /All designs/ }).click();
  await page.getByRole("button", { name: /Saved designs/ }).click();
  await expect(page.locator(".af-design-card")).toHaveCount(1);
  await page.getByRole("button", { name: /Saved designs/ }).click();
  await page.getByRole("searchbox", { name: "Search designs" }).fill("sneaker");
  await expect(page.locator(".af-design-card h3")).toHaveText(["OFFSCRIPT"]);
  await page.getByRole("button", { name: "Clear search" }).click();
  await page.getByRole("button", { name: "Sports", exact: true }).click();
  await expect(
    page.getByText("No finished design matches this selection yet.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show all designs" }).click();
  await page
    .getByRole("link", { name: "Preview Jollof Vibes", exact: true })
    .click();
  const frame = page.frameLocator("iframe");
  await expect(
    frame.getByRole("heading", { name: "JOLLOF. JOY. REPEAT." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Mobile preview", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("iframe")
        .evaluate((e) => (e as HTMLIFrameElement).contentWindow!.innerWidth),
    )
    .toBeLessThan(400);
  await page.getByRole("link", { name: "Make it yours" }).click();
  await expect(page.locator("[name=design]")).toHaveValue("Jollof Vibes");
  await page.getByRole("button", { name: "Prepare my project brief" }).click();
  await expect(
    page.getByRole("heading", { name: "Your brief is ready." }),
  ).toHaveCount(0);
  await page
    .getByRole("textbox", { name: "Your name", exact: true })
    .fill("Test Client");
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill("test@example.com");
  await page
    .getByRole("textbox", { name: "Business or brand name" })
    .fill("Example Kitchen");
  await page
    .getByRole("textbox", { name: "What do you have in mind?" })
    .fill(
      "A food website for our sample restaurant, with a menu and customisable dishes.",
    );
  await page.getByRole("button", { name: "Prepare my project brief" }).click();
  await expect(
    page.getByRole("heading", { name: "Your brief is ready." }),
  ).toBeVisible();
  await expect(
    page.getByText("Nothing has been sent yet.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open email draft" }),
  ).toHaveAttribute("href", /mailto:elishaafari0@gmail.com\?subject=/);
  await page.getByRole("button", { name: "Edit your brief" }).click();
  await expect(
    page.getByRole("textbox", { name: "Your name", exact: true }),
  ).toHaveValue("Test Client");
  await expect(page.locator("[name=message]")).toHaveValue(/sample restaurant/);
  expect(errors).toEqual([]);
});

test("all three live concepts retain their actual interactions", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/showcase/jollof-vibes");
  let frame = page.frameLocator("iframe");
  await frame
    .getByRole("button", { name: "Choose The Original", exact: true })
    .click();
  await frame.getByRole("checkbox", { name: /Extra plantain/ }).check();
  await frame.getByRole("button", { name: "Add to basket" }).click();
  await expect(frame.locator("#basket-total")).toHaveText("GH₵95");
  await page.goto("/showcase/offscript");
  frame = page.frameLocator("iframe");
  await frame.locator("[data-product=alloy]").first().click();
  await frame.getByRole("button", { name: "EU 42", exact: true }).click();
  await frame.getByRole("button", { name: "Add to bag — $145" }).click();
  await expect(frame.locator("#bag-total")).toHaveText("$145");
  await page.goto("/showcase/lincoln-hotel");
  frame = page.frameLocator("iframe");
  await frame.getByRole("button", { name: "Plan a stay", exact: true }).click();
  const date = new Date();
  date.setDate(date.getDate() + 3);
  const start = date.toISOString().slice(0, 10);
  date.setDate(date.getDate() + 2);
  const end = date.toISOString().slice(0, 10);
  await frame.locator("[name=arrival]").fill(start);
  await frame.locator("[name=departure]").fill(end);
  await frame.getByRole("button", { name: "Create my itinerary" }).click();
  await expect(frame.locator(".itinerary-text")).toContainText("2 nights");
  await expect(
    frame.getByText("Sample itinerary only. No reservation has been made."),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("responsive pages, mobile navigation, and genuinely wide desktop preview", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ["/", "/showcase", "/start-project"]) {
      await page.goto(route);
      await expect(page.locator(".af-studio")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${route} at ${width}`,
      ).toBeTruthy();
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page
    .locator("dialog")
    .getByRole("link", { name: "Explore designs" })
    .click();
  await expect(page).toHaveURL(/\/showcase$/);
  await expect(page.locator("dialog")).not.toBeVisible();
  await page.goto("/showcase/offscript");
  await expect
    .poll(() =>
      page
        .locator("iframe")
        .evaluate((e) => (e as HTMLIFrameElement).contentWindow!.innerWidth),
    )
    .toBe(1280);
  await page
    .getByRole("button", { name: "Mobile preview", exact: true })
    .click();
  await expect
    .poll(() =>
      page
        .locator("iframe")
        .evaluate((e) => (e as HTMLIFrameElement).contentWindow!.innerWidth),
    )
    .toBeLessThan(400);
});

test("gallery stays lightweight and reduced-motion visits request no films", async ({
  page,
  context,
}) => {
  const films: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith(".mp4")) films.push(request.url());
  });
  await page.goto("/showcase");
  await expect(page.locator(".af-design-card")).toHaveCount(3);
  expect(films).toEqual([]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#selected").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  expect(films).toEqual([]);
  const saver = await context.newPage();
  await saver.addInitScript(() =>
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    }),
  );
  const saverFilms: string[] = [];
  saver.on("request", (request) => {
    if (request.url().endsWith(".mp4")) saverFilms.push(request.url());
  });
  await saver.goto("/");
  await saver.waitForTimeout(400);
  expect(saverFilms).toEqual([]);
  await page.goto("/showcase/missing-design");
  await expect(
    page.getByRole("heading", { name: "That design isn’t in the collection." }),
  ).toBeVisible();
});
