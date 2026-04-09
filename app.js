const topics = [
  {
    id: "macro",
    label: "Macro & Rates",
    note: "Central banks, inflation, yields",
  },
  {
    id: "equities",
    label: "Equities",
    note: "Index movers, style rotation",
  },
  {
    id: "fx",
    label: "FX & Commodities",
    note: "Dollar, oil, metals, ags",
  },
  {
    id: "tech",
    label: "Technology & AI",
    note: "Semis, software, AI capex",
  },
  {
    id: "geopolitics",
    label: "Geopolitics",
    note: "Conflict, trade, sanctions",
  },
  {
    id: "earnings",
    label: "Earnings & Guidance",
    note: "Company outlook changes",
  },
  {
    id: "policy",
    label: "Policy & Regulation",
    note: "Governments, antitrust, taxes",
  },
  {
    id: "crypto",
    label: "Crypto",
    note: "BTC, ETFs, risk appetite",
  },
];

const newsItems = [
  {
    id: 1,
    title: "Treasury yields edge higher after stronger-than-expected services data",
    summary: "A late-session rebound in US activity indicators pushed the front end higher, reviving debate over how long policy stays restrictive and pressuring duration-sensitive sectors.",
    topics: ["macro", "equities"],
    region: "US",
    impact: "high",
    marketReadThrough: "Could weigh on growth stocks and reinforce financials over defensives.",
  },
  {
    id: 2,
    title: "Oil climbs as shipping disruptions renew supply-chain anxiety",
    summary: "Crude futures advanced after new logistics bottlenecks raised concerns around near-term energy flows, lifting inflation chatter and supporting energy-linked equities.",
    topics: ["fx", "geopolitics", "macro"],
    region: "Global",
    impact: "high",
    marketReadThrough: "Bullish for energy names, challenging for transport and inflation-sensitive assets.",
  },
  {
    id: 3,
    title: "Asian semiconductor suppliers rally on another wave of AI server demand",
    summary: "Hardware exporters gained overnight as channel checks pointed to sustained hyperscaler spending, reinforcing the view that AI capex remains durable despite valuation concerns.",
    topics: ["tech", "equities"],
    region: "Asia",
    impact: "medium",
    marketReadThrough: "Positive spillover for semis, cooling fears of a near-term demand pause.",
  },
  {
    id: 4,
    title: "European officials signal closer scrutiny of digital platform pricing",
    summary: "Fresh comments around competition policy renewed regulatory pressure on large internet platforms, with investors reassessing margin durability for ad and app-store driven businesses.",
    topics: ["policy", "tech"],
    region: "Europe",
    impact: "medium",
    marketReadThrough: "Adds headline risk to mega-cap tech and could benefit smaller challengers.",
  },
  {
    id: 5,
    title: "A major consumer brand cuts guidance after softer cross-border demand",
    summary: "Management cited weaker travel retail and cautious discretionary spending, triggering concern that demand normalization is arriving faster than expected in premium consumer categories.",
    topics: ["earnings", "equities"],
    region: "Europe",
    impact: "high",
    marketReadThrough: "Negative for luxury and selective consumer discretionary peers.",
  },
  {
    id: 6,
    title: "Dollar steadies while gold fades as traders trim immediate easing bets",
    summary: "FX markets consolidated overnight with the dollar firmer against cyclical currencies, while bullion gave back ground as real-rate expectations drifted upward.",
    topics: ["fx", "macro"],
    region: "Global",
    impact: "medium",
    marketReadThrough: "Supports USD-sensitive exporters, a headwind for precious metals momentum.",
  },
  {
    id: 7,
    title: "Bitcoin stabilises after volatile ETF flows and renewed policy speculation",
    summary: "Crypto markets saw two-way positioning overnight as traders weighed institutional inflows against the risk of tighter oversight and shifting macro liquidity conditions.",
    topics: ["crypto", "macro"],
    region: "US",
    impact: "low",
    marketReadThrough: "Mostly sentiment-driven unless volatility spills into broader risk assets.",
  },
  {
    id: 8,
    title: "Defence and shipping names gain as regional tensions intensify",
    summary: "Investors rotated into perceived geopolitical hedges after new security developments raised concerns around trade routes and procurement spending.",
    topics: ["geopolitics", "equities", "policy"],
    region: "Middle East",
    impact: "high",
    marketReadThrough: "Likely to support defence, insurance, and energy hedges while adding risk premium.",
  },
];

const state = {
  selectedTopics: new Set(["macro", "equities", "tech"]),
  feedView: "all",
  selectedStories: [],
};

