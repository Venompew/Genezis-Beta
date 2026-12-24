"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const crypto = require("node:crypto");
const { spawn, execFileSync } = require("node:child_process");

const ROOT = __dirname;
const LOG_PATH = path.join(ROOT, "enemy-eye.log");
for (const method of ["log", "warn", "error"]) {
  const writeConsole = console[method].bind(console);
  console[method] = (...args) => {
    const line = args.map((value) => {
      if (typeof value === "string") return value;
      if (value instanceof Error) return value.stack || value.message;
      try { return JSON.stringify(value); } catch (_) { return String(value); }
    }).join(" ");
    try { fs.appendFileSync(LOG_PATH, `${new Date().toISOString()} [${method.toUpperCase()}] ${line}\n`, "utf8"); } catch (_) {}
    writeConsole(...args);
  };
}
const CONFIG_PATH = path.join(ROOT, "config.json");
const TEMPLATE_PATH = path.join(ROOT, "config.example.json");
const ENEMY_LIST_PATH = path.join(ROOT, "enemy-list.json");
const ENEMY_LIST_TEMPLATE_PATH = path.join(ROOT, "enemy-list.example.json");
const MONITORS_PATH = path.join(ROOT, "monitors.json");
const MONITORS_TEMPLATE_PATH = path.join(ROOT, "monitors.example.json");
const DISCORD_PATH = path.join(ROOT, "discord.json");
const DISCORD_TEMPLATE_PATH = path.join(ROOT, "discord.example.json");
const GUILD_MEMBERS_PATH = path.join(ROOT, "guild-members.json");
const UPDATE_STATE_PATH = path.join(ROOT, ".enemy-eye-update.json");
const COMMAND_CHARACTER_NAME = "Purage Power";
const REPOSITORY = "Venompew/Genezis-Beta";
const UPDATE_BRANCH = "main";
const UPDATE_FILES = [
  ".gitignore",
  "config.example.json",
  "discord.example.json",
  "enemy-eye.js",
  "enemy-list.example.json",
  "guild-members.json",
  "monitors.example.json",
  "README.md",
  "start-enemy-eye.cmd"
];
const SCAN_INTERVAL_MS = 1500;
const PRESENCE_TTL_MS = 15000;

const EXTRACT_SNAPSHOT = `(async () => {
  let client; let constants;
  try { if (typeof ghazeTLjso !== "undefined") client = ghazeTLjso; } catch (_) {}
  try { if (typeof vIDEpOgqui !== "undefined") client = vIDEpOgqui; } catch (_) {}
  try { if (!client && typeof RQhONpSCpA !== "undefined") client = RQhONpSCpA; } catch (_) {}
  try { if (!client && typeof kdTVlpGms !== "undefined") client = kdTVlpGms; } catch (_) {}
  try { if (!client && typeof JSUSspbkP !== "undefined") client = JSUSspbkP; } catch (_) {}
  try { if (!client && typeof ZwRBLGaPEU !== "undefined") client = ZwRBLGaPEU; } catch (_) {}
  try { if (!client && typeof TOWGeaQbX !== "undefined") client = TOWGeaQbX; } catch (_) {}
  try { if (typeof CONST !== "undefined") constants = CONST; } catch (_) {}
  try { if (!client && typeof HdgOflWLmsR !== "undefined") client = HdgOflWLmsR; } catch (_) {}
  client = client || globalThis.ghazeTLjso || globalThis.vIDEpOgqui || globalThis.RQhONpSCpA || globalThis.kdTVlpGms || globalThis.JSUSspbkP || globalThis.ZwRBLGaPEU || globalThis.TOWGeaQbX || globalThis.HdgOflWLmsR;
  constants = constants || globalThis.CONST;
  // Minibia changes its obfuscated client global between builds. Resolve it
  // from the boot script currently loaded in this tab instead of relying only
  // on a manually maintained list of global names.
  if (!client && Date.now() - (globalThis.__enemyEyeClientLookupAt || 0) >= 30000) {
    const bootScript = [...performance.getEntriesByType("resource")].reverse().find(entry => /\\/src\\/core\\/index\\.js(?:[?#]|$)/.test(entry.name));
    if (bootScript) {
      globalThis.__enemyEyeClientLookupAt = Date.now();
      try {
        const response = await fetch(bootScript.name, { cache: "force-cache", signal: AbortSignal.timeout(3000) });
        if (response.ok) {
          const source = await response.text();
                    const match = source.match(/([A-Za-z_$][\\w$]*)\\s*=\\s*new\\s+[A-Za-z_$][\\w$]*\\s*\\(/);
          if (match) {
            globalThis.__enemyEyeClientGlobalName = match[1];
            try { client = globalThis[match[1]]; } catch (_) {}
            if (!client) { try { client = eval(match[1]); } catch (_) {} }
          }
        }
      } catch (_) {}
    }
  }
  if (!client && globalThis.__enemyEyeClientGlobalName) {
    try { client = globalThis[globalThis.__enemyEyeClientGlobalName]; } catch (_) {}
    if (!client) { try { client = eval(globalThis.__enemyEyeClientGlobalName); } catch (_) {} }
  }
  if (!client) {
    try {
      for (const key of Object.getOwnPropertyNames(globalThis)) {
        let candidate;
        try { candidate = globalThis[key]; } catch (_) { continue; }
        if (candidate && typeof candidate === "object" && candidate.player &&
            candidate.world) {
          client = candidate;
          break;
        }
      }
    } catch (_) {}
  }
  const queue = globalThis.__enemyEyePrivateMessages || (globalThis.__enemyEyePrivateMessages = []);
  const serverQueue = globalThis.__enemyEyeServerMessages || (globalThis.__enemyEyeServerMessages = []);
  let hookState = globalThis.__enemyEyePrivateHookInstalled ? "installed" : (globalThis.__enemyEyePrivateHookState || "handler-not-found");
  const wrapHandler = (owner) => {
    if (!owner) return false;
    let handler; try { handler = owner.handleReceivePrivateMessage; } catch (_) { return false; }
    if (typeof handler !== "function") return false;
    if (handler.__enemyEyeWrapped) return true;
    const wrapped = function(payload, ...rest) {
      try {
        const candidates = [payload, ...rest];
        for (const candidate of candidates) {
          if (!candidate || typeof candidate !== "object") continue;
          const name = candidate.name || candidate.playerName || candidate.sender;
          const message = candidate.message || candidate.text;
          if (typeof name === "string" && typeof message === "string") {
            if (queue.length < 50) queue.push({name, message, at: Date.now()});
            break;
          }
        }
      } catch (_) {}
      return handler.call(this, payload, ...rest);
    };
    wrapped.__enemyEyeWrapped = true;
    try { owner.handleReceivePrivateMessage = wrapped; if (owner.handleReceivePrivateMessage === wrapped) { globalThis.__enemyEyePrivateHookInstalled = true; return true; } } catch (_) {}
    return false;
  };
  const wrapServerMessages = (owner) => {
    if (!owner) return;
    let handler; try { handler = owner.handleServerMessage; } catch (_) { return; }
    if (typeof handler !== "function" || handler.__enemyEyeServerWrapped) return;
    const wrapped = function(message, ...rest) {
      try { if (typeof message === "string" && serverQueue.length < 100) serverQueue.push({message, at: Date.now()}); } catch (_) {}
      return handler.call(this, message, ...rest);
    };
    wrapped.__enemyEyeServerWrapped = true;
    try { owner.handleServerMessage = wrapped; } catch (_) {}
  };
  const wrapConsoleMessages = (owner) => {
    if (!owner) return;
    let handler; try { handler = owner.addConsoleMessage; } catch (_) { return; }
    if (typeof handler !== "function") return;
    if (handler.__enemyEyeConsoleWrapped) { globalThis.__enemyEyeConsoleHookInstalled = true; return; }
    const wrapped = function(message, ...rest) {
      try {
        if (typeof message === "string" && serverQueue.length < 100) {
          const previous = serverQueue[serverQueue.length - 1];
          if (!previous || previous.message !== message || Date.now() - previous.at > 25) serverQueue.push({message, at: Date.now()});
        }
      } catch (_) {}
      return handler.call(this, message, ...rest);
    };
    wrapped.__enemyEyeConsoleWrapped = true;
    try { owner.addConsoleMessage = wrapped; if (owner.addConsoleMessage === wrapped) globalThis.__enemyEyeConsoleHookInstalled = true; } catch (_) {}
  };
  const managers = [client && client.xFvdLuRunrrx, client && client.kvOKIifhynZS];
  let managerFound = managers.some(Boolean), packetHandlerFound = false;
  for (const manager of managers) { try { if (manager && manager.packetHandler) packetHandlerFound = true; if (manager && manager.packetHandler) wrapServerMessages(manager.packetHandler); if (wrapHandler(manager && manager.packetHandler)) { hookState = "installed"; break; } } catch (_) {} }
  const readConsoleChannel = (channel) => {
    if (!channel || !Array.isArray(channel.__contents)) return false;
    globalThis.__enemyEyeConsoleChannel = channel;
    globalThis.__enemyEyeConsoleChannelFound = true;
    const seenEntries = globalThis.__enemyEyeSeenConsoleEntries || (globalThis.__enemyEyeSeenConsoleEntries = new WeakSet());
    for (const entry of channel.__contents) {
      if (!entry || typeof entry !== "object" || seenEntries.has(entry)) continue;
      if (typeof entry.message !== "string") { seenEntries.add(entry); continue; }
      if (serverQueue.length >= 100) break;
      seenEntries.add(entry);
      const at = entry.__time && typeof entry.__time.getTime === "function" ? Number(entry.__time.getTime()) : Date.now();
      serverQueue.push({ message: entry.message, at });
    }
    return true;
  };
  try {
    const directChatManager = client && client.zDCMyQpIigq && client.zDCMyQpIigq.uMZoNlzMv;
    if (directChatManager) wrapConsoleMessages(directChatManager);
    if (directChatManager && typeof directChatManager.getChannel === "function") readConsoleChannel(directChatManager.getChannel("Console"));
  } catch (_) {}
  try { if (globalThis.__enemyEyeConsoleChannel) readConsoleChannel(globalThis.__enemyEyeConsoleChannel); } catch (_) {}
  const hookScanDue = Date.now() - (globalThis.__enemyEyeLastHookScanAt || 0) >= 5000;
  const shouldSearch = ((!globalThis.__enemyEyePrivateHookInstalled || !globalThis.__enemyEyeConsoleHookInstalled || !globalThis.__enemyEyeConsoleChannelFound) || Date.now() - (globalThis.__enemyEyeLastHookScanAt || 0) >= 30000) && hookScanDue;
  if (shouldSearch) globalThis.__enemyEyeLastHookScanAt = Date.now();
  if (!globalThis.__enemyEyePrivateHookInstalled && !shouldSearch) hookState = globalThis.__enemyEyePrivateHookState || "searching";
  const pending = shouldSearch ? [ {value:client,depth:0} ] : []; let cursor=0; const seen=new WeakSet(); let inspected=0;
  while(cursor<pending.length&&inspected++<20000){const item=pending[cursor++],value=item.value,depth=item.depth;if(!value||(typeof value!=="object"&&typeof value!=="function")||seen.has(value)||depth>12)continue;seen.add(value);let keys;try{keys=Object.getOwnPropertyNames(value);}catch(_){continue;}
    try { if (typeof value.getChannel === "function") readConsoleChannel(value.getChannel("Console")); } catch (_) {}
    try { if (value.name === "Console" && Array.isArray(value.__contents)) readConsoleChannel(value); } catch (_) {}
    for(const key of keys){let child;try{child=value[key];}catch(_){continue;}
      if(key==="handleReceivePrivateMessage"&&typeof child==="function"&&!child.__enemyEyeWrapped){if(wrapHandler(value))hookState="installed";}
      if(key==="handleServerMessage"&&typeof child==="function"&&!child.__enemyEyeServerWrapped)wrapServerMessages(value);
      if(key==="addConsoleMessage"&&typeof child==="function"&&!child.__enemyEyeConsoleWrapped)wrapConsoleMessages(value);
      if(key==="packetHandler"&&child&&(typeof child==="object"||typeof child==="function")&&wrapHandler(child))hookState="installed";
      if(child&&(typeof child==="object"||typeof child==="function")&&depth<12&&key!=="window"&&key!=="document"&&key!=="parent")pending.push({value:child,depth:depth+1});
    }
    if(depth<12){let proto;try{proto=Object.getPrototypeOf(value);}catch(_){}if(proto&&proto!==Object.prototype&&proto!==Function.prototype)pending.push({value:proto,depth:depth+1});}
  }
  if (globalThis.__enemyEyePrivateHookInstalled) hookState = "installed";
  else if (shouldSearch) hookState = !managerFound ? "network-manager-not-found" : !packetHandlerFound ? "packet-handler-not-found" : "message-handler-not-found";
  globalThis.__enemyEyePrivateHookState = hookState;
  const hookDiagnostic = !globalThis.__enemyEyePrivateHookInstalled ? Object.getOwnPropertyNames(client || {}).filter(key => /network|socket|connection|packet|message|channel|server/i.test(key)).slice(0,20).join(",") : "";
  if (client) globalThis.__enemyEyeClientRef = client;
  const privateMessages=queue.splice(0,20);
  const serverMessages=serverQueue.splice(0,40);
  if(!client)return{state:"waiting",playerName:"",players:[],privateMessages,privateMessageHookState:"client-not-found",diagnostic:"client global not found"};
  if(!client.world)return{state:"waiting",playerName:"",players:[],privateMessages,privateMessageHookState:hookState,privateMessageHookDiagnostic:hookDiagnostic,diagnostic:"client found; world not initialized"};
  if(!client.player)return{state:"waiting",playerName:"",players:[],privateMessages,privateMessageHookState:hookState,privateMessageHookDiagnostic:hookDiagnostic,diagnostic:"world found; player not initialized"};
  const playerType=constants&&constants.TYPES&&Number.isFinite(constants.TYPES.PLAYER)?constants.TYPES.PLAYER:0,selfId=client.player.id,players=[],creatures=client.world.activeCreatures||{};
  const vocations={1:"Knight",2:"Paladin",3:"Sorcerer",4:"Druid",5:"Elite Knight",6:"Royal Paladin",7:"Master Sorcerer",8:"Elder Druid"};
  for(const creature of Object.values(creatures)){if(!creature||creature.type!==playerType)continue;if(selfId!==undefined&&String(creature.id)===String(selfId))continue;if(typeof creature.name==="string"&&creature.name.trim()){const vocationId=Number(creature.vocation);players.push({name:creature.name.trim(),level:Number.isFinite(Number(creature.level))&&Number(creature.level)>0?Number(creature.level):null,vocation:vocations[vocationId]||""});}}
  const playerState=client.player.state||{},mana=Number(playerState.mana),maxMana=Number(playerState.maxMana);
  return{state:"ready",playerName:String(client.player.name||""),mana:Number.isFinite(mana)?mana:null,maxMana:Number.isFinite(maxMana)?maxMana:null,players:[...new Set(players)],privateMessages,serverMessages,privateMessageHookState:hookState,privateMessageHookDiagnostic:hookDiagnostic,consoleChannelFound:!!globalThis.__enemyEyeConsoleChannelFound};
})()`

