const { chromium } = require('playwright');
const { injectAxe, getViolations } = require('axe-playwright');

const IMPACT_ORDER = { critical: 4, serious: 3, moderate: 2, minor: 1 };

/**
 * Scans a URL for WCAG accessibility violations using Playwright + axe-core.
 * @param {string} url - The URL to scan
 * @returns {Promise<object>} - Structured audit result
 */
async function scanUrl(url) {
  const browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  });
  const page = await context.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000); // let dynamic content settle

    await injectAxe(page);

    const rawViolations = await getViolations(page, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']
      }
    });

    // Structure and sort violations by impact severity
    const violations = rawViolations
      .map(v => ({
        id: v.id,
        description: v.description,
        help: v.help,
        helpUrl: v.helpUrl,
        impact: v.impact,
        tags: v.tags.filter(t => t.startsWith('wcag') || t === 'best-practice'),
        wcagLevel: getWcagLevel(v.tags),
        affectedCount: v.nodes.length,
        nodes: v.nodes.slice(0, 3).map(n => ({
          html: n.html,
          failureSummary: n.failureSummary,
          target: n.target
        })),
        howToFix: buildFixGuidance(v)
      }))
      .sort((a, b) => (IMPACT_ORDER[b.impact] || 0) - (IMPACT_ORDER[a.impact] || 0));

    const summary = {
      total: violations.length,
      critical: violations.filter(v => v.impact === 'critical').length,
      serious: violations.filter(v => v.impact === 'serious').length,
      moderate: violations.filter(v => v.impact === 'moderate').length,
      minor: violations.filter(v => v.impact === 'minor').length,
      pageTitle: await page.title(),
      scannedUrl: page.url()
    };

    return { summary, violations };

  } finally {
    await browser.close();
  }
}

/**
 * Determine WCAG level (A, AA, AAA) from axe-core tags.
 */
function getWcagLevel(tags) {
  if (tags.some(t => t.includes('aaa'))) return 'AAA';
  if (tags.some(t => t.includes('aa'))) return 'AA';
  if (tags.some(t => t.includes('a'))) return 'A';
  return 'Best Practice';
}

/**
 * Build human-readable fix guidance from axe-core violation data.
 */
function buildFixGuidance(violation) {
  const fixes = new Set();

  violation.nodes.forEach(node => {
    if (node.failureSummary) {
      // axe-core failure summaries are already quite readable
      const lines = node.failureSummary
        .replace('Fix any of the following:\n', '')
        .replace('Fix all of the following:\n', '')
        .split('\n')
        .map(l => l.trim())
        .filter(Boolean);
      lines.forEach(l => fixes.add(l));
    }
  });

  return Array.from(fixes).slice(0, 4);
}

module.exports = { scanUrl };