const topicFilters = document.querySelector("#topicFilters");
const newsFeed = document.querySelector("#newsFeed");
const analysisOutput = document.querySelector("#analysisOutput");
const synthesisOutput = document.querySelector("#synthesisOutput");
const analysisStatus = document.querySelector("#analysisStatus");
const chatMessages = document.querySelector("#chatMessages");
const analyseButton = document.querySelector("#analyseButton");
const synthesisButton = document.querySelector("#synthesisButton");
const focusButton = document.querySelector("#focusButton");
const resetTopicsButton = document.querySelector("#resetTopics");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");

function renderTopics() {
  topicFilters.innerHTML = "";

  topics.forEach((topic) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `topic-pill${state.selectedTopics.has(topic.id) ? " active" : ""}`;
    button.innerHTML = `<strong>${topic.label}</strong><small>${topic.note}</small>`;
    button.addEventListener("click", () => {
      if (state.selectedTopics.has(topic.id)) {
        state.selectedTopics.delete(topic.id);
      } else {
        state.selectedTopics.add(topic.id);
      }

      renderTopics();
      renderFeed();
    });
    topicFilters.appendChild(button);
  });
}

function getFilteredNews() {
  let filtered = newsItems.filter((item) =>
    item.topics.some((topic) => state.selectedTopics.has(topic))
  );

  if (!filtered.length) {
    filtered = newsItems;
  }

  if (state.feedView === "high") {
    filtered = filtered.filter((item) => item.impact === "high");
  }

  return filtered;
}

function ensureSelectedStories(filteredNews) {
  if (!state.selectedStories.length) {
    state.selectedStories = filteredNews.slice(0, 3).map((item) => item.id);
    return;
  }

  state.selectedStories = state.selectedStories.filter((id) =>
    filteredNews.some((item) => item.id === id)
  );

  if (!state.selectedStories.length) {
    state.selectedStories = filteredNews.slice(0, 3).map((item) => item.id);
  }
}

function renderFeed() {
  const filteredNews = getFilteredNews();
  ensureSelectedStories(filteredNews);
  newsFeed.innerHTML = "";

  filteredNews.forEach((item) => {
    const article = document.createElement("article");
    article.className = "news-card";

    const topicNames = item.topics
      .map((id) => topics.find((topic) => topic.id === id)?.label)
      .filter(Boolean);

    const checked = state.selectedStories.includes(item.id) ? "checked" : "";

    article.innerHTML = `
      <div class="news-meta">
        <span>${item.region}</span>
        <span class="impact-badge impact-${item.impact}">${item.impact.toUpperCase()} IMPACT</span>
      </div>
      <h3 class="story-title">${item.title}</h3>
      <p class="story-summary">${item.summary}</p>
      <div class="card-footer">
        <label class="story-tag">
          <input type="checkbox" data-story-id="${item.id}" ${checked}>
          Include in AI view
        </label>
        <span class="story-tag">${topicNames.join(" / ")}</span>
      </div>
    `;

    newsFeed.appendChild(article);
  });

  document.querySelectorAll("[data-story-id]").forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const storyId = Number(event.target.dataset.storyId);
      if (event.target.checked) {
        if (!state.selectedStories.includes(storyId)) {
          state.selectedStories.push(storyId);
        }
      } else {
        state.selectedStories = state.selectedStories.filter((id) => id !== storyId);
      }
    });
  });
}

function getSelectedStories() {
  return newsItems.filter((item) => state.selectedStories.includes(item.id));
}

function buildAnalysis(stories) {
  if (!stories.length) {
    return `
      <p><strong>No stories selected.</strong> Tick at least one headline from the feed so the AI workspace has context to analyse.</p>
    `;
  }

  const impactSummary = {
    high: stories.filter((story) => story.impact === "high").length,
    medium: stories.filter((story) => story.impact === "medium").length,
    low: stories.filter((story) => story.impact === "low").length,
  };

  const sectors = [];
  const macroTone = [];

  stories.forEach((story) => {
    if (story.topics.includes("macro")) {
      macroTone.push("rates and inflation expectations remain an active driver");
    }
    if (story.topics.includes("tech")) {
      sectors.push("semiconductors and AI infrastructure");
    }
    if (story.topics.includes("equities")) {
      sectors.push("index leadership and sector rotation");
    }
    if (story.topics.includes("fx")) {
      sectors.push("USD-sensitive cyclicals and commodity producers");
    }
    if (story.topics.includes("geopolitics")) {
      sectors.push("defence, shipping, and hedging assets");
    }
    if (story.topics.includes("earnings")) {
      sectors.push("company-specific revisions and guidance risk");
    }
  });

  const uniqueSectors = [...new Set(sectors)];
  const uniqueMacroTone = [...new Set(macroTone)];
  const watchList = stories.slice(0, 3).map((story) => story.marketReadThrough);

  return `
    <p><strong>Market setup:</strong> ${impactSummary.high} high-impact, ${impactSummary.medium} medium-impact, and ${impactSummary.low} lower-noise stories are shaping the overnight tone. ${
      uniqueMacroTone[0] || "Cross-asset sentiment is being led by headline concentration rather than one single macro catalyst."
    }.</p>
    <ul>
      <li><strong>Likely pressure points:</strong> ${uniqueSectors.slice(0, 3).join(", ") || "broad market leadership"}.</li>
      <li><strong>Bias into the open:</strong> Expect investors to reward resilient earnings visibility while fading areas exposed to rising rates, energy cost pressure, or policy uncertainty.</li>
      <li><strong>What to watch next:</strong> ${watchList.join(" ")}</li>
    </ul>
  `;
}