function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function expandEnvironment(value) {
  return value.replace(/%([^%]+)%/g, (match, key) => process.env[key] || match);
}

function githubToken() {
  const environmentToken = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  if (environmentToken) return environmentToken.trim();
  try {
    return execFileSync("gh", ["auth", "token", "--hostname", "github.com"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], windowsHide: true
    }).trim();
  } catch (_) {
    return "";
  }
}

async function githubApi(url, token) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Enemy-Eye-Updater"
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
  return response.json();
}

async function updateFromGithub() {
  const token = githubToken();
  try {
    const repositoryUrl = `https://api.github.com/repos/${REPOSITORY}`;
    const latest = await githubApi(`${repositoryUrl}/commits/${UPDATE_BRANCH}`, token);
    const latestSha = latest.sha;
    if (!/^[a-f0-9]{40}$/i.test(latestSha || "")) throw new Error("GitHub returned an invalid commit id.");

    let installedSha = "";
    try { installedSha = JSON.parse(fs.readFileSync(UPDATE_STATE_PATH, "utf8")).commit || ""; } catch (_) {}
    if (installedSha === latestSha) {
      console.log(`Enemy Eye is up to date (${latestSha.slice(0, 7)}).`);
      return false;
    }

    console.log(`Updating Enemy Eye from ${REPOSITORY} (${latestSha.slice(0, 7)})...`);
    const pending = [];
    for (const relativePath of UPDATE_FILES) {
      const file = await githubApi(`${repositoryUrl}/contents/${encodeURIComponent(relativePath).replace(/%2F/g, "/")}?ref=${latestSha}`, token);
      if (file.type !== "file" || typeof file.content !== "string") throw new Error(`Could not download ${relativePath}.`);
      const content = Buffer.from(file.content.replace(/\s/g, ""), "base64");
      const destination = path.join(ROOT, relativePath);
      const temporary = `${destination}.enemy-eye-${process.pid}.tmp`;
      fs.writeFileSync(temporary, content);
      pending.push({ temporary, destination });
    }

    for (const file of pending) fs.renameSync(file.temporary, file.destination);
    fs.writeFileSync(UPDATE_STATE_PATH, `${JSON.stringify({ commit: latestSha }, null, 2)}\n`, "utf8");
    return true;
  } catch (error) {
    console.error(`Auto-update failed: ${error.message}`);
    return false;
  }
}

async function restartUpdatedProgram() {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [__filename, ...process.argv.slice(2)], {
      cwd: ROOT,
      stdio: "inherit",
      windowsHide: false
    });
    child.once("error", reject);
    child.once("spawn", resolve);
  });
  process.exit(0);
}

