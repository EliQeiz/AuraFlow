import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.RESEARCH_BASE_URL || "http://127.0.0.1:5194";
const cases = ["energy-demand","mobile-money-fraud","evidence-desk"];
const caseUrl = (slug) => base + "/work/" + slug;
const workspaceUrl = (slug) => caseUrl(slug) + "/workspace";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
});

try {
  const errors = [];
  for (const theme of ["light", "dark"]) {
    for (const width of [320, 390, 768, 1440, 1920]) {
      const context = await browser.newContext({
        viewport: { width, height: 880 },
        hasTouch: width <= 768,
        isMobile: width <= 768,
        reducedMotion: "reduce",
        acceptDownloads: true,
      });
      await context.addInitScript(
        (value) => localStorage.setItem("auraflow-theme-v4", value),
        theme,
      );
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (
          message.type() === "error" ||
          /content security policy|width\(0\)|height\(0\)/i.test(message.text())
        )
          errors.push(message.text());
      });
      page.on("response", (response) => {
        if (response.url().startsWith(base) && response.status() >= 400)
          errors.push(response.status() + " " + response.url());
      });
      for (const slug of cases) {
        const response = await page.goto(caseUrl(slug), {
          waitUntil: "domcontentloaded",
        });
        assert.equal(response.status(), 200);
        await page.locator(".pf-page-hero img").evaluate(async (image) => {
          await image.decode();
          if (!image.naturalWidth) throw new Error("The case study image is unavailable");
        });
        await page.getByRole("heading", { name: "Benchmark evidence" }).waitFor();
        const nav = page.getByRole("navigation", { name: "On this page" });
        assert.equal(
          await nav.evaluate((node) => getComputedStyle(node).backgroundColor),
          theme === "dark" ? "rgb(13, 24, 37)" : "rgb(255, 255, 255)",
        );
        assert.equal(await page.getByRole("table", { name: "Development comparison" }).locator("tbody tr").count(), 3);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), slug + " case study overflows");
        await page
          .getByRole("link", { name: "Open recorded workspace" })
          .click();
        await page.getByText("Recorded exploration", { exact: true }).waitFor();
        assert.equal(page.url(), workspaceUrl(slug));
        assert.equal(
          await page.locator("html").getAttribute("data-theme"),
          theme,
        );
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          slug + " overflows at " + width,
        );
        const layout = page
          .locator(slug === "energy-demand" ? ".rw-forecast" : ".rw-split")
          .first();
        assert.equal(
          await layout.evaluate((element) => getComputedStyle(element).display),
          slug === "energy-demand" ? "block" : "grid",
        );

        if (slug === "mobile-money-fraud") {
          const disposition = page.getByLabel("Your disposition (this visit)");
          assert.equal(await disposition.inputValue(), "");
          await disposition.selectOption("investigate");
          await page.getByText("Reveal later source label").click();
          await page.getByRole("heading", { name: "True negative" }).waitFor();
          await page
            .getByText("The label is independent", { exact: false })
            .waitFor();
          await page
            .getByRole("button", { name: "Next recorded decision" })
            .click();
          assert.equal(await disposition.inputValue(), "");
          await page
            .getByLabel("Recommendation", { exact: true })
            .selectOption("review_only");
          await page
            .getByRole("status")
            .filter({ hasText: "No review-only decisions" })
            .waitFor();
          assert.equal(
            await page
              .getByRole("article", { name: "Selected decision" })
              .count(),
            0,
          );
        }
        if (slug === "energy-demand") {
          const issue = page.getByLabel("Published-clock issue date");
          const chart = page.locator(".rw-chart svg");
          await chart.waitFor();
          assert.ok((await chart.boundingBox()).width > 100);
          await page
            .getByRole("button", { name: "Reveal later observations" })
            .click();
          await page
            .getByText("Later observations are visible.", { exact: false })
            .waitFor();
          await page.getByText("Forecast MAE for this issue", { exact: true }).waitFor();
          if (width === 390) {
            const download = page.waitForEvent("download");
            await page
              .getByRole("button", { name: "Export hourly CSV" })
              .click();
            const csv = await readFile(await (await download).path(), "utf8");
            assert.match(
              csv,
              /hour_start_published,forecast_mw,lower_mw,upper_mw,previous_day_mw,observed_mw/,
            );
            assert.equal(csv.split("\r\n").length, 25);
          }
          await issue.selectOption({ index: 1 });
          await page
            .getByRole("button", { name: "Reveal later observations" })
            .waitFor();
          assert.equal(await page.getByText("Forecast MAE for this issue", { exact: true }).count(), 0);
          await issue.selectOption("2014-10-26");
          await page
            .getByRole("heading", {
              name: "Issue excluded by the clock contract",
            })
            .waitFor();
          assert.equal(
            await page
              .getByRole("button", { name: "Export hourly CSV" })
              .count(),
            0,
          );
        }
        if (slug === "evidence-desk") {
          await page.getByRole("button", { name: "Show quote 2" }).click();
          assert.match(
            await page.locator("blockquote").innerText(),
            /ChangeMyView/,
          );
          const review = page.getByLabel(/Does the quote support the claim/);
          await review.selectOption("partial");
          await page.getByRole("button", { name: "Show quote 1" }).click();
          assert.equal(await review.inputValue(), "");
          await page.getByRole("button", { name: "Show quote 2" }).click();
          assert.equal(await review.inputValue(), "partial");
          const recording = page.getByLabel("Development recording");
          await recording.selectOption("1");
          await page
            .getByRole("status")
            .filter({ hasText: "gave no answer" })
            .waitFor();
          assert.equal(await page.locator("blockquote").count(), 0);
          await recording.selectOption("2");
          await page
            .getByRole("status")
            .filter({ hasText: "validator rejected" })
            .waitFor();
        }
        await page.reload({ waitUntil: "domcontentloaded" });
        await page.getByText("Recorded exploration", { exact: true }).waitFor();
        await page.goBack({ waitUntil: "domcontentloaded" });
        await page
          .getByRole("heading", { name: "Data and decision flow" })
          .waitFor();
      }
      console.log("Research journeys passed at " + width + "px in " + theme);
      await context.close();
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
