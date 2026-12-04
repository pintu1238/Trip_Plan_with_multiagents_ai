const FLIGHT_APPENDIX_MARKERS = [
  "\n---\n\n## Flight data (live tools)",
  "\n## Flight data (live tools)",
  "\n## Hotel research",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function humanizeIsoDates(text: string): string {
  return text.replace(
    /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?(?:\+[\d:]+|Z)?/g,
    (_, year, month, day, hour, minute) => {
      const m = MONTHS[Math.max(0, Math.min(11, parseInt(month, 10) - 1))];
      return `${parseInt(day, 10)} ${m} ${year}, ${hour}:${minute}`;
    },
  );
}

/** Turn pipe-style markdown tables into simple bullet lists (when GFM cannot parse them). */
function tablesToBullets(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const isTableRow = /^\s*\|.+\|\s*$/.test(line);

    if (!isTableRow) {
      out.push(line);
      i += 1;
      continue;
    }

    const block: string[] = [];
    while (i < lines.length && /^\s*\|.+\|\s*$/.test(lines[i])) {
      block.push(lines[i]);
      i += 1;
    }

    const dataRows = block.filter((row) => !/^\s*\|[-\s:|]+\|\s*$/.test(row));
    if (dataRows.length === 0) {
      out.push(...block);
      continue;
    }

    const headerCells = dataRows[0]
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);
    const bodyRows = dataRows.slice(1);

    if (headerCells.length > 0 && bodyRows.length === 0) {
      out.push(`- ${headerCells.join(" · ")}`);
      continue;
    }

    for (const row of bodyRows) {
      const cells = row
        .split("|")
        .map((c) => c.trim())
        .filter(Boolean);
      if (cells.length === 0) continue;
      const label = cells[0];
      const rest = cells.slice(1).join(" · ");
      out.push(rest ? `- **${label}** — ${rest}` : `- ${label}`);
    }
    out.push("");
  }

  return out.join("\n");
}

function stripTechnicalAppendix(text: string): string {
  let cut = text;
  let earliest = text.length;
  for (const marker of FLIGHT_APPENDIX_MARKERS) {
    const idx = text.indexOf(marker);
    if (idx !== -1 && idx < earliest) earliest = idx;
  }
  if (earliest < text.length) {
    cut = text.slice(0, earliest).trim();
  }
  return cut.replace(/\n---\s*\n\*Live flight APIs[\s\S]*$/i, "").trim();
}

/** Prepare AI plan text for travelers: no raw tool dumps, readable dates, simple lists. */
export function simplifyPlanForDisplay(raw: string): string {
  if (!raw.trim()) return raw;

  let text = stripTechnicalAppendix(raw);
  text = tablesToBullets(text);
  text = humanizeIsoDates(text);

  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim();
}

/** Short line for chat — avoid dumping the full plan in the thread bubble. */
export function assistantChatPreview(raw: string): string {
  const simple = simplifyPlanForDisplay(raw);
  const summary = simple.match(/^#+\s*(.+)$/m)?.[1]?.replace(/^\d+\.\s*/, "") ?? "Your travel plan";
  return `✓ ${summary} is ready — see **Latest plan** below for the full details.`;
}