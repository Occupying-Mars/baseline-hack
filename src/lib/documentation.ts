import OpenAI from "openai";
import FirecrawlApp from "@mendable/firecrawl-js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const firecrawl = new FirecrawlApp({ 
  apiKey: process.env.FIRECRAWL_API_KEY 
});

export interface DocumentationSource {
  url: string;
  content: string;
  title: string;
  type: "migration_guide" | "changelog" | "breaking_changes" | "api_docs";
  scrapedAt: Date;
}

export interface BreakingChange {
  category: "api_removal" | "api_change" | "behavior_change" | "config_change";
  severity: "critical" | "high" | "medium" | "low";
  oldPattern: string;
  newPattern: string;
  explanation: string;
  affectedAPIs: string[];
  migrationSteps: string[];
  codeExample?: {
    before: string;
    after: string;
  };
}

export interface Deprecation {
  api: string;
  replacement: string;
  removalVersion: string;
  urgency: "immediate" | "soon" | "planned";
}

export class DocumentationEngine {
  async findDocumentationUrls(packageName: string, oldVersion: string, newVersion: string): Promise<string[]> {
    const response = await openai.chat.completions.create({
      model:"gpt-5-nano", // Using faster, cheaper model
      messages: [{
        role: "system",
        content: "You are a documentation URL expert. Given a package name and versions, return likely documentation URLs."
      }, {
        role: "user",
        content: `Package: ${packageName}
Old version: ${oldVersion}
New version: ${newVersion}

Return JSON array of URLs to check:
1. Official migration guide
2. Changelog/release notes
3. Breaking changes documentation
4. API reference
5. GitHub releases page

Format as JSON: {"urls": ["url1", "url2", ...]}`
      }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.urls || [];
  }

  async scrapeDocumentation(url: string): Promise<DocumentationSource> {
    try {
      // Use Firecrawl for advanced web scraping
      if (process.env.FIRECRAWL_API_KEY) {
        console.log(`Scraping with Firecrawl: ${url}`);
        const scrapeResult = await firecrawl.scrape(url, {
          formats: ['markdown'],
          onlyMainContent: true,
        }) as any;

        const title = scrapeResult.metadata?.title || this.extractTitleFromUrl(url);
        const type = this.determineDocumentType(url, title);

        return {
          url,
          content: scrapeResult.markdown || scrapeResult.content || "",
          title,
          type,
          scrapedAt: new Date()
        };
      }
      
      // Fallback to fetch + OpenAI extraction
      console.log(`Scraping with fetch + OpenAI: ${url}`);
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'DepSync/1.0 (Documentation Scraper)'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.status}`);
      }

      const html = await response.text();
      
      // Use OpenAI to extract clean content from HTML
      const contentResponse = await openai.chat.completions.create({
        model: "gpt-5-nano", // Faster, cheaper model
        messages: [{
          role: "system",
          content: "Extract the main content from HTML, removing navigation, ads, and other non-content elements. Return only the relevant documentation content in markdown format."
        }, {
          role: "user",
          content: `Extract content from this HTML:\n\n${html.substring(0, 12000)}` // Increased limit
        }]
      });

      const title = this.extractTitle(html);
      const type = this.determineDocumentType(url, title);

      return {
        url,
        content: contentResponse.choices[0].message.content || "",
        title,
        type,
        scrapedAt: new Date()
      };
    } catch (error) {
      console.error(`Failed to scrape ${url}:`, error);
      return {
        url,
        content: "",
        title: "Failed to scrape",
        type: "api_docs",
        scrapedAt: new Date()
      };
    }
  }

  async extractBreakingChanges(
    packageName: string,
    oldVersion: string,
    newVersion: string,
    documentation: DocumentationSource[]
  ): Promise<{ breakingChanges: BreakingChange[]; deprecations: Deprecation[] }> {
    const response = await openai.chat.completions.create({
      model: "gpt-5-nano", // Using gpt-5-nano for structured outputs
      messages: [{
        role: "system",
        content: `You are an expert at analyzing software documentation for breaking changes.
Extract ONLY breaking changes, deprecations, and required migrations.
Ignore new features, bug fixes, and performance improvements unless they require code changes.

Return JSON with this structure:
{
  "breakingChanges": [
    {
      "category": "api_removal" | "api_change" | "behavior_change" | "config_change",
      "severity": "critical" | "high" | "medium" | "low",
      "oldPattern": "code pattern that no longer works",
      "newPattern": "replacement code pattern",
      "explanation": "why this changed",
      "affectedAPIs": ["list of functions/classes/modules affected"],
      "migrationSteps": ["step by step migration guide"],
      "codeExample": {
        "before": "old code",
        "after": "new code"
      }
    }
  ],
  "deprecations": [
    {
      "api": "deprecated API name",
      "replacement": "new API to use",
      "removalVersion": "version when it will be removed",
      "urgency": "immediate" | "soon" | "planned"
    }
  ]
}`
      }, {
        role: "user",
        content: `Package: ${packageName}
Version: ${oldVersion} → ${newVersion}

Documentation:
${documentation.map(doc => `
=== ${doc.title} (${doc.url}) ===
${doc.content}
`).join('\n\n')}

Extract breaking changes and deprecations.`
      }],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      breakingChanges: result.breakingChanges || [],
      deprecations: result.deprecations || []
    };
  }

  private extractTitle(html: string): string {
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i);
    return titleMatch ? titleMatch[1].trim() : "Untitled";
  }

  private extractTitleFromUrl(url: string): string {
    const parts = url.split('/').filter(Boolean);
    return parts[parts.length - 1] || "Documentation";
  }

  private determineDocumentType(url: string, title: string): DocumentationSource["type"] {
    const urlLower = url.toLowerCase();
    const titleLower = title.toLowerCase();

    if (urlLower.includes("migration") || titleLower.includes("migration")) {
      return "migration_guide";
    } else if (urlLower.includes("changelog") || urlLower.includes("release") || titleLower.includes("changelog")) {
      return "changelog";
    } else if (urlLower.includes("breaking") || titleLower.includes("breaking")) {
      return "breaking_changes";
    } else {
      return "api_docs";
    }
  }
}