function readJson(filePath, fallback) {
  return fs.existsSync(filePath) ? JSON.parse(fs.readFileSync(filePath, "utf8")) : fallback;
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function watchedConfigFiles() {
  return [CONFIG_PATH, ENEMY_LIST_PATH, MONITORS_PATH, DISCORD_PATH, GUILD_MEMBERS_PATH];
}

function ensureLocalFiles() {
  let legacyConfig = {};
  if (fs.existsSync(CONFIG_PATH)) {
    try { legacyConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")); } catch (_) {}
  } else {
    fs.copyFileSync(TEMPLATE_PATH, CONFIG_PATH);
  }

  if (!fs.existsSync(MONITORS_PATH)) {
    let monitors = Array.isArray(legacyConfig.monitors) ? legacyConfig.monitors : null;
    if (!monitors && String(legacyConfig.playerName || "").trim()) {
      monitors = [{
        playerName: legacyConfig.playerName,
        locationLabel: legacyConfig.locationLabel || "Kazo North Bless"
      }];
    }
    if (monitors) writeJson(MONITORS_PATH, monitors);
    else fs.copyFileSync(MONITORS_TEMPLATE_PATH, MONITORS_PATH);
  }

  if (!fs.existsSync(DISCORD_PATH)) {
    if (legacyConfig.discordWebhookUrl) writeJson(DISCORD_PATH, { webhookUrl: legacyConfig.discordWebhookUrl });
    else fs.copyFileSync(DISCORD_TEMPLATE_PATH, DISCORD_PATH);
  }

  if (!fs.existsSync(ENEMY_LIST_PATH)) {
    const enemyList = {
      enemyNames: Array.isArray(legacyConfig.enemyNames) ? legacyConfig.enemyNames : [],
      enemyGuilds: legacyConfig.enemyGuilds && typeof legacyConfig.enemyGuilds === "object" ? legacyConfig.enemyGuilds : {},
      statusGuilds: Array.isArray(legacyConfig.statusGuilds) ? legacyConfig.statusGuilds : [],
      allyGuilds: Array.isArray(legacyConfig.allyGuilds) ? legacyConfig.allyGuilds : []
    };
    if (enemyList.enemyNames.length || Object.keys(enemyList.enemyGuilds).length || (enemyList.statusGuilds.length || enemyList.allyGuilds.length)) {
      writeJson(ENEMY_LIST_PATH, enemyList);
    } else {
      fs.copyFileSync(ENEMY_LIST_TEMPLATE_PATH, ENEMY_LIST_PATH);
    }
  }
}

function readConfig() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  if (Number(config.startupGameTabs) === 12 && config.startupGameTabsDefaultMigrated !== true) {
    config.startupGameTabs = 4;
    config.startupGameTabsDefaultMigrated = true;
    try { fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + "\n", "utf8"); } catch (_) {}
  }
  const enemyList = readJson(ENEMY_LIST_PATH, {});
  const roster = readJson(GUILD_MEMBERS_PATH, {});
  const discord = readJson(DISCORD_PATH, {});
  config.enemyGuilds = { ...(enemyList.enemyGuilds || {}), ...(roster.enemyGuilds || {}) };
  config.chromePath = path.resolve(expandEnvironment(config.chromePath));
  config.profilePath = path.resolve(expandEnvironment(config.profilePath));
  config.debugPort = Number(config.debugPort) || 9334;
  config.startupGameTabs = Math.max(1, Math.min(20, Number(config.startupGameTabs) || 4));
  config.loginWaitMinutes = Math.max(1, Number(config.loginWaitMinutes) || 240);
  config.lowRamMode = config.lowRamMode !== false;
  config.keepGameDrawingInBackground = config.keepGameDrawingInBackground !== false;
  config.backgroundTabsAtFullSpeed = config.backgroundTabsAtFullSpeed !== false;
  config.antiConnectionLoss = config.antiConnectionLoss !== false;
  config.antiConnectionLossIntervalMinutes = Math.max(5, Number(config.antiConnectionLossIntervalMinutes) || 5);
  config.manaF3Enabled = config.manaF3Enabled !== false;
  config.manaF3Threshold = Math.max(0, Number(config.manaF3Threshold) || 20);
  config.manaF3CooldownSeconds = Math.max(1, Number(config.manaF3CooldownSeconds) || 10);
  config.massEnemyAlertEnabled = config.massEnemyAlertEnabled !== false;
  config.massEnemyAlertThreshold = Math.max(2, Number(config.massEnemyAlertThreshold) || 5);
  config.massEnemyAlertWindowSeconds = Math.max(10, Number(config.massEnemyAlertWindowSeconds) || 60);
  config.massEnemyAlertCooldownMinutes = Math.max(1, Number(config.massEnemyAlertCooldownMinutes) || 15);
  config.alarmRequestTimeoutMinutes = Math.max(1, Number(config.alarmRequestTimeoutMinutes) || 60);
  config.hourlyStatusSummaryEnabled = config.hourlyStatusSummaryEnabled !== false;
  config.hourlyStatusSummaryIntervalMinutes = Math.max(1, Number(config.hourlyStatusSummaryIntervalMinutes) || 60);
  config.locationLabel = "Kazo North Bless";
  config.playerName = "";
  config.enemyGuilds = config.enemyGuilds && typeof config.enemyGuilds === "object" && !Array.isArray(config.enemyGuilds)
    ? Object.fromEntries(Object.entries(config.enemyGuilds).map(([guild, names]) => [
      String(guild).trim(), Array.isArray(names) ? [...new Set(names.map((name) => String(name).trim()).filter(Boolean))] : []
    ]))
    : {};
  config.statusGuilds = Array.isArray(enemyList.statusGuilds) ? enemyList.statusGuilds.map((name) => String(name).trim()).filter(Boolean) : [];
  config.allyNames = Array.isArray(enemyList.allyNames) ? [...new Set(enemyList.allyNames.map((name) => String(name).trim()).filter(Boolean))] : [];
  config.allyGuilds = [...new Set([
    ...config.statusGuilds,
    ...(Array.isArray(enemyList.allyGuilds) ? enemyList.allyGuilds.map((name) => String(name).trim()).filter(Boolean) : [])
  ])];
  const allyGuildKeys = new Set(config.allyGuilds.map(normalize));
  config.enemyAlertGuilds = Object.fromEntries(Object.entries(config.enemyGuilds).filter(([guild]) => !allyGuildKeys.has(normalize(guild))));
  const allyMemberKeys = new Set(Object.entries(config.enemyGuilds)
    .filter(([guild]) => allyGuildKeys.has(normalize(guild)))
    .flatMap(([, members]) => members.map(normalize)));
  const configuredEnemies = Array.isArray(enemyList.enemyNames) ? enemyList.enemyNames : [];
  config.enemyNames = [...new Set([
    ...configuredEnemies.map((name) => String(name).trim()).filter(Boolean),
    ...Object.values(config.enemyAlertGuilds).flat()
  ])].filter((name) => !allyMemberKeys.has(normalize(name)) && !config.allyNames.some((allyName) => normalize(allyName) === normalize(name)));
  config.monitors = Array.isArray(readJson(MONITORS_PATH, []))
    ? readJson(MONITORS_PATH, [])
      .filter((monitor) => monitor && typeof monitor.locationLabel === "string")
      .map((monitor) => ({
        playerName: String(monitor.playerName || "").trim(),
        locationLabel: String(monitor.locationLabel || config.locationLabel).trim()
      }))
    : [];
  config.statusGuilds = Array.isArray(enemyList.statusGuilds) ? enemyList.statusGuilds.map((name) => String(name).trim()).filter(Boolean) : [];
  config.discordWebhookUrl = String(discord.webhookUrl || "").trim();
  return config;
}

function normalize(value) {
  return String(value || "").normalize("NFKC").trim().toLowerCase();
}

function validWebhook(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "discord.com" &&
      /^\/api\/webhooks\/\d+\/[^/]+\/?$/.test(url.pathname);
  } catch (_) {
    return false;
  }
}

async function postDiscordContent(config, content, allowEveryone = false, embed = null) {
  if (!validWebhook(config.discordWebhookUrl)) {
    throw new Error("Discord webhook is not configured or is invalid.");
  }
  const response = await fetch(config.discordWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content,
      ...(embed ? { embeds: [embed] } : {}),
      allowed_mentions: { parse: allowEveryone ? ["everyone"] : [] }
    })
  });
  if (!response.ok) throw new Error(`Discord returned HTTP ${response.status}.`);
}

async function postDiscord(config, playerName, guildName = "", watcherName = "", playerLevel = null, playerVocation = "") {
  const location = config.locationLabel || "Unknown location";
  const guild = guildName || "Individual enemy";
  const profile = [playerLevel ? `Level ${playerLevel}` : "", playerVocation].filter(Boolean).join(" · ");
  const content = `👁 **${playerName}**${profile ? ` (${profile})` : ""} (${guild}) spotted near **${location}**.`;
  const embed = {
    title: `👁 Enemy spotted: ${playerName}`,
    description: `${playerName} was spotted near ${location}.`,
    color: 0xed4245,
    fields: [
      { name: "Player", value: playerName, inline: true },
      { name: "Guild", value: guild, inline: true },
      { name: "Location", value: location, inline: true },
      ...(playerLevel ? [{ name: "Level", value: String(playerLevel), inline: true }] : []),
      ...(playerVocation ? [{ name: "Vocation", value: playerVocation, inline: true }] : [])
    ],
    footer: { text: "Minibia Enemy Eye" },
    timestamp: new Date().toISOString()
  };
  return postDiscordContent(config, content, false, embed);
}

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(1500) });
  if (!response.ok) throw new Error(`HTTP ${response.status} from local Chrome.`);
  return response.json();
}

async function getChromeVersion(port) {
  return fetchJson(`http://127.0.0.1:${port}/json/version`);
}

function launchChrome(config) {
  if (!fs.existsSync(config.chromePath)) {
    throw new Error(`Chrome was not found at: ${config.chromePath}`);
  }
  fs.mkdirSync(config.profilePath, { recursive: true });

  const args = [
    `--remote-debugging-address=127.0.0.1`,
    `--remote-debugging-port=${config.debugPort}`,
    `--user-data-dir=${config.profilePath}`,
    "--no-first-run",
    "--no-default-browser-check"
  ];

  if (config.lowRamMode) {
    args.push(
      "--disable-extensions",
      "--disable-background-networking",
      "--disable-sync",
      "--disable-translate",
      "--disable-component-update",
      "--disable-default-apps",
      "--disable-breakpad",
      "--disable-domain-reliability",
      "--mute-audio",
      "--disk-cache-size=52428800",
      "--media-cache-size=52428800"
    );
  }
  if (config.keepGameDrawingInBackground) args.push("--disable-backgrounding-occluded-windows");
  if (config.backgroundTabsAtFullSpeed) {
    args.push("--disable-renderer-backgrounding", "--disable-background-timer-throttling");
  }
  args.push(config.gameUrl);

  const child = spawn(config.chromePath, args, { detached: true, stdio: "ignore", windowsHide: false });
  child.unref();
  console.log(`Started a dedicated Chrome profile on 127.0.0.1:${config.debugPort}.`);
}

async function ensureChrome(config) {
  try {
    const version = await getChromeVersion(config.debugPort);
    console.log(`Using Chrome already listening on port ${config.debugPort} (${version.Browser || "browser"}).`);
    console.log("Chrome launch options only take effect after closing this Chrome profile and starting it again.");
    return;
  } catch (_) {
    launchChrome(config);
  }

  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    try {
      const version = await getChromeVersion(config.debugPort);
      console.log(`Chrome remote debugging is ready (${version.Browser || "browser"}).`);
      return;
    } catch (_) {
      await pause(500);
    }
  }
  throw new Error("Could not connect to Chrome. Check the Chrome path and debug port.");
}

