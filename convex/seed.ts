"use node";

import { action } from "./_generated/server";
import { api } from "./_generated/api";

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

export const run = action({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.runQuery(api.activities.getRecent, { count: 1 });
    if (existing.length > 0) {
      return { status: "skipped", message: "Data already exists" };
    }

    const now = Date.now();

    // ── Activities (20+) ──
    const activities = [
      { type: "agent_action", title: "Mira processed morning email digest", description: "Scanned 14 emails, flagged 3 as priority", agent: "Mira", timestamp: now - 2 * HOUR },
      { type: "cron_run", title: "Weather forecast delivered", description: "Clear skies, 72°F high for Swift Ranch area", agent: "Mira", timestamp: now - 3 * HOUR },
      { type: "chat_message", title: "Tom asked about PersonaForge roadmap", description: "Discussed v2.0 feature priorities and timeline", timestamp: now - 5 * HOUR },
      { type: "system_event", title: "ScreenSort build succeeded", description: "CI/CD pipeline completed — v1.3.2 deployed to TestFlight", timestamp: now - 8 * HOUR },
      { type: "task_update", title: "Ranch fence repair marked complete", description: "South pasture fence line repaired and inspected", timestamp: now - 12 * HOUR },
      { type: "agent_action", title: "Mira drafted LinkedIn post", description: "Post about AI agent ecosystems — awaiting review", agent: "Mira", timestamp: now - 1 * DAY },
      { type: "cron_run", title: "Shipment tracking check", description: "Amazon order arriving Thursday — new monitors for office", agent: "Mira", timestamp: now - 1 * DAY - 2 * HOUR },
      { type: "system_event", title: "Convex deployment completed", description: "Mission Control backend schema updated successfully", timestamp: now - 1 * DAY - 4 * HOUR },
      { type: "chat_message", title: "Discussion with Jake about partnership", description: "Potential collab on AI tooling workshop series", timestamp: now - 1 * DAY - 6 * HOUR },
      { type: "agent_action", title: "Mira organized Google Drive folders", description: "Created Research/, Drafts/, Data/ structure", agent: "Mira", timestamp: now - 2 * DAY },
      { type: "task_update", title: "PersonaForge persona editor redesigned", description: "New drag-and-drop UI mockups finalized", timestamp: now - 2 * DAY - 3 * HOUR },
      { type: "system_event", title: "OpenClaw skill registry updated", description: "3 new skills published: calendar-sync, drive-manager, weather-alert", timestamp: now - 2 * DAY - 8 * HOUR },
      { type: "cron_run", title: "Daily calendar briefing", description: "3 events today: standup, dentist, evening code session", agent: "Mira", timestamp: now - 3 * DAY },
      { type: "agent_action", title: "Mira researched competitor landscape", description: "Compiled analysis of 5 AI agent platforms into Google Doc", agent: "Mira", timestamp: now - 3 * DAY - 5 * HOUR },
      { type: "chat_message", title: "Tom shared ranch photos with family", description: "Sent sunset photos from south ridge via iMessage", timestamp: now - 4 * DAY },
      { type: "task_update", title: "Newsletter draft v2 completed", description: "February edition ready for final review", timestamp: now - 4 * DAY - 2 * HOUR },
      { type: "system_event", title: "SSL certificate renewed", description: "swiftranch.com cert auto-renewed, expires 2027-02-10", timestamp: now - 5 * DAY },
      { type: "agent_action", title: "Mira updated MEMORY.md", description: "Consolidated weekly learnings into long-term memory", agent: "Mira", timestamp: now - 5 * DAY - 4 * HOUR },
      { type: "cron_run", title: "Weekly backup verified", description: "All workspace files backed up to Google Drive", agent: "Mira", timestamp: now - 6 * DAY },
      { type: "task_update", title: "ScreenSort App Store listing updated", description: "New screenshots and description for v1.3", timestamp: now - 6 * DAY - 3 * HOUR },
      { type: "chat_message", title: "Planning session with Sarah", description: "Content calendar for Q1 2026 finalized", timestamp: now - 6 * DAY - 7 * HOUR },
      { type: "system_event", title: "New OpenClaw node paired", description: "iPhone 'Tom-iPhone' paired and verified", timestamp: now - 7 * DAY },
    ];

    for (const a of activities) {
      await ctx.runMutation(api.activities.create, a);
    }

    // ── Calendar Events (10) ──
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const ts = todayStart.getTime();

    const calendarEvents = [
      { title: "Morning standup", description: "Quick sync on project priorities", startTime: ts + 9 * HOUR, endTime: ts + 9.5 * HOUR, type: "meeting", color: "#3B82F6" },
      { title: "Dentist appointment", startTime: ts + 14 * HOUR, endTime: ts + 15 * HOUR, type: "personal", color: "#8B5CF6", location: "Hill Country Dental, Dripping Springs" },
      { title: "Ranch: Check cattle water troughs", startTime: ts + 1 * DAY + 7 * HOUR, endTime: ts + 1 * DAY + 8 * HOUR, type: "ranch", color: "#10B981" },
      { title: "PersonaForge v2 design review", description: "Review new persona editor mockups with team", startTime: ts + 1 * DAY + 15 * HOUR, endTime: ts + 1 * DAY + 16 * HOUR, type: "meeting", color: "#3B82F6" },
      { title: "Content calendar review", description: "Plan LinkedIn and blog posts for rest of Feb", startTime: ts + 2 * DAY + 10 * HOUR, endTime: ts + 2 * DAY + 11 * HOUR, type: "meeting", color: "#3B82F6" },
      { title: "ScreenSort v1.4 feature freeze", description: "All features must be merged by EOD", startTime: ts + 3 * DAY + 9 * HOUR, endTime: ts + 3 * DAY + 17 * HOUR, type: "deadline", color: "#EF4444", allDay: true },
      { title: "Ranch: Vet visit for spring vaccinations", startTime: ts + 4 * DAY + 8 * HOUR, endTime: ts + 4 * DAY + 10 * HOUR, type: "ranch", color: "#10B981", location: "Swift Ranch - Main Barn" },
      { title: "AI Tooling Workshop prep", description: "Finalize slides and demo for Jake's workshop collab", startTime: ts + 5 * DAY + 13 * HOUR, endTime: ts + 5 * DAY + 15 * HOUR, type: "meeting", color: "#3B82F6" },
      { title: "Valentine's dinner", description: "Reservation at Trattoria Lisina", startTime: ts + 19 * HOUR, endTime: ts + 21 * HOUR, type: "personal", color: "#EC4899", location: "Trattoria Lisina, Driftwood TX" },
      { title: "Newsletter send deadline", description: "February newsletter must go out", startTime: ts + 6 * DAY + 9 * HOUR, endTime: ts + 6 * DAY + 9 * HOUR, type: "deadline", color: "#EF4444" },
    ];

    for (const e of calendarEvents) {
      await ctx.runMutation(api.calendarEvents.create, e);
    }

    // ── Tasks (18) ──
    const tasks = [
      { title: "Finalize PersonaForge v2 roadmap", description: "Document all v2 features, priorities, and timeline estimates", status: "in_progress", priority: "high", category: "PersonaForge", assignee: "Tom", dueDate: ts + 3 * DAY },
      { title: "Fix ScreenSort crash on iOS 18.3", description: "Crash in screenshot detection when using Stage Manager", status: "in_progress", priority: "critical", category: "ScreenSort", assignee: "Tom", dueDate: ts + 1 * DAY },
      { title: "Write blog post: Building with Convex", description: "Technical walkthrough of Mission Control backend architecture", status: "draft" as string, priority: "medium", category: "Content", assignee: "Tom" },
      { title: "Update Swift Ranch website photos", description: "Replace hero images with new winter ranch photos", status: "pending", priority: "low", category: "Ranch", dueDate: ts + 7 * DAY },
      { title: "Review OpenClaw skill submissions", description: "3 community skills pending review in the registry", status: "pending", priority: "medium", category: "OpenClaw", assignee: "Mira" },
      { title: "Set up monitoring for Mission Control", description: "Add error tracking and uptime monitoring", status: "pending", priority: "high", category: "Mission Control", assignee: "Tom", dueDate: ts + 5 * DAY },
      { title: "Order new salt blocks for cattle", description: "Tractor Supply run — need 6 mineral blocks", status: "pending", priority: "medium", category: "Ranch", dueDate: ts + 2 * DAY },
      { title: "Prepare tax documents for accountant", description: "Gather 1099s, business expenses, ranch deductions", status: "in_progress", priority: "high", category: "Admin", dueDate: ts + 14 * DAY },
      { title: "Design OpenClaw landing page", description: "New marketing site for OpenClaw platform launch", status: "pending", priority: "high", category: "OpenClaw", assignee: "Tom", dueDate: ts + 10 * DAY },
      { title: "Mira voice personality tuning", description: "Adjust TTS voice settings for more natural conversation", status: "completed", priority: "medium", category: "OpenClaw", assignee: "Tom" },
      { title: "Fix south pasture gate latch", description: "Gate latch broken — cattle could get out", status: "completed", priority: "critical", category: "Ranch", assignee: "Tom" },
      { title: "Publish ScreenSort v1.3 release notes", description: "Blog post and App Store release notes", status: "completed", priority: "medium", category: "ScreenSort", assignee: "Tom" },
      { title: "Set up Google Workspace MCP", description: "Configure Gmail, Drive, Calendar integration for Mira", status: "completed", priority: "high", category: "OpenClaw", assignee: "Tom" },
      { title: "Draft partnership proposal for Jake", description: "AI tooling workshop series — revenue split and logistics", status: "in_progress", priority: "medium", category: "Business", assignee: "Tom", dueDate: ts + 4 * DAY },
      { title: "Automate ranch weather alerts", description: "Set up cron job for severe weather notifications", status: "completed", priority: "medium", category: "Ranch", assignee: "Mira" },
      { title: "Research vector DB options for PersonaForge", description: "Compare Pinecone, Weaviate, and pgvector for persona memory", status: "pending", priority: "medium", category: "PersonaForge", assignee: "Tom", dueDate: ts + 7 * DAY },
      { title: "Cancel unused Heroku dynos", description: "Legacy services still running — save $50/mo", status: "cancelled", priority: "low", category: "Admin" },
      { title: "Update README for all GitHub repos", description: "Standardize README format across PersonaForge, ScreenSort, OpenClaw", status: "pending", priority: "low", category: "Admin", dueDate: ts + 14 * DAY },
    ];

    for (const t of tasks) {
      await ctx.runMutation(api.tasks.create, t);
    }

    // ── Contacts (12) ──
    const contacts = [
      { name: "Jake Morrison", email: "jake@morrisontech.io", company: "Morrison Tech", role: "Founder", type: "partner", notes: "AI tooling workshop collab. Met at Austin AI meetup.", lastContact: now - 1 * DAY, tags: ["ai", "workshops", "austin"] },
      { name: "Sarah Chen", email: "sarah.chen@contentwise.co", company: "ContentWise", role: "Content Strategist", type: "partner", notes: "Helps with content calendar and LinkedIn strategy", lastContact: now - 6 * DAY, tags: ["content", "linkedin", "strategy"] },
      { name: "Dr. Mike Rawlings", phone: "(512) 555-0147", company: "Hill Country Veterinary", role: "Large Animal Vet", type: "vendor", notes: "Ranch vet — spring vaccinations scheduled", lastContact: now - 14 * DAY, tags: ["ranch", "vet"] },
      { name: "Lisa Park", email: "lisa@designlabs.studio", company: "Design Labs", role: "UI/UX Designer", type: "vendor", notes: "Freelance designer for PersonaForge UI refresh", lastContact: now - 3 * DAY, tags: ["design", "personaforge"] },
      { name: "Marcus Webb", email: "marcus@techfounders.vc", company: "TechFounders VC", role: "Partner", type: "client", notes: "Interested in OpenClaw platform. Follow up after demo.", lastContact: now - 5 * DAY, tags: ["investor", "openclaw"] },
      { name: "Emily Swift", phone: "(512) 555-0234", type: "personal", notes: "Sister. Lives in Austin. Sunday dinners.", lastContact: now - 3 * DAY, tags: ["family"] },
      { name: "Bobby Hernandez", phone: "(512) 555-0891", company: "Hernandez Fencing", role: "Owner", type: "vendor", notes: "Ranch fencing contractor. Good work, fair prices.", lastContact: now - 12 * DAY, tags: ["ranch", "contractor"] },
      { name: "Priya Sharma", email: "priya@convex.dev", company: "Convex", role: "Developer Advocate", type: "partner", notes: "Helped with Mission Control backend. Great Convex resource.", lastContact: now - 2 * DAY, tags: ["convex", "backend", "devrel"] },
      { name: "David Kim", email: "david.kim@appreviews.io", company: "AppReviews", role: "Editor", type: "client", notes: "Reviewing ScreenSort for featured article", lastContact: now - 7 * DAY, tags: ["press", "screensort"] },
      { name: "Rachel Torres", email: "rachel@swiftranch.com", type: "personal", notes: "Ranch manager. Handles day-to-day operations when Tom's away.", lastContact: now - 1 * DAY, tags: ["ranch", "manager"] },
      { name: "Alex Nguyen", email: "alex.nguyen@indie.dev", company: "Indie Dev Collective", role: "Community Lead", type: "partner", notes: "Runs the indie dev Discord. Good for cross-promotion.", lastContact: now - 10 * DAY, tags: ["community", "discord", "indie"] },
      { name: "Tom's Accountant — Greg", email: "greg@hillcountrycpa.com", company: "Hill Country CPA", role: "CPA", type: "vendor", notes: "Tax season — need to send docs by March 1", lastContact: now - 20 * DAY, tags: ["taxes", "accounting"] },
    ];

    for (const c of contacts) {
      await ctx.runMutation(api.contacts.create, c);
    }

    // ── Content Drafts (9) ──
    const drafts = [
      { title: "Why I Built My Own AI Agent", body: "Most AI assistants are generic. I wanted something that knows me — my projects, my ranch, my schedule. Here's how I built Mira with OpenClaw...", platform: "blog", status: "review", author: "Tom", tags: ["ai", "openclaw", "personal"] },
      { title: "The Indie Dev's Guide to Convex", body: "If you're tired of wrestling with database migrations, let me introduce you to Convex. I just rebuilt my entire backend in a weekend...", platform: "blog", status: "draft", author: "Tom", tags: ["convex", "tutorial", "backend"] },
      { title: "AI agents aren't replacing developers. They're giving us superpowers.", body: "Hot take: the best AI agents don't do your job for you. They handle the 80% of busywork so you can focus on the 20% that matters.", platform: "linkedin", status: "approved", author: "Tom", scheduledFor: ts + 1 * DAY + 10 * HOUR, tags: ["ai", "opinion"] },
      { title: "ScreenSort v1.3 — What's New", body: "Smart albums, batch export, and the #1 requested feature: custom naming rules. Here's the full breakdown...", platform: "twitter", status: "published", author: "Tom", publishedAt: now - 6 * DAY, tags: ["screensort", "release"] },
      { title: "February Newsletter: Ranch, Code, and AI", body: "It's been a busy month. PersonaForge v2 is taking shape, ScreenSort hit 5K downloads, and the cattle are doing great...", platform: "newsletter", status: "review", author: "Tom", scheduledFor: ts + 6 * DAY, tags: ["newsletter", "monthly"] },
      { title: "Building in public: Mission Control dashboard", body: "I'm building a personal mission control dashboard with Next.js 15 and Convex. Here's a sneak peek at the activity feed...", platform: "twitter", status: "draft", author: "Tom", tags: ["buildinpublic", "missioncontrol"] },
      { title: "OpenClaw Skills: Teach Your Agent New Tricks", body: "Skills are modular capabilities you can add to your OpenClaw agent. Think of them as plugins, but smarter...", platform: "discord", status: "draft", author: "Tom", tags: ["openclaw", "skills", "announcement"] },
      { title: "Ranch life + remote work: finding the balance", body: "People ask how I run a tech business from a ranch in Texas. The secret? Good systems, a great AI assistant, and knowing when to close the laptop.", platform: "linkedin", status: "draft", author: "Tom", tags: ["lifestyle", "remote", "ranch"] },
      { title: "PersonaForge v2 sneak peek", body: "The persona editor is getting a complete overhaul. Drag-and-drop personality traits, memory visualization, and real-time chat testing.", platform: "twitter", status: "draft", author: "Tom", tags: ["personaforge", "preview"] },
    ];

    for (const d of drafts) {
      await ctx.runMutation(api.contentDrafts.create, d);
    }

    // ── Ecosystem Products (5) ──
    const products = [
      { name: "PersonaForge", slug: "personaforge", status: "active", description: "AI persona creation platform. Build custom AI characters with unique personalities, memories, and behaviors.", health: 82, url: "https://personaforge.ai", repo: "github.com/tomswift/personaforge", metrics: { users: 1240, activePersonas: 3800, monthlyChats: 45000 } },
      { name: "ScreenSort", slug: "screensort", status: "active", description: "Intelligent screenshot organizer for iOS and macOS. Auto-categorizes, tags, and sorts your screenshots.", health: 91, url: "https://screensort.app", repo: "github.com/tomswift/screensort", metrics: { downloads: 5200, rating: 4.7, monthlyActive: 2100 } },
      { name: "Mission Control", slug: "mission-control", status: "development", description: "Personal command center dashboard. Activity feeds, calendar, tasks, content pipeline, and ecosystem health — all in one place.", health: 45, repo: "github.com/tomswift/mission-control", metrics: { completion: 45, sprint: "Backend & Core UI" } },
      { name: "Swift Ranch Website", slug: "swift-ranch", status: "active", description: "Ranch website and blog. Showcases the property, shares ranch life updates, and handles booking inquiries.", health: 78, url: "https://swiftranch.com", metrics: { monthlyVisitors: 890, inquiries: 12 } },
      { name: "OpenClaw Skills", slug: "openclaw-skills", status: "development", description: "Modular skill marketplace for OpenClaw agents. Community-contributed capabilities including calendar sync, weather alerts, and smart home control.", health: 35, repo: "github.com/openclaw/skills-registry", metrics: { skills: 14, contributors: 8, weeklyInstalls: 230 } },
    ];

    for (const p of products) {
      await ctx.runMutation(api.ecosystemProducts.create, p);
    }

    return { status: "seeded", activities: activities.length, calendarEvents: calendarEvents.length, tasks: tasks.length, contacts: contacts.length, drafts: drafts.length, products: products.length };
  },
});
