const express = require("express");
const puppeteer = require("puppeteer");

const app = express();
const API_KEY = "8070b640a14a5d15d0de5c044606cd80";
app.use(express.json({ limit: "50mb" }));

app.post("/generate-pdf", async (req, res) => {
    const key = req.headers["x-api-key"];

    if (key !== API_KEY) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    try {
        const { html } = req.body;

        if (!html) {
            return res.status(400).json({ error: "HTML is required" });
        }

        const browser = await puppeteer.launch({
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });

        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: "networkidle0" });

        const pdf = await page.pdf({
            format: "A4",
            printBackground: true,
        });

        await browser.close();

        res.setHeader("Content-Type", "application/pdf");
        res.send(pdf);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "PDF generation failed" });
    }
});

app.listen(3000, () => console.log("PDF service running on port 3000"));