class CdpConnection {
  constructor(url) {
    this.url = url;
    this.nextId = 0;
    this.pending = new Map();
    this.closed = false;
    this.buffer = Buffer.alloc(0);
    this.fragments = [];
    this.socket = null;
    this.ready = new Promise((resolve, reject) => {
      const wsUrl = new URL(url);
      if (wsUrl.protocol !== "ws:" || !["127.0.0.1", "localhost"].includes(wsUrl.hostname)) {
        reject(new Error("Chrome DevTools must use a local ws:// address."));
        return;
      }

      const key = crypto.randomBytes(16).toString("base64");
      const request = http.request({
        hostname: wsUrl.hostname,
        port: Number(wsUrl.port) || 80,
        path: `${wsUrl.pathname}${wsUrl.search}`,
        method: "GET",
        headers: {
          Connection: "Upgrade",
          Upgrade: "websocket",
          "Sec-WebSocket-Key": key,
          "Sec-WebSocket-Version": "13"
        }
      });
      const timer = setTimeout(() => request.destroy(new Error("Timed out connecting to Chrome target.")), 10000);
      request.on("upgrade", (response, socket, head) => {
        clearTimeout(timer);
        const expected = crypto.createHash("sha1")
          .update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`)
          .digest("base64");
        if (response.headers["sec-websocket-accept"] !== expected) {
          socket.destroy();
          reject(new Error("Chrome returned an invalid WebSocket handshake."));
          return;
        }
        this.socket = socket;
        socket.setNoDelay(true);
        socket.on("data", (chunk) => this.receive(chunk));
        socket.on("close", () => this.handleClose());
        socket.on("error", () => this.handleClose());
        resolve();
        if (head.length) this.receive(head);
      });
      request.on("response", (response) => {
        clearTimeout(timer);
        response.resume();
        reject(new Error(`Chrome rejected the local WebSocket (${response.statusCode}).`));
      });
      request.on("error", (error) => {
        clearTimeout(timer);
        reject(error);
      });
      request.end();
    });
  }

  receive(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (this.buffer.length >= 2) {
      const first = this.buffer[0];
      const second = this.buffer[1];
      const final = Boolean(first & 0x80);
      const opcode = first & 0x0f;
      const masked = Boolean(second & 0x80);
      let payloadLength = second & 0x7f;
      let offset = 2;

      if (payloadLength === 126) {
        if (this.buffer.length < 4) return;
        payloadLength = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLength === 127) {
        if (this.buffer.length < 10) return;
        const largeLength = this.buffer.readBigUInt64BE(2);
        if (largeLength > 32n * 1024n * 1024n) {
          this.close();
          return;
        }
        payloadLength = Number(largeLength);
        offset = 10;
      }

      let mask;
      if (masked) {
        if (this.buffer.length < offset + 4) return;
        mask = this.buffer.subarray(offset, offset + 4);
        offset += 4;
      }
      if (this.buffer.length < offset + payloadLength) return;

      let payload = this.buffer.subarray(offset, offset + payloadLength);
      this.buffer = this.buffer.subarray(offset + payloadLength);
      if (masked) {
        const decoded = Buffer.alloc(payload.length);
        for (let i = 0; i < payload.length; i++) decoded[i] = payload[i] ^ mask[i % 4];
        payload = decoded;
      }

      if (opcode === 0x8) {
        this.close();
        return;
      }
      if (opcode === 0x9) {
        this.sendFrame(0xA, payload);
        continue;
      }
      if (opcode === 0xA) continue;
      if (opcode === 0x1) {
        this.fragments = [payload];
        if (final) this.handleText(Buffer.concat(this.fragments).toString("utf8"));
        if (final) this.fragments = [];
      } else if (opcode === 0x0 && this.fragments.length) {
        this.fragments.push(payload);
        if (final) {
          this.handleText(Buffer.concat(this.fragments).toString("utf8"));
          this.fragments = [];
        }
      }
    }
  }

  handleText(text) {
    let message;
    try { message = JSON.parse(text); } catch (_) { return; }
    if (!message.id) return;
    const pending = this.pending.get(message.id);
    if (!pending) return;
    clearTimeout(pending.timer);
    this.pending.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message || "Chrome DevTools command failed."));
    else pending.resolve(message.result || {});
  }

  handleClose() {
    if (this.closed) return;
    this.closed = true;
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(new Error("Chrome target disconnected."));
    }
    this.pending.clear();
  }

  sendFrame(opcode, payload) {
    if (!this.socket || this.socket.destroyed) return;
    const data = Buffer.isBuffer(payload) ? payload : Buffer.from(payload);
    const mask = crypto.randomBytes(4);
    let header;
    if (data.length < 126) {
      header = Buffer.from([0x80 | opcode, 0x80 | data.length]);
    } else if (data.length <= 0xffff) {
      header = Buffer.alloc(4);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 126;
      header.writeUInt16BE(data.length, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x80 | opcode;
      header[1] = 0x80 | 127;
      header.writeBigUInt64BE(BigInt(data.length), 2);
    }
    const masked = Buffer.alloc(data.length);
    for (let i = 0; i < data.length; i++) masked[i] = data[i] ^ mask[i % 4];
    this.socket.write(Buffer.concat([header, mask, masked]));
  }

  async send(method, params = {}) {
    await this.ready;
    if (this.closed) throw new Error("Chrome target disconnected.");
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Chrome DevTools command timed out: ${method}`));
      }, 8000);
      this.pending.set(id, { resolve, reject, timer });
      this.sendFrame(0x1, JSON.stringify({ id, method, params }));
    });
  }

  close() {
    if (this.closed) return;
    this.sendFrame(0x8, Buffer.alloc(0));
    this.socket && this.socket.end();
    this.handleClose();
  }
}

