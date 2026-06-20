const accounts = [
  {
    name: "Northstar Cloud",
    status: "High intent",
    fit: "Strong fit",
    signal: 86,
    content: 74,
    ai: 42,
    sales: 81,
    timeline: [
      ["Today", "Read the cloud migration pricing page twice."],
      ["Yesterday", "Downloaded the security guide."],
      ["3 days ago", "Compared your brand with two competitors in AI search."]
    ],
    graph: ["CRM opportunity open", "Pricing page visited", "Security guide downloaded"],
    action: "Ask sales to send a security-led cloud migration case study and offer a 20-minute technical review.",
    proof: "Northstar Cloud is moving from research to comparison. Security content appears to be helping the buying team move forward.",
    contentRows: [
      ["Security guide", "Downloaded", "High"],
      ["Cloud pricing page", "Visited twice", "High"],
      ["Migration blog post", "Read once", "Medium"]
    ],
    aiRows: [
      ["Cloud migration vendor", "Mentioned", "Weak"],
      ["Secure cloud partner", "Not mentioned", "Risk"],
      ["IT modernization platform", "Mentioned", "Medium"]
    ]
  },
  {
    name: "BrightOps Systems",
    status: "Needs education",
    fit: "Good fit",
    signal: 61,
    content: 68,
    ai: 55,
    sales: 49,
    timeline: [
      ["Today", "Opened two emails about automation cost savings."],
      ["2 days ago", "Visited the integration page."],
      ["Last week", "Read a blog post about reducing support workload."]
    ],
    graph: ["Email engagement rising", "Integration interest", "No pricing visit yet"],
    action: "Send a plain-English guide that explains business impact, not product features.",
    proof: "BrightOps Systems is interested but not ready for a sales-heavy message. Education is the better next step.",
    contentRows: [
      ["Automation cost guide", "Email opened", "Medium"],
      ["Integration page", "Visited", "Medium"],
      ["Support workload blog", "Read", "Low"]
    ],
    aiRows: [
      ["Automation software", "Mentioned", "Medium"],
      ["Support cost reduction", "Not mentioned", "Risk"],
      ["Workflow automation vendor", "Mentioned", "Medium"]
    ]
  },
  {
    name: "Atlas Data Works",
    status: "Brand risk",
    fit: "Possible fit",
    signal: 48,
    content: 39,
    ai: 18,
    sales: 33,
    timeline: [
      ["Today", "AI search described the product using outdated wording."],
      ["Yesterday", "Visited a competitor comparison page."],
      ["4 days ago", "Read one customer review but did not return."]
    ],
    graph: ["Outdated AI answer", "Competitor comparison visit", "Low return activity"],
    action: "Fix public messaging and publish a current comparison page before sales outreach.",
    proof: "Atlas Data Works may be receiving weak or outdated information before speaking with sales.",
    contentRows: [
      ["Customer review", "Read", "Low"],
      ["Comparison page", "Competitor visited", "Risk"],
      ["Product overview", "No recent visit", "Low"]
    ],
    aiRows: [
      ["Data platform vendor", "Wrong wording", "Risk"],
      ["Enterprise analytics tool", "Not mentioned", "Risk"],
      ["Cloud data partner", "Mentioned", "Weak"]
    ]
  }
];

const state = {
  selectedIndex: 0,
  view: "command",
  session: null
};

let supabaseClient = null;

const accountList = document.querySelector("#accountList");
const accountName = document.querySelector("#accountName");
const accountStatus = document.querySelector("#accountStatus");
const fitBadge = document.querySelector("#fitBadge");
const signalScore = document.querySelector("#signalScore");
const contentImpact = document.querySelector("#contentImpact");
const aiVisibility = document.querySelector("#aiVisibility");
const salesReadiness = document.querySelector("#salesReadiness");
const timeline = document.querySelector("#timeline");
const nextAction = document.querySelector("#nextAction");
const proofText = document.querySelector("#proofText");
const truthGraph = document.querySelector("#truthGraph");
const contentTable = document.querySelector("#contentTable");
const aiTable = document.querySelector("#aiTable");
const exportButton = document.querySelector("#exportButton");
const refreshButton = document.querySelector("#refreshButton");
const lastUpdated = document.querySelector("#lastUpdated");
const navButtons = document.querySelectorAll(".nav-button");
const views = document.querySelectorAll(".view");
const authToggleButton = document.querySelector("#authToggleButton");
const authPanel = document.querySelector("#authPanel");
const authForm = document.querySelector("#authForm");
const signUpButton = document.querySelector("#signUpButton");
const emailInput = document.querySelector("#emailInput");
const passwordInput = document.querySelector("#passwordInput");
const authMessage = document.querySelector("#authMessage");
const dataState = document.querySelector("#dataState");
const dataStateNote = document.querySelector("#dataStateNote");

