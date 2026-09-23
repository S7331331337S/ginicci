export type SearchHit = {
  title: string
  url: string
  snippet: string
  source: "firecrawl" | "web"
}

async function firecrawlSearch(query: string): Promise<SearchHit[]> {
  const key = process.env.FIRECRAWL_API_KEY
  if (!key) return []
  const response = await fetch("https://api.firecrawl.dev/v1/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, limit: 5 }),
  })
  if (!response.ok) return []
  const payload = (await response.json()) as {
    data?: Array<{ title?: string; url?: string; description?: string; markdown?: string }>
  }
  return (payload.data ?? []).flatMap((item) => {
    if (!item.url) return []
    return [
      {
        title: item.title || item.url,
        url: item.url,
        snippet: (item.description || item.markdown || "").slice(0, 280),
        source: "firecrawl" as const,
      },
    ]
  })
}

async function firecrawlScrape(url: string): Promise<string> {
  const key = process.env.FIRECRAWL_API_KEY
  if (!key) return ""
  const response = await fetch("https://api.firecrawl.dev/v1/scrape", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, formats: ["markdown"] }),
  })
  if (!response.ok) return ""
  const payload = (await response.json()) as { data?: { markdown?: string } }
  return payload.data?.markdown?.slice(0, 4000) ?? ""
}

async function duckDuckGoSearch(query: string): Promise<SearchHit[]> {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`
  const response = await fetch(url, { headers: { "User-Agent": "GinicciNorthstar/1.0" } })
  if (!response.ok) return []
  const payload = (await response.json()) as {
    AbstractText?: string
    AbstractURL?: string
    Heading?: string
    RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>
  }
  const hits: SearchHit[] = []
  if (payload.AbstractText) {
    hits.push({
      title: payload.Heading || query,
      url: payload.AbstractURL || "https://duckduckgo.com",
      snippet: payload.AbstractText.slice(0, 280),
      source: "web",
    })
  }
  for (const topic of payload.RelatedTopics ?? []) {
    if (!topic.FirstURL || !topic.Text) continue
    hits.push({
      title: topic.Text.slice(0, 80),
      url: topic.FirstURL,
      snippet: topic.Text.slice(0, 280),
      source: "web",
    })
    if (hits.length >= 5) break
  }
  return hits
}

export async function searchWeb(query: string): Promise<SearchHit[]> {
  const trimmed = query.trim()
  if (!trimmed) return []
  try {
    const crawled = await firecrawlSearch(trimmed)
    if (crawled.length > 0) return crawled
    return await duckDuckGoSearch(trimmed)
  } catch (error) {
    console.error("[northstar] searchWeb failed:", error instanceof Error ? error.message : error)
    return []
  }
}

export async function scrapePublicPage(url: string) {
  try {
    const markdown = await firecrawlScrape(url)
    return markdown
  } catch (error) {
    console.error("[northstar] scrapePublicPage failed:", error instanceof Error ? error.message : error)
    return ""
  }
}

export async function auditPublicIdentity(input: {
  name: string
  website?: string
  role?: string
}) {
  const name = input.name.trim()
  const queries = [name, input.website, input.role ? `${name} ${input.role}` : ""].filter(Boolean) as string[]
  const findings: SearchHit[] = []
  for (const query of queries.slice(0, 3)) {
    const hits = await searchWeb(query)
    for (const hit of hits) {
      if (!findings.some((existing) => existing.url === hit.url)) findings.push(hit)
    }
  }

  let siteNotes = ""
  if (input.website) {
    siteNotes = await scrapePublicPage(input.website)
  }

  const summary = findings.length
    ? `Public traces found for ${name}. Review how those pages describe them against the person they are becoming.`
    : `No strong public traces found yet for ${name}. That is useful: we can shape the first public identity on purpose instead of cleaning up noise.`

  return {
    query: name,
    website: input.website ?? "",
    summary,
    findings: findings.slice(0, 8),
    siteNotes: siteNotes.slice(0, 1600),
    researchedAt: new Date().toISOString(),
  }
}