const connections = new Map();
const turnDirections = [
  { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
  { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
  { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
  { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 }
];

async function turnCharacterInPlace(targetId, directionIndex) {
  const connection = connections.get(targetId);
  if (!connection) throw new Error("No active Chrome connection for this game tab.");
  const direction = turnDirections[directionIndex % turnDirections.length];
  const keyEvent = {
    key: direction.key,
    code: direction.code,
    windowsVirtualKeyCode: direction.keyCode,
    nativeVirtualKeyCode: direction.keyCode,
    modifiers: 8
  };
  await connection.send("Input.dispatchKeyEvent", { ...keyEvent, type: "keyDown" });
  await connection.send("Input.dispatchKeyEvent", { ...keyEvent, type: "keyUp" });
}

async function pressF3(targetId) {
  const connection = connections.get(targetId);
  if (!connection) throw new Error("No active Chrome connection for this game tab.");
  const event = { key: "F3", code: "F3", windowsVirtualKeyCode: 114, nativeVirtualKeyCode: 114 };
  await connection.send("Input.dispatchKeyEvent", { ...event, type: "keyDown" });
  await connection.send("Input.dispatchKeyEvent", { ...event, type: "keyUp" });
}

async function getSnapshot(target) {
  let connection = connections.get(target.id);
  if (connection && connection.url !== target.webSocketDebuggerUrl) {
    connection.close(); connections.delete(target.id); connection = null;
  }
  if (!connection) {
    connection = new CdpConnection(target.webSocketDebuggerUrl); connection.eyeFrameContexts = new Map();
    connection.eyeActiveContextId = null;
    connections.set(target.id, connection); await connection.send("Runtime.enable"); await connection.send("Page.enable");
  }
  const evaluate = async (contextId) => {
    const response = await connection.send("Runtime.evaluate", {
      expression: EXTRACT_SNAPSHOT, returnByValue: true, awaitPromise: true,
      ...(contextId ? { contextId } : {})
    });
    if (response.exceptionDetails) {
      if (connection.eyeActiveContextId === contextId) connection.eyeActiveContextId = null;
      return null;
    }
    const value = response.result && response.result.value;
    if (value && value.state === "ready") connection.eyeActiveContextId = contextId || null;
    return value;
  };
  let snapshot = await evaluate();
  if (snapshot && snapshot.state === "ready") return snapshot;

  // Some Minibia builds place the live client in a child frame. Check each frame
  // after the normal page context, caching isolated contexts by frame and loader.
  const tree = await connection.send("Page.getFrameTree");
  const frames = [];
  const collectFrames = (node) => { if (!node) return; if (node.frame) frames.push(node.frame); for (const child of node.childFrames || []) collectFrames(child); };
  collectFrames(tree.frameTree);
  for (const frame of frames) {
    const key = frame.id + ":" + (frame.loaderId || "");
    let contextId = connection.eyeFrameContexts.get(key);
    if (!contextId) {
      try {
        const created = await connection.send("Page.createIsolatedWorld", { frameId: frame.id, worldName: "EnemyEye" });
        contextId = created.executionContextId; connection.eyeFrameContexts.set(key, contextId);
      } catch (_) { continue; }
    }
    const candidate = await evaluate(contextId);
    if (candidate && candidate.state === "ready") return candidate;
    if (!snapshot && candidate) snapshot = candidate;
  }
  return snapshot || { state: "waiting", playerName: "", players: [], privateMessages: [] };
}

const GAME_CLIENT_JS = `(() => {
  let client;
  try { if (typeof vIDEpOgqui !== "undefined") client = vIDEpOgqui; } catch (_) {}
  try { if (!client && typeof RQhONpSCpA !== "undefined") client = RQhONpSCpA; } catch (_) {}
  try { if (!client && typeof kdTVlpGms !== "undefined") client = kdTVlpGms; } catch (_) {}
  try { if (!client && typeof JSUSspbkP !== "undefined") client = JSUSspbkP; } catch (_) {}
  try { if (!client && typeof ZwRBLGaPEU !== "undefined") client = ZwRBLGaPEU; } catch (_) {}
  try { if (!client && typeof TOWGeaQbX !== "undefined") client = TOWGeaQbX; } catch (_) {}
  try { if (!client && typeof HdgOflWLmsR !== "undefined") client = HdgOflWLmsR; } catch (_) {}
  client = client || globalThis.__enemyEyeClientRef || globalThis.ghazeTLjso || globalThis.vIDEpOgqui || globalThis.RQhONpSCpA || globalThis.kdTVlpGms || globalThis.JSUSspbkP || globalThis.ZwRBLGaPEU || globalThis.TOWGeaQbX || globalThis.HdgOflWLmsR;
  if (!client) {
    try {
      for (const key of Object.getOwnPropertyNames(globalThis)) {
        let candidate;
        try { candidate = globalThis[key]; } catch (_) { continue; }
        if (candidate && typeof candidate === "object" && candidate.player && candidate.world) {
          client = candidate;
          break;
        }
      }
    } catch (_) {}
  }
  return client || null;
})()`;
const CHAT_MANAGER_JS = `(() => {
  const client=${GAME_CLIENT_JS};
  if(!client)return null;
  try{
    const direct=client.zDCMyQpIigq&&client.zDCMyQpIigq.uMZoNlzMv;
    if(direct&&typeof direct.getChannel==="function"&&typeof direct.iNJfNbdoaBn==="function")return direct;
  }catch(_){}
  try{
    const cached=globalThis.__enemyEyeChatManager;
    if(cached&&typeof cached.getChannel==="function"&&typeof cached.iNJfNbdoaBn==="function")return cached;
  }catch(_){}
  const pending=[{value:client,depth:0}],seen=new WeakSet();let cursor=0,inspected=0,fallback=null;
  while(cursor<pending.length&&inspected++<12000){
    const item=pending[cursor++],value=item.value,depth=item.depth;
    if(!value||(typeof value!=="object"&&typeof value!=="function")||seen.has(value)||depth>10)continue;
    seen.add(value);
    try{
      if(typeof value.getChannel==="function"&&typeof value.iNJfNbdoaBn==="function"){globalThis.__enemyEyeChatManager=value;return value;}
      if(!fallback&&typeof value.getChannel==="function"&&(typeof value.getChannelById==="function"||Array.isArray(value.channels)))fallback=value;
    }catch(_){}
    let keys;try{keys=Object.getOwnPropertyNames(value);}catch(_){continue;}
    for(const key of keys){let child;try{child=value[key];}catch(_){continue;}if(child&&(typeof child==="object"||typeof child==="function")&&depth<10&&key!=="window"&&key!=="document"&&key!=="parent")pending.push({value:child,depth:depth+1});}
  }
  if(fallback){globalThis.__enemyEyeChatManager=fallback;return fallback;}
  return null;
})()`;
const OPEN_PRIVATE_CHAT = `(() => {
  const sender=__SENDER__;
  const channels=${CHAT_MANAGER_JS};
  try{if(channels&&typeof channels.iNJfNbdoaBn==="function"){channels.iNJfNbdoaBn(sender);const requested=typeof channels.getChannel==="function"?channels.getChannel(sender):null;if(requested)return "requested";}}catch(_){}
  try{const channel=typeof channels.getChannel==="function"?channels.getChannel(sender):null;if(channel&&typeof channel.click==="function"){channel.click();return "existing-channel";}}catch(_){}
  try{const element=[...document.querySelectorAll(".chat-title")].find(item=>item.textContent.trim()===sender);if(element){element.click();return "existing-tab";}}catch(_){}
  try{
    const messages=[...document.querySelectorAll(".chat-message[name]")];
    let message=[...messages].reverse().find(item=>item.getAttribute("name").trim().toLowerCase()===sender.trim().toLowerCase());
    let temporary=false;
    if(!message&&messages.length){const source=messages[messages.length-1];message=source.cloneNode(true);message.setAttribute("name",sender);message.style.cssText+=";position:fixed;left:2px;top:2px;opacity:0;pointer-events:none;";source.parentElement.appendChild(message);temporary=true;}
    if(message){
      const rect=message.getBoundingClientRect(),clientX=Math.round(rect.left+Math.min(12,rect.width/2)),clientY=Math.round(rect.top+Math.min(8,rect.height/2));
      const options={bubbles:true,cancelable:true,button:2,buttons:2,clientX,clientY,view:window};
      message.dispatchEvent(new MouseEvent("mousedown",options));
      message.dispatchEvent(new MouseEvent("contextmenu",options));
      const action=document.querySelector('#chat-entry-menu button[action="message"], #chat-entry-menu button[action="whisper"]');
      if(action){action.click();if(temporary)message.remove();return "requested-by-context-menu";}
      if(temporary)message.remove();
    }
  }catch(_){}
  return channels?"open-method-missing":"chat-manager-not-found";
})()`;
const FOCUS_PRIVATE_CHAT = `(() => {
  const channels=${CHAT_MANAGER_JS};
  const channel=channels&&typeof channels.getChannel==="function"?channels.getChannel(__SENDER__):null;
  if(channel&&typeof channel.click==="function")channel.click();
  const tab=[...document.querySelectorAll(".chat-title")].find(item=>item.textContent.trim()===__SENDER__);
  if(tab)tab.click();
  if(!channel&&!tab)return false;
  const input=document.getElementById("chat-input");
  if(!input)return false;
  input.focus();
  return document.activeElement===input;
})()`;
function gameEvaluationParams(connection,expression){return{expression,returnByValue:true,...(connection.eyeActiveContextId?{contextId:connection.eyeActiveContextId}:{})};}
async function evaluateGame(connection,expression){let params=gameEvaluationParams(connection,expression),result=await connection.send("Runtime.evaluate",params);if(result.exceptionDetails&&params.contextId){connection.eyeActiveContextId=null;result=await connection.send("Runtime.evaluate",{expression,returnByValue:true});}return result;}
async function sendPrivateReply(targetId,recipient,message){const connection=connections.get(targetId);if(!connection)throw new Error("No active game connection for the private reply.");const sender=JSON.stringify(recipient);const expression=OPEN_PRIVATE_CHAT.replace("__SENDER__",sender);const opened=await evaluateGame(connection,expression);const openState=opened.result?.value;if(opened.exceptionDetails||!["requested","existing-channel","existing-tab","requested-by-context-menu"].includes(openState))throw new Error("Could not request a private chat in the game client ("+(opened.exceptionDetails?"runtime-exception":String(openState||"no-result"))+").");let focused=false;for(let attempt=0;attempt<30;attempt++){const focusExpression=FOCUS_PRIVATE_CHAT.replaceAll("__SENDER__",sender);const result=await evaluateGame(connection,focusExpression);if(!result.exceptionDetails&&result.result?.value===true){focused=true;break;}await pause(150);}if(!focused)throw new Error("Private chat did not become available after opening it.");await connection.send("Input.insertText",{text:message});await connection.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await connection.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});}
function parseSearchCommand(message){const text=String(message||"").trim();const match=/^search\s+(?:["“]([^"”]+)["”]|(.+))$/i.exec(text);const name=String(match&&(match[1]||match[2])||"").trim().replace(/^["“]|["”]$/g,"").trim();return name&&name.length<=40&&!/[\r\n]/.test(name)?name:null;}
function parseAlarmCommand(message){const text=String(message||"").trim();if(/^alarm\s+off$/i.test(text))return{off:true};const match=/^alarm\s+(.+)$/i.exec(text);const location=String(match&&match[1]||"").trim();return location&&!/[\r\n]/.test(location)?{off:false,location}:null;}
function parseListCommand(message){const text=String(message||"").trim();const match=/^(add|remove)\s+(friend|ally|enemy)(?:\s+(.+))?$/i.exec(text);if(!match)return null;const name=String(match[3]||"").trim();return{action:match[1].toLowerCase(),list:match[2].toLowerCase()==="enemy"?"enemy":"ally",name:name.slice(0,40)};}
function parseEnemyExivaMessage(message){const match=/^(?:\d{1,2}:\d{2}\s+)?(.+?)\s+(?:\[\d+\]\s+)?says:\s*exiva\s+(?:["“]([^"”]+)["”]|(.+?))\s*$/i.exec(String(message||"").trim());if(!match)return null;const target=String(match[2]||match[3]||"").trim().replace(/[.!?]+$/g,"");return match[1]&&target?{speaker:match[1].trim(),target}:null;}
function updatePlayerList(listType,action,name){const enemyList=readJson(ENEMY_LIST_PATH,{}),field=listType==="enemy"?"enemyNames":"allyNames";const current=Array.isArray(enemyList[field])?enemyList[field].map((item)=>String(item).trim()).filter(Boolean):[];const key=normalize(name),exists=current.some((item)=>normalize(item)===key);if(action==="add"){if(exists)return false;current.push(name);enemyList[field]=current;const otherField=listType==="enemy"?"allyNames":"enemyNames";enemyList[otherField]=(Array.isArray(enemyList[otherField])?enemyList[otherField]:[]).filter((item)=>normalize(item)!==key);}else{if(!exists)return false;enemyList[field]=current.filter((item)=>normalize(item)!==key);}writeJson(ENEMY_LIST_PATH,enemyList);return true;}
const OPEN_DEFAULT_CHAT = `(() => {const chat=${CHAT_MANAGER_JS};const channel=chat&&typeof chat.getChannel==="function"?chat.getChannel("Default"):null;if(channel&&typeof channel.click==="function")channel.click();else{const element=[...document.querySelectorAll(".chat-title")].find(item=>item.textContent.trim()==="Default");if(!element)return false;element.click();}const input=document.getElementById("chat-input");if(!input)return false;input.textContent="";input.focus();return true;})()`;
async function castExiva(targetId,targetName,playerName){const connection=connections.get(targetId);if(!connection)throw new Error("No active Chrome connection for "+playerName);const opened=await evaluateGame(connection,OPEN_DEFAULT_CHAT);if(opened.exceptionDetails||opened.result?.value!==true)throw new Error("Could not select the Default chat for "+playerName);await connection.send("Input.insertText",{text:'exiva "'+targetName+'"'});const issuedAt=Date.now();await connection.send("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await connection.send("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});return issuedAt;}
function isExivaResult(message,targetName){const text=normalize(message),target=normalize(targetName);return (target&&text.includes(target))||/\b(to the (north|south|east|west)|nearby|far away|on this floor|on a different floor|cannot see|can't see|not online|not found|no permission|not allowed)\b/i.test(String(message||""));}
function exivaDistanceRank(message){const text=String(message||"").toLowerCase();if(/standing next to you|\b(above|below) you\b/.test(text))return 0;if(/\bvery far\b/.test(text))return 3;if(/\bfar\b/.test(text))return 2;if(/\bto the (north|south|east|west|north-east|north-west|south-east|south-west)\b|\bon a (higher|lower) level to the\b/.test(text))return 1;return 99;}
function searchReplyParts(job){const lines=job.results.map(result=>job.targetName+" — "+result.playerName+": "+(result.message||result.error||"no Exiva result received (possibly unavailable or permission restricted)"));if(!lines.length)lines.push(job.targetName+": no logged characters available");const parts=[];let current="";for(const line of lines){const next=current?current+" | "+line:line;if(next.length>175&&current){parts.push(current);current=line;}else current=next;}if(current)parts.push(current);return parts;}
function statusMessages(config,snapshots){
  const online=new Map(snapshots.filter(s=>s.state==="ready"&&s.playerName).map(s=>[normalize(s.playerName),s.playerName]));
  const lines=["Enemy Eye: Online | Discord: "+(validWebhook(config.discordWebhookUrl)?"OK":"not configured")];
  for(const monitor of config.monitors){
    const location=String(monitor.locationLabel||"Location");
    const present=Boolean(monitor.playerName&&online.has(normalize(monitor.playerName)));
    lines.push(location+": "+(present?"Online":"Offline"));
  }
  if(!config.monitors.length)lines.push("No monitoring locations configured.");
  return lines;
}

function hourlyStatusEmbed(config, snapshots) {
  const online = new Map(snapshots.filter(s => s.state === "ready" && s.playerName).map(s => [normalize(s.playerName), s.playerName]));
  const assigned = config.monitors.filter(monitor => monitor.playerName);
  const onlineAssigned = assigned.filter(monitor => online.has(normalize(monitor.playerName))).length;
  const readyCharacters = [...new Set(snapshots.filter(s => s.state === "ready" && s.playerName).map(s => normalize(s.playerName)))];
  const readySnapshots = snapshots.filter(s => s.state === "ready" && s.playerName);
  const hooksInstalled = readySnapshots.filter(s => s.privateMessageHookState === "installed").length;
  const locationLines = config.monitors.map(monitor => {
    const location = String(monitor.locationLabel || "Location");
    if (!monitor.playerName) return `⚪ **${location}** — no character assigned`;
    if (online.has(normalize(monitor.playerName))) return `🟢 **${location}** — ${monitor.playerName} online`;
    return `🔴 **${location}** — ${monitor.playerName} offline`;
  });
  const description = [
    "**Enemy Eye:** Running",
    `**Game characters detected:** ${readyCharacters.length}`,
    `**Assigned locations online:** ${onlineAssigned}/${assigned.length}`,
    `**Private message hooks:** ${hooksInstalled}/${readySnapshots.length} installed`,
    "",
    ...(locationLines.length ? locationLines : ["No monitoring locations configured."])
  ].join("\n").slice(0, 4000);
  const color = assigned.length > 0 && onlineAssigned === 0 ? 0xed4245 : onlineAssigned < assigned.length ? 0xf1c40f : 0x57f287;
  return { title: "⏱️ Enemy Eye — hourly status", description, color, footer: { text: "Minibia Enemy Eye" }, timestamp: new Date().toISOString() };
}

function isMinibiaTarget(target) {
  if (!target || target.type !== "page" || !target.webSocketDebuggerUrl) return false;
  try {
    const url = new URL(target.url);
    return url.hostname === "minibia.com" || url.hostname.endsWith(".minibia.com");
  } catch (_) {
    return false;
  }
}

function isMinibiaGameTarget(target) {
  if (!isMinibiaTarget(target)) return false;
  try { return new URL(target.url).pathname.startsWith("/play/"); } catch (_) { return false; }
}

async function ensureMinibiaTabs(config) {
  const targets = await fetchJson(`http://127.0.0.1:${config.debugPort}/json/list`);
  let count = targets.filter(isMinibiaGameTarget).length;
  const desired = config.startupGameTabs;
  if (count < desired) {
    const version = await getChromeVersion(config.debugPort);
    if (!version.webSocketDebuggerUrl) throw new Error("Chrome did not provide its browser control connection.");
    const browser = new CdpConnection(version.webSocketDebuggerUrl);
    try {
      for (; count < desired; count++) {
        await browser.send("Target.createTarget", { url: config.gameUrl });
        await pause(200);
      }
    } finally {
      browser.close();
    }
  }
  console.log(`Minibia tabs ready: ${count}/${desired}.`);
}

function pruneConnections(targets) {
  const liveIds = new Set(targets.map((target) => target.id));
  for (const [id, connection] of connections) {
    if (!liveIds.has(id)) {
      connection.close();
      connections.delete(id);
    }
  }
}

function formatTime() {
  return new Date().toLocaleTimeString();
}

async function run() {
  if (await updateFromGithub()) await restartUpdatedProgram();
  ensureLocalFiles();
  let config = readConfig();
  let watchedMtimes = watchedConfigFiles().map((filePath) => fs.statSync(filePath).mtimeMs);
  console.log("Local settings files are config.json, monitors.json, discord.json, and enemy-list.json.");
  await ensureChrome(config);
  await ensureMinibiaTabs(config);

  console.log("Enemy Eye build: 2026-12-24-minibia-client-global-ghazeTLjso-v1");
  console.log("Logs: enemy-eye.log · Discord alerts use English embeds.");
  console.log(config.manaF3Enabled ? `Mana F3 enabled: below ${config.manaF3Threshold}; repeat every ${config.manaF3CooldownSeconds}s while low.` : "Mana F3 disabled.");
  console.log("Log into Minibia in the Enemy Eye Chrome window. Monitoring starts when the game character is loaded.");
  console.log(`Location: ${config.locationLabel} · Enemy names: ${config.enemyNames.length} · Discord: ${validWebhook(config.discordWebhookUrl) ? "configured" : "not configured"}`);
  console.log(`Chrome options for next launch: ${config.lowRamMode ? "Low-RAM" : "standard"}; background drawing: ${config.keepGameDrawingInBackground ? "on" : "off"}; background tabs at full speed: ${config.backgroundTabsAtFullSpeed ? "on" : "off"}.`);
  console.log(config.antiConnectionLoss
    ? `Anti-connection-loss turn enabled: every ${config.antiConnectionLossIntervalMinutes} minutes.`
    : "Anti-connection-loss turn disabled.");
  console.log("Press Ctrl+C to stop the monitor. Chrome will stay open.");

  const startedAt = Date.now();
  let lastDiscordSummaryAt = startedAt;
  const presence = new Map();
  const massEnemySightings = new Map();
  const lastMassAlertAt = new Map();
  const lastKeepAliveAt = new Map();
  const lastManaF3At = new Map();
  let lastStatusAt = 0;
  const lastStatusReplyAt = new Map();
  const lastSearchAt = new Map();
  const lastEnemyExivaAlertAt = new Map();
  const alarmRequests = new Map();
  const searchJobs = new Map();
  const recentServerMessages = new Map();
  let lastTargetCount = -1;

  while (true) {
    try {
      const currentMtimes = watchedConfigFiles().map((filePath) => fs.statSync(filePath).mtimeMs);
      if (currentMtimes.some((mtime, index) => mtime !== watchedMtimes[index])) {
        config = readConfig();
        watchedMtimes = currentMtimes;
        console.log(`[${formatTime()}] Reloaded config: ${config.enemyNames.length} enemy names; Discord ${validWebhook(config.discordWebhookUrl) ? "configured" : "not configured"}.`);
      }

      const targets = (await fetchJson(`http://127.0.0.1:${config.debugPort}/json/list`)).filter(isMinibiaTarget);
      pruneConnections(targets);
      const snapshots = [];
      for (const target of targets) {
        try {
          const snapshot = await getSnapshot(target);
          if (snapshot) snapshots.push({ ...snapshot, targetId: target.id, targetTitle: target.title });
        } catch (_) {
          // A target may briefly lose its execution context during a game reload.
        }
      }

      if (config.manaF3Enabled) {
        const manaNow = Date.now();
        for (const snapshot of snapshots) {
          if (snapshot.state !== "ready" || !Number.isFinite(snapshot.mana)) continue;
          if (snapshot.mana >= config.manaF3Threshold) { lastManaF3At.delete(snapshot.targetId); continue; }
          const previousUse = lastManaF3At.get(snapshot.targetId) || 0;
          if (manaNow - previousUse < config.manaF3CooldownSeconds * 1000) continue;
          lastManaF3At.set(snapshot.targetId, manaNow);
          try {
            await pressF3(snapshot.targetId);
            console.log(`[${formatTime()}] Mana ${snapshot.mana} below ${config.manaF3Threshold}: pressed F3 for ${snapshot.playerName}.`);
          } catch (error) {
            console.error(`[${formatTime()}] F3 failed for ${snapshot.playerName}: ${error.message}`);
          }
        }
      }
      const serverMessageCutoff = Date.now() - 30000;
      const activeTargetIds = new Set(targets.map((target) => target.id));
      for (const targetId of recentServerMessages.keys()) if (!activeTargetIds.has(targetId)) recentServerMessages.delete(targetId);
      for (const snapshot of snapshots) {
        const cached = recentServerMessages.get(snapshot.targetId) || [];
        cached.push(...(snapshot.serverMessages || []));
        recentServerMessages.set(snapshot.targetId, cached.filter((message) => message.at >= serverMessageCutoff).slice(-100));
      }

      const enemyLookup = new Set(config.enemyNames.map(normalize).filter(Boolean));
      const guildLookup = new Map();
      for (const [guildName, members] of Object.entries(config.enemyAlertGuilds)) {
        for (const member of members) {
          const memberKey = normalize(member);
          if (memberKey && !guildLookup.has(memberKey)) guildLookup.set(memberKey, guildName);
        }
      }
      const assignedMonitors = config.monitors.filter((monitor) => monitor.playerName);
      const selected = assignedMonitors.length
        ? snapshots.filter((snapshot) => assignedMonitors.some((monitor) => normalize(monitor.playerName) === normalize(snapshot.playerName)))
        : (normalize(config.playerName)
          ? snapshots.filter((snapshot) => normalize(snapshot.playerName) === normalize(config.playerName))
          : snapshots);
      const statusGuilds=new Set(config.statusGuilds.map(normalize));const statusMemberGuild=new Map();for(const [guildName,members]of Object.entries(config.enemyGuilds)){if(!statusGuilds.has(normalize(guildName)))continue;for(const member of members)statusMemberGuild.set(normalize(member),guildName);}
      const nowForStatus=Date.now();
      const allyMemberByKey=new Map(config.allyNames.map((name)=>[normalize(name),name]));
      const allyGuildKeys=new Set(config.allyGuilds.map(normalize));
      for(const [guildName,members]of Object.entries(config.enemyGuilds)){if(!allyGuildKeys.has(normalize(guildName)))continue;for(const member of members)allyMemberByKey.set(normalize(member),member);}
      const commandCharacter=snapshots.find((item)=>item.state==="ready"&&normalize(item.playerName)===normalize(COMMAND_CHARACTER_NAME));
      if(commandCharacter){
        for(const observed of snapshots){for(const serverMessage of observed.serverMessages||[]){
          const exiva=parseEnemyExivaMessage(serverMessage.message);if(!exiva)continue;
          const enemyKey=normalize(exiva.speaker);if(!enemyLookup.has(enemyKey))continue;
          const targetKey=normalize(exiva.target);let allyName=allyMemberByKey.get(targetKey);
          if(!allyName&&exiva.target.endsWith("~")){const prefix=normalize(exiva.target.slice(0,-1));allyName=[...allyMemberByKey.entries()].find(([key])=>key.startsWith(prefix))?.[1]||"";}
          if(!allyName)continue;
          const alertKey=enemyKey+"\u001f"+normalize(allyName),previousAlert=lastEnemyExivaAlertAt.get(alertKey)||0;
          if(nowForStatus-previousAlert<5*60*1000)continue;
          lastEnemyExivaAlertAt.set(alertKey,nowForStatus);
          const enemyGuild=guildLookup.get(enemyKey),warning="Watch Out! Enemy "+exiva.speaker+(enemyGuild?" ("+enemyGuild+")":"")+" used Exiva on you.";
          try{await sendPrivateReply(commandCharacter.targetId,allyName,warning);console.log("["+formatTime()+"] Enemy Exiva warning sent to "+allyName+" from "+COMMAND_CHARACTER_NAME+": "+exiva.speaker+".");}
          catch(error){lastEnemyExivaAlertAt.delete(alertKey);console.error("["+formatTime()+"] Enemy Exiva warning to "+allyName+" failed: "+error.message);}
        }}
      }
      for(const [key,at]of lastEnemyExivaAlertAt)if(nowForStatus-at>30*60*1000)lastEnemyExivaAlertAt.delete(key);
      for(const snapshot of snapshots){if(normalize(snapshot.playerName)!==normalize(COMMAND_CHARACTER_NAME))continue;for(const incoming of snapshot.privateMessages||[]){
        const authorizedGuild=statusMemberGuild.get(normalize(incoming.name));
        const listCommand=parseListCommand(incoming.message);
        if(listCommand){
          if(!authorizedGuild){console.log("["+formatTime()+"] Ignored list command from "+incoming.name+" (not in an authorized status guild).");continue;}
          if(!listCommand.name){try{await sendPrivateReply(snapshot.targetId,incoming.name,"Use: add friend Nick, add enemy Nick, remove friend Nick, or remove enemy Nick.");}catch(error){console.error("["+formatTime()+"] List command reply to "+incoming.name+" failed: "+error.message);}continue;}
          const changed=updatePlayerList(listCommand.list,listCommand.action,listCommand.name);
          const listLabel=listCommand.list==="enemy"?"enemy":"ally";
          if(changed){
            config=readConfig();
            watchedMtimes=watchedConfigFiles().map((filePath)=>fs.statSync(filePath).mtimeMs);
            console.log("["+formatTime()+"] Reloaded config immediately after updating the "+listLabel+" list.");
          }
          const response=changed?(listCommand.action==="add"?"Added "+listCommand.name+" to the "+listLabel+" list.":"Removed "+listCommand.name+" from the "+listLabel+" list."):(listCommand.action==="add"?listCommand.name+" is already on the "+listLabel+" list.":listCommand.name+" was not on the "+listLabel+" list.");
          console.log("["+formatTime()+"] "+(changed?"Updated":"Unchanged")+" "+listLabel+" list by request from "+incoming.name+": "+listCommand.name+".");
          try{await sendPrivateReply(snapshot.targetId,incoming.name,response);}catch(error){console.error("["+formatTime()+"] List command reply to "+incoming.name+" failed: "+error.message);}continue;
        }
        const alarmCommand=parseAlarmCommand(incoming.message);
        if(alarmCommand){
          if(!authorizedGuild){console.log("["+formatTime()+"] Ignored Alarm private message from "+incoming.name+" (not in an authorized status guild).");continue;}
          if(alarmCommand.off){
            let cancelled=0;for(const [alarmKey,request] of alarmRequests){if(normalize(request.sender)===normalize(incoming.name)){alarmRequests.delete(alarmKey);cancelled++;}}
            try{await sendPrivateReply(snapshot.targetId,incoming.name,cancelled?"Alarm cancelled.":"You have no active alarm.");}catch(error){console.error("["+formatTime()+"] Alarm reply to "+incoming.name+" failed: "+error.message);}
            continue;
          }
          const monitor=config.monitors.find(item=>item.playerName&&normalize(item.locationLabel)===normalize(alarmCommand.location));
          if(!monitor){
            const available=[...new Set(config.monitors.filter(item=>item.playerName).map(item=>item.locationLabel))];
            try{await sendPrivateReply(snapshot.targetId,incoming.name,"No monitored character is assigned to "+alarmCommand.location+"."+(available.length?" Available: "+available.join(", "):""));}catch(error){console.error("["+formatTime()+"] Alarm reply to "+incoming.name+" failed: "+error.message);}
            continue;
          }
          const alarmKey=normalize(incoming.name)+"\u001f"+normalize(monitor.locationLabel);
          alarmRequests.set(alarmKey,{sender:incoming.name,locationLabel:monitor.locationLabel,replyTargetId:snapshot.targetId,expiresAt:Date.now()+config.alarmRequestTimeoutMinutes*60*1000,seenEnemies:new Map()});
          console.log("["+formatTime()+"] Alarm set by "+incoming.name+" for "+monitor.locationLabel+" for "+config.alarmRequestTimeoutMinutes+" minutes.");
          const alarmMinutes=config.alarmRequestTimeoutMinutes,alarmDuration=alarmMinutes%60===0?(alarmMinutes/60)+" hour"+(alarmMinutes===60?"":"s"):alarmMinutes+" minutes";
          try{await sendPrivateReply(snapshot.targetId,incoming.name,"Alarm Set for "+alarmDuration+" at "+monitor.locationLabel+".");}catch(error){console.error("["+formatTime()+"] Alarm confirmation to "+incoming.name+" failed: "+error.message);}
          continue;
        }
        if(normalize(incoming.message)==="status"){
          if(!authorizedGuild){console.log("["+formatTime()+"] Ignored Status private message from "+incoming.name+" (not in an authorized status guild).");continue;}
          const key=normalize(incoming.name)+"\u001f"+normalize(snapshot.playerName),previous=lastStatusReplyAt.get(key)||0;if(nowForStatus-previous<30000)continue;lastStatusReplyAt.set(key,nowForStatus);
          console.log("["+formatTime()+"] Received Status from "+incoming.name+" ("+authorizedGuild+") on "+(snapshot.playerName||snapshot.targetTitle)+".");
          let sent=0;for(const part of statusMessages(config,snapshots)){try{await sendPrivateReply(snapshot.targetId,incoming.name,part);sent++;}catch(error){console.error("["+formatTime()+"] Status reply to "+incoming.name+" failed: "+error.message);break;}}
          if(sent)console.log("["+formatTime()+"] Sent "+sent+" Status reply message(s) to "+incoming.name+".");continue;
        }
        const targetName=parseSearchCommand(incoming.message);if(!targetName)continue;
        if(!authorizedGuild){console.log("["+formatTime()+"] Ignored Search private message from "+incoming.name+" (not in an authorized status guild).");continue;}
        const searchKey=normalize(incoming.name)+"\u001f"+normalize(targetName),last=lastSearchAt.get(searchKey)||0;if(nowForStatus-last<30000)continue;lastSearchAt.set(searchKey,nowForStatus);
        const characters=[...new Map(snapshots.filter(item=>item.state==="ready"&&item.playerName).map(item=>[item.targetId,item])).values()];
        const job={id:crypto.randomBytes(6).toString("hex"),sender:incoming.name,targetName,replyTargetId:snapshot.targetId,deadline:Date.now()+10000,results:[]};
        if(!characters.length){job.results.push({playerName:"Enemy Eye",error:"no logged characters"});job.deadline=Date.now();}
        else{
          console.log("["+formatTime()+"] Search requested by "+incoming.name+" for \""+targetName+"\"; casting Exiva on "+characters.length+" logged character(s).");
          job.results=await Promise.all(characters.map(async character=>{try{const issuedAt=await castExiva(character.targetId,targetName,character.playerName);return{targetId:character.targetId,playerName:character.playerName,issuedAt,message:"",error:""};}catch(error){console.error("["+formatTime()+"] Exiva failed for "+character.playerName+": "+error.message);return{targetId:character.targetId,playerName:character.playerName,issuedAt:Date.now(),message:"",error:error.message};}}));
          job.deadline=Date.now()+8000;
        }
        searchJobs.set(job.id,job);
      }}
      for(const [jobId,job] of searchJobs){
        for(const result of job.results){if(result.message||result.error||!result.targetId)continue;for(const serverMessage of recentServerMessages.get(result.targetId)||[]){if(serverMessage.at>=result.issuedAt&&isExivaResult(serverMessage.message,job.targetName)){result.message=String(serverMessage.message).slice(0,140);console.log("["+formatTime()+"] Exiva result from "+result.playerName+" received for \""+job.targetName+"\".");break;}}}
        if(Date.now()<job.deadline)continue;
        try{const hits=job.results.filter(result=>result.message).map((result,index)=>({result,index,rank:exivaDistanceRank(result.message)})).sort((a,b)=>a.rank-b.rank||a.index-b.index).map(item=>item.result);const replies=hits.length?hits.map(result=>{const monitor=config.monitors.find(item=>normalize(item.playerName)===normalize(result.playerName));const location=monitor&&monitor.locationLabel||config.locationLabel;return location+": "+result.message;}):searchReplyParts(job);for(const reply of replies){console.log("["+formatTime()+"] Sending Search reply to "+job.sender+": "+reply);await sendPrivateReply(job.replyTargetId,job.sender,reply);await pause(250);}console.log("["+formatTime()+"] Search results sent to "+job.sender+".");}catch(error){console.error("["+formatTime()+"] Search reply to "+job.sender+" failed: "+error.message);}searchJobs.delete(jobId);
      }

      const keepAliveNow = Date.now();
      if (config.antiConnectionLoss) {
        for (const snapshot of selected) {
          const previousSignalAt = lastKeepAliveAt.get(snapshot.targetId);
          if (previousSignalAt === undefined) {
            lastKeepAliveAt.set(snapshot.targetId, keepAliveNow);
            continue;
          }
          if (keepAliveNow - previousSignalAt < config.antiConnectionLossIntervalMinutes * 60 * 1000) continue;
          lastKeepAliveAt.set(snapshot.targetId, keepAliveNow);
          try {
            const directionIndex = Math.floor(keepAliveNow / (config.antiConnectionLossIntervalMinutes * 60 * 1000));
            await turnCharacterInPlace(snapshot.targetId, directionIndex);
            console.log(`[${formatTime()}] Anti-connection-loss turn sent for ${snapshot.playerName} (in place).`);
          } catch (error) {
            console.error(`[${formatTime()}] Anti-connection-loss signal failed for ${snapshot.playerName}: ${error.message}`);
          }
        }
      }
      const currentAlerts = new Map();
      const observedNames = new Set();
      const legacyMonitor = { playerName: config.playerName, locationLabel: config.locationLabel };
      for (const snapshot of selected) {
        const monitor = config.monitors.find((candidate) => normalize(candidate.playerName) === normalize(snapshot.playerName)) || legacyMonitor;
        for (const player of snapshot.players || []) {
          const name = typeof player === "string" ? player : player?.name;
          const enemyKey = normalize(name);
          if (!enemyKey) continue;
          observedNames.add(enemyKey);
          if (!enemyLookup.has(enemyKey)) continue;
          const monitorKey = normalize(monitor.playerName || snapshot.playerName);
          const sightingKey = `${monitorKey}\u001f${enemyKey}`;
          if (!currentAlerts.has(sightingKey)) {
            currentAlerts.set(sightingKey, {
              enemyName: name,
              enemyLevel: typeof player === "object" ? player.level : null,
              enemyVocation: typeof player === "object" ? player.vocation || "" : "",
              guildName: guildLookup.get(enemyKey) || "",
              playerName: snapshot.playerName,
              locationLabel: monitor.locationLabel || config.locationLabel
            });
          }
        }
      }

      const now = Date.now();
      if (config.hourlyStatusSummaryEnabled && now - lastDiscordSummaryAt >= config.hourlyStatusSummaryIntervalMinutes * 60 * 1000) {
        lastDiscordSummaryAt = now;
        if (validWebhook(config.discordWebhookUrl)) {
          try {
            await postDiscordContent(config, "Hourly Enemy Eye monitoring status", false, hourlyStatusEmbed(config, snapshots));
            console.log(`[${formatTime()}] Hourly Discord status summary sent.`);
          } catch (error) {
            console.error(`[${formatTime()}] Hourly Discord status summary failed: ${error.message}`);
          }
        } else {
          console.log(`[${formatTime()}] Hourly Discord status summary skipped: webhook is not configured.`);
        }
      }
      for(const [alarmKey,request] of alarmRequests){
        if(now>=request.expiresAt){alarmRequests.delete(alarmKey);console.log("["+formatTime()+"] Alarm expired for "+request.sender+" at "+request.locationLabel+".");continue;}
        for(const [enemyKey,lastSeenAt] of request.seenEnemies){if(now-lastSeenAt>PRESENCE_TTL_MS)request.seenEnemies.delete(enemyKey);}
        for(const sighting of currentAlerts.values()){
          if(normalize(sighting.locationLabel)!==normalize(request.locationLabel)||!sighting.guildName)continue;
          const enemyKey=normalize(sighting.enemyName),previous=request.seenEnemies.get(enemyKey)||0;
          request.seenEnemies.set(enemyKey,now);
          if(now-previous<=PRESENCE_TTL_MS)continue;
          const message="Watch Out! I have seen "+sighting.enemyName+" from "+sighting.guildName+" at "+request.locationLabel+".";
          try{await sendPrivateReply(request.replyTargetId,request.sender,message);console.log("["+formatTime()+"] Alarm sent to "+request.sender+": "+message);await pause(150);}catch(error){console.error("["+formatTime()+"] Alarm notification to "+request.sender+" failed: "+error.message);}
        }
      }
      for (const [key, record] of presence) {
        if (!currentAlerts.has(key) && now - record.lastSeenAt > PRESENCE_TTL_MS) presence.delete(key);
      }

      for (const [key, sighting] of currentAlerts) {
        let record = presence.get(key);
        const newPresence = !record || now - record.lastSeenAt > PRESENCE_TTL_MS;
        if (newPresence) {
          record = { lastSeenAt: now, alerted: false, lastAttemptAt: 0, massCounted: false };
        } else {
          record.lastSeenAt = now;
        }

        if (!record.massCounted) {
          record.massCounted = true;
          if (sighting.guildName) {
            const locationKey = normalize(sighting.locationLabel);
            let locationSightings = massEnemySightings.get(locationKey);
            if (!locationSightings) massEnemySightings.set(locationKey, locationSightings = new Map());
            locationSightings.set(normalize(sighting.enemyName), { enemyName: sighting.enemyName, guildName: sighting.guildName, playerName: sighting.playerName, locationLabel: sighting.locationLabel, at: now });
          }
        }

        if (!record.alerted && now - record.lastAttemptAt >= 5000) {
          record.lastAttemptAt = now;
          if (validWebhook(config.discordWebhookUrl)) {
            try {
              await postDiscord({ ...config, locationLabel: sighting.locationLabel }, sighting.enemyName, sighting.guildName, sighting.playerName, sighting.enemyLevel, sighting.enemyVocation);
              record.alerted = true;
              console.log(`[${formatTime()}] ALERT for ${sighting.playerName}: Player ${sighting.enemyName} is near ${sighting.locationLabel}`);
            } catch (error) {
              console.error(`[${formatTime()}] Discord alert failed: ${error.message}`);
            }
          } else if (now - lastStatusAt > 15000) {
            console.log("Set discordWebhookUrl in config.json to enable Discord alerts.");
          }
        }
        presence.set(key, record);
      }

      if (config.massEnemyAlertEnabled && validWebhook(config.discordWebhookUrl)) {
        const massWindowMs = config.massEnemyAlertWindowSeconds * 1000;
        const massCooldownMs = config.massEnemyAlertCooldownMinutes * 60 * 1000;
        for (const [locationKey, locationSightings] of massEnemySightings) {
          for (const [enemyKey, entry] of locationSightings) {
            if (now - entry.at > massWindowMs) locationSightings.delete(enemyKey);
          }
          if (locationSightings.size < config.massEnemyAlertThreshold) continue;
          const previousAlertAt = lastMassAlertAt.get(locationKey) || 0;
          if (now - previousAlertAt < massCooldownMs) continue;
          const locationLabel = locationSightings.values().next().value.locationLabel;
          const count = locationSightings.size;
          try {
            const entries=[...locationSightings.values()];
            const names=entries.map((item)=>item.enemyName).slice(0,25).join("\n").slice(0,1000)||"Enemy guild members detected";
            const guilds=[...new Set(entries.map((item)=>item.guildName).filter(Boolean))].join(", ").slice(0,1000)||"Enemy guilds";
            const embed={title:`🚨 Massive enemy movement at ${locationLabel}!`,description:`${count} enemy guild members detected within ${config.massEnemyAlertWindowSeconds} seconds.`,color:0xf1c40f,fields:[{name:"Location",value:locationLabel,inline:true},{name:"Guilds",value:guilds,inline:true},{name:"Players detected",value:names,inline:false}],footer:{text:"Minibia Enemy Eye"},timestamp:new Date().toISOString()};
            await postDiscordContent(config, "@everyone", true, embed);
            lastMassAlertAt.set(locationKey, now);
            locationSightings.clear();
            console.log(`[${formatTime()}] MASS ENEMY ALERT: ${count} enemy guild members at ${locationLabel}.`);
          } catch (error) {
            console.error(`[${formatTime()}] Massive enemy Discord alert failed: ${error.message}`);
          }
        }
      }

      if (now - lastStatusAt > 15000 || targets.length !== lastTargetCount) {
        lastStatusAt = now;
        lastTargetCount = targets.length;
        const players = selected.map((snapshot) => snapshot.playerName).filter(Boolean);
        const detected = snapshots.filter((snapshot) => snapshot.state === "ready" && snapshot.playerName).map((snapshot) => snapshot.playerName);
        const diagnostics = [...new Set(snapshots.map((snapshot) => snapshot.diagnostic).filter(Boolean))];
        const configured = config.monitors.filter((monitor) => monitor.playerName).map((monitor) => monitor.playerName);
        if (!configured.length && config.playerName) configured.push(config.playerName);
        const playerStatus = players.length
          ? players.join(", ")
          : detected.length
            ? "character mismatch (configured: " + (configured.join(", ") || "any") + "; found: " + detected.join(", ") + ")"
            : diagnostics.length ? "waiting (" + diagnostics.join("; ") + ")" : "no matching game character";
        const hookStates=[...new Set(snapshots.map((snapshot)=>snapshot.privateMessageHookState).filter(Boolean))];
        const hookDiagnostics=[...new Set(snapshots.map((snapshot)=>snapshot.privateMessageHookDiagnostic).filter(Boolean))];
        const consoleChannelsFound=snapshots.filter((snapshot)=>snapshot.consoleChannelFound).length;
        console.log("[" + formatTime() + "] Minibia tabs: " + targets.length + "; monitored characters: " + playerStatus + "; visible players: " + observedNames.size + "; private-message hook: " + (hookStates.join(", ") || "unknown") + "; Console channel: " + consoleChannelsFound + "/" + snapshots.filter((snapshot)=>snapshot.state==="ready").length + (hookDiagnostics.length?" [client keys: "+hookDiagnostics.join(" | ")+"]":"") + ".");
      }

      if (selected.length === 0 && now - startedAt > config.loginWaitMinutes * 60 * 1000) {
        console.error(`No matching game character appeared within ${config.loginWaitMinutes} minutes. Check playerName in config.json.`);
        process.exitCode = 1;
        break;
      }
    } catch (error) {
      console.error(`[${formatTime()}] Monitor connection issue: ${error.message}`);
    }

    await pause(SCAN_INTERVAL_MS);
  }
}

process.on("SIGINT", () => {
  console.log("\nStopping Enemy Eye; Chrome remains open.");
  for (const connection of connections.values()) connection.close();
  process.exit(0);
});

run().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});