function activeAccount() {
  return accounts[state.selectedIndex];
}

function pillClass(value) {
  const text = value.toLowerCase();
  if (text.includes("risk") || text.includes("weak") || text.includes("wrong")) return "red";
  if (text.includes("medium") || text.includes("possible") || text.includes("good")) return "gold";
  return "green";
}

function renderList() {
  accountList.innerHTML = "";

  accounts.forEach((account, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `account-card${index === state.selectedIndex ? " active" : ""}`;
    button.innerHTML = `
      <strong>${account.name}<span class="pill ${pillClass(account.status)}">${account.signal}</span></strong>
      <span>${account.status} &middot; ${account.fit}</span>
    `;
    button.addEventListener("click", () => {
      state.selectedIndex = index;
      render();
    });
    accountList.appendChild(button);
  });
}

function renderDetail() {
  const account = activeAccount();

  accountName.textContent = account.name;
  accountStatus.textContent = account.status;
  fitBadge.textContent = account.fit;
  signalScore.textContent = account.signal;
  contentImpact.textContent = account.content;
  aiVisibility.textContent = account.ai;
  salesReadiness.textContent = account.sales;
  nextAction.textContent = account.action;
  proofText.textContent = account.proof;

  timeline.innerHTML = "";
  account.timeline.forEach(([date, text]) => {
    const item = document.createElement("li");
    item.innerHTML = `<small>${date}</small>${text}`;
    timeline.appendChild(item);
  });
}

function renderTruthGraph() {
  const account = activeAccount();
  truthGraph.innerHTML = "";

  account.graph.forEach((signal, index) => {
    const row = document.createElement("div");
    row.className = "graph-row";
    row.innerHTML = `
      <strong>${account.name}</strong>
      <span>${signal}</span>
      <span class="pill green">Linked signal ${index + 1}</span>
    `;
    truthGraph.appendChild(row);
  });
}

function renderTable(target, rows) {
  target.innerHTML = `
    <div class="data-row header">
      <div>Item</div>
      <div>Signal</div>
      <div>Impact</div>
    </div>
  `;

  rows.forEach(([item, signal, impact]) => {
    const row = document.createElement("div");
    row.className = "data-row";
    row.innerHTML = `
      <strong>${item}</strong>
      <span>${signal}</span>
      <span class="pill ${pillClass(impact)}">${impact}</span>
    `;
    target.appendChild(row);
  });
}

function renderViews() {
  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === state.view);
  });

  views.forEach((view) => {
    view.classList.toggle("active", view.id === state.view);
  });
}

function reportForAccount(account) {
  return [
    "SignalLedger proof report",
    `Account: ${account.name}`,
    `Status: ${account.status}`,
    `Fit: ${account.fit}`,
    `Buying signal: ${account.signal}`,
    `Content impact: ${account.content}`,
    `AI visibility: ${account.ai}`,
    `Sales readiness: ${account.sales}`,
    `Next action: ${account.action}`,
    `Leadership proof: ${account.proof}`
  ].join("\n");
}

function setAuthMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.classList.toggle("error", isError);
}

function updateAuthUi() {
  const user = state.session?.user;
  authToggleButton.textContent = user ? "Sign out" : "Sign in";
  dataState.textContent = user ? "Supabase connected" : "Demo data ready";
  dataStateNote.textContent = user
    ? `Signed in as ${user.email}`
    : "Sign in to save proof reports to Supabase.";
}