function buildSynthesis(stories) {
  if (!stories.length) {
    return `
      <p><strong>Morning brief unavailable.</strong> Add stories to the AI view and build the brief again.</p>
    `;
  }

  const themes = [
    {
      title: "What happened",
      detail: stories
        .slice(0, 2)
        .map((story) => story.title)
        .join(" " ),
    },
    {
      title: "Why markets care",
      detail: stories
        .slice(0, 2)
        .map((story) => story.marketReadThrough)
        .join(" "),
    },
    {
      title: "Desk handoff",
      detail: "Use this feed to separate signal from noise: start with high-impact stories, check whether the same theme appears across rates, equities, and commodities, then focus the open on where narratives are reinforcing each other.",
    },
  ];

  return `
    <ul>
      ${themes
        .map(
          (theme) =>
            `<li><strong>${theme.title}:</strong> ${theme.detail}</li>`
        )
        .join("")}
    </ul>
  `;
}

function addChatMessage(role, text) {
  const row = document.createElement("div");
  row.className = `chat-row ${role}`;
  row.innerHTML = `
    ${role === "assistant" ? '<div class="chat-avatar">AI</div>' : ""}
    <div class="chat-bubble">${text}</div>
    ${role === "user" ? '<div class="chat-avatar">You</div>' : ""}
  `;
  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function buildChatReply(prompt) {
  const stories = getSelectedStories();
  const story = stories[0] || getFilteredNews()[0];
  const lowerPrompt = prompt.toLowerCase();

  if (lowerPrompt.includes("risk")) {
    return `The most immediate risk is that ${story.title.toLowerCase()}. If that theme broadens, watch whether it changes sector leadership rather than just creating a one-headline spike.`;
  }

  if (lowerPrompt.includes("summary") || lowerPrompt.includes("brief")) {
    return `Overnight tone is being set by ${stories.length || 1} selected stories. The cleanest takeaway is to monitor whether macro pressure, policy risk, and earnings revisions are moving together or fading by the cash open.`;
  }

  if (lowerPrompt.includes("trade") || lowerPrompt.includes("position")) {
    return `A sensible framing is to pair offense with protection: lean into the themes getting confirmed overnight, but keep hedges around areas exposed to rates, oil, or regulatory headlines.`;
  }

  return `Based on the selected news, the market is likely to focus on ${story.marketReadThrough.toLowerCase()} Ask for risk, summary, or positioning if you want a more specific read.`;
}

document.querySelectorAll(".toggle-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".toggle-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.feedView = button.dataset.view;
    renderFeed();
  });
});

analyseButton.addEventListener("click", () => {
  const stories = getSelectedStories();
  analysisOutput.classList.remove("muted");
  analysisStatus.textContent = "Analysis ready";
  analysisOutput.innerHTML = buildAnalysis(stories);
});

synthesisButton.addEventListener("click", () => {
  const stories = getSelectedStories();
  synthesisOutput.classList.remove("muted");
  synthesisOutput.innerHTML = buildSynthesis(stories);
});

focusButton.addEventListener("click", () => {
  const stories = getSelectedStories();
  const focusPoints = stories
    .filter((story) => story.impact === "high")
    .map((story) => `<li><strong>${story.region}:</strong> ${story.marketReadThrough}</li>`)
    .join("");

  synthesisOutput.classList.remove("muted");
  synthesisOutput.innerHTML = focusPoints
    ? `<ul>${focusPoints}</ul>`
    : "<p><strong>No high-impact cross-market risks</strong> are selected right now. Add more macro or geopolitical stories to sharpen the risk map.</p>";
});

resetTopicsButton.addEventListener("click", () => {
  state.selectedTopics = new Set(topics.map((topic) => topic.id));
  renderTopics();
  renderFeed();
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const prompt = chatInput.value.trim();
  if (!prompt) {
    return;
  }

  addChatMessage("user", prompt);
  addChatMessage("assistant", buildChatReply(prompt));
  chatInput.value = "";
});

addChatMessage(
  "assistant",
  "Ask for a market brief, the biggest overnight risk, or how a story could affect positioning. I'll respond using the stories currently selected in the feed."
);

renderTopics();
renderFeed();
