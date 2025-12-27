import { chromium } from 'playwright';

export async function fetchCompanyByGST(gstNumber: string) {
    if (!gstNumber) return null;

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    try {
        await page.goto(`https://www.knowyourgst.com/gst-number-search/by-name-pan/${gstNumber}`);
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);

        const companyName = await page.evaluate(() => {
            const selectors = ['h2', 'h3', '.company-name', '.taxpayer-name', '.result h2', '.result h3', 'strong', 'b'];
            for (const selector of selectors) {
                const element = document.querySelector(selector);
                if (element?.textContent?.trim()) {
                    return element.textContent.trim();
                }
            }
            return null;
        });

        await browser.close();
        return companyName;
    } catch (error) {
        await browser.close();
        throw error;
    }
}

export async function fetchCompanyNames(name?: string, pan?: string) {
    if (!name && !pan) return [];

    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();

    await page.goto(
        'https://www.knowyourgst.com/gst-number-search/by-name-pan/',
        { waitUntil: 'networkidle' }
    );

    if (name) {
        await page.fill('input[name="taxpayer_name"]', name);
    }

    if (pan) {
        await page.fill('input[name="pan"]', pan);
    }

    await page.click('button[type="submit"], input[type="submit"]');

    await page.waitForSelector('table tbody tr', { timeout: 15000 });

    const companyNames = await page.$$eval(
        'table tbody tr td:nth-child(2)',
        (cells) =>
            [...new Set(
                cells
                    .map((c) => c.textContent?.trim())
                    .filter(Boolean)
            )]
    );

    await browser.close();
    return companyNames;
}