async function loadSupabaseConfig() {
  if (!window.supabase) {
    setAuthMessage("Supabase client could not load.", true);
    return;
  }

  try {
    const response = await fetch("/api/config");
    if (!response.ok) throw new Error("Missing Supabase config");
    const config = await response.json();

    if (!config.supabaseUrl || !config.supabasePublishableKey) {
      throw new Error("Missing Supabase URL or publishable key");
    }

    supabaseClient = window.supabase.createClient(
      config.supabaseUrl,
      config.supabasePublishableKey
    );

    const { data } = await supabaseClient.auth.getSession();
    state.session = data.session;
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      state.session = session;
      updateAuthUi();
    });
    updateAuthUi();
  } catch (error) {
    setAuthMessage("Supabase needs SUPABASE_URL in Vercel env before login works.", true);
  }
}

async function signInWithPassword(event) {
  event.preventDefault();
  if (!supabaseClient) {
    setAuthMessage("Supabase is not configured yet.", true);
    return;
  }

  setAuthMessage("Signing in...");
  const { error } = await supabaseClient.auth.signInWithPassword({
    email: emailInput.value,
    password: passwordInput.value
  });

  if (error) {
    setAuthMessage(error.message, true);
    return;
  }

  authPanel.hidden = true;
  setAuthMessage("Signed in.");
}

async function signUpWithPassword() {
  if (!supabaseClient) {
    setAuthMessage("Supabase is not configured yet.", true);
    return;
  }

  setAuthMessage("Creating account...");
  const { error } = await supabaseClient.auth.signUp({
    email: emailInput.value,
    password: passwordInput.value
  });

  if (error) {
    setAuthMessage(error.message, true);
    return;
  }

  setAuthMessage("Account created. Check your email if confirmation is required.");
}

async function saveReport(account, report) {
  if (!supabaseClient || !state.session?.user) return;

  const { error } = await supabaseClient.from("saved_reports").insert({
    account_name: account.name,
    status: account.status,
    fit: account.fit,
    buying_signal: account.signal,
    content_impact: account.content,
    ai_visibility: account.ai,
    sales_readiness: account.sales,
    next_action: account.action,
    proof_text: account.proof,
    report_text: report
  });

  if (error) throw error;
}

function render() {
  const account = activeAccount();
  renderList();
  renderDetail();
  renderTruthGraph();
  renderTable(contentTable, account.contentRows);
  renderTable(aiTable, account.aiRows);
  renderViews();
}

navButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    renderViews();
  });
});

refreshButton.addEventListener("click", () => {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  lastUpdated.textContent = `Updated ${time}`;
  refreshButton.textContent = "Signals refreshed";
  setTimeout(() => {
    refreshButton.textContent = "Refresh signals";
  }, 1600);
});

exportButton.addEventListener("click", () => {
  const account = activeAccount();
  const report = reportForAccount(account);

  if (state.session?.user) {
    saveReport(account, report).then(() => {
      setAuthMessage("Report saved to Supabase.");
    }).catch((error) => {
      setAuthMessage(`Report was copied, but not saved: ${error.message}`, true);
    });
  }

  if (!navigator.clipboard) {
    exportButton.textContent = "Report ready";
    setTimeout(() => {
      exportButton.textContent = "Export proof report";
    }, 1800);
    return;
  }

  navigator.clipboard.writeText(report).then(() => {
    exportButton.textContent = "Report copied";
    setTimeout(() => {
      exportButton.textContent = "Export proof report";
    }, 1800);
  }).catch(() => {
    exportButton.textContent = "Report ready";
    setTimeout(() => {
      exportButton.textContent = "Export proof report";
    }, 1800);
  });
});

authToggleButton.addEventListener("click", async () => {
  if (state.session?.user && supabaseClient) {
    await supabaseClient.auth.signOut();
    setAuthMessage("Signed out.");
    return;
  }

  authPanel.hidden = !authPanel.hidden;
});

authForm.addEventListener("submit", signInWithPassword);
signUpButton.addEventListener("click", signUpWithPassword);

render();
loadSupabaseConfig();
