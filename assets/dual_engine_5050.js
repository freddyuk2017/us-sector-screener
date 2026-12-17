/**
 * dual_engine_5050.js — US Sector Radar v8.5
 * 50% V4 個股觀察模型 + 50% I6 雙指數（SPY/QQQ 週五 200 日線）+ SGOV 短債現金池
 * - 首頁：每日精準核對看板 + I6 200 日線狀態燈
 * - 持倉頁：自訂總資產計算機（只存本機 localStorage）+ 實倉 vs 模型一鍵核對表
 * 嚴守合規原則：全篇使用個人研究、追蹤計算機及模型參考字眼，絕不含投資建議。
 */
(function () {
  const LS_KEY = "us_radar_5050_cfg_v1";
  const FX_HKD_PER_USD = 7.78;
  const DEFAULT_TOTAL_USD = 100000;

  let cacheData = null;
  let loadingPromise = null;

  function ensureStyles() {
    if (document.getElementById("d50-styles")) return;
    const st = document.createElement("style");
    st.id = "d50-styles";
    st.textContent = `
      .d50-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px 18px;box-shadow:0 1px 3px rgba(15,23,42,.04);color:#0f172a}
      .d50-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px solid #f1f5f9}
      .d50-title{font-size:15.5px;font-weight:700;color:#0f172a;margin:0;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap}
      .d50-sub{font-size:12px;color:#64748b;margin:4px 0 0;line-height:1.5}
      .d50-chip{display:inline-flex;align-items:center;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid transparent}
      .d50-chip-sky{background:#f0f9ff;color:#0369a1;border-color:#bae6fd}
      .d50-chip-slate{background:#f1f5f9;color:#475569;border-color:#e2e8f0}
      .d50-chip-green{background:#ecfdf5;color:#047857;border-color:#a7f3d0}
      .d50-chip-red{background:#fef2f2;color:#b91c1c;border-color:#fecaca}
      .d50-chip-amber{background:#fffbeb;color:#b45309;border-color:#fde68a}
      .d50-btn{display:inline-flex;align-items:center;justify-content:center;padding:6px 12px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:#0369a1;transition:background .15s}
      .d50-btn:hover{background:#f0f9ff}
      .d50-btn-dark{background:#0f172a;color:#fff;border-color:#0f172a}
      .d50-btn-dark:hover{background:#1e293b}
      .d50-btn-green{background:#ecfdf5;color:#047857;border-color:#6ee7b7}
      .d50-btn-green:hover{background:#d1fae5}
      .d50-btn-muted{background:#fff;color:#64748b;border-color:#e2e8f0}
      .d50-btn-muted:hover{background:#f8fafc}
      .d50-tasks{display:flex;flex-direction:column;gap:8px;margin-top:12px}
      .d50-task{display:flex;align-items:flex-start;gap:9px;padding:10px 12px;border-radius:12px;border:1px solid;font-size:12.5px;line-height:1.55}
      .d50-t-red{background:#fef2f2;border-color:#fecaca;color:#7f1d1d}
      .d50-t-green{background:#ecfdf5;border-color:#a7f3d0;color:#064e3b}
      .d50-t-amber{background:#fffbeb;border-color:#fde68a;color:#78350f}
      .d50-t-blue{background:#f0f9ff;border-color:#bae6fd;color:#0c4a6e}
      .d50-t-slate{background:#f8fafc;border-color:#e2e8f0;color:#334155}
      .d50-badge{padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:700;color:#fff;white-space:nowrap;flex-shrink:0;margin-top:2px}
      .d50-b-red{background:#dc2626}.d50-b-green{background:#059669}.d50-b-amber{background:#d97706}.d50-b-blue{background:#0284c7}.d50-b-slate{background:#475569}
      .d50-i6-wrap{margin-top:14px;padding-top:12px;border-top:1px solid #f1f5f9}
      .d50-i6-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:8px}
      @media(min-width:640px){.d50-i6-grid{grid-template-columns:1fr 1fr}}
      .d50-tile{border-radius:12px;border:1px solid #e2e8f0;padding:12px;background:#f8fafc}
      .d50-tile-on{border-color:#a7f3d0;background:#ecfdf5}
      .d50-mono{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
      .d50-seg{display:inline-flex;border:1px solid #e2e8f0;background:#f8fafc;border-radius:9px;padding:2px}
      .d50-seg button{border:0;background:transparent;padding:4px 10px;border-radius:7px;font-size:12px;font-weight:700;color:#64748b;cursor:pointer}
      .d50-seg button.active{background:#fff;color:#0369a1;box-shadow:0 1px 2px rgba(15,23,42,.08)}
      .d50-kpi-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}
      @media(min-width:640px){.d50-kpi-grid{grid-template-columns:1.8fr 1fr 1fr 1fr}}
      .d50-kpi{border:1px solid #e2e8f0;border-radius:12px;padding:11px 12px;background:#fff}
      .d50-kpi-main{border-color:#7dd3fc;background:#f0f9ff}
      .d50-input{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:5px 8px;font-weight:700;color:#0f172a;background:#fff;font-size:13px}
      .d50-input:focus{outline:none;border-color:#0284c7;box-shadow:0 0 0 2px rgba(2,132,199,.18)}
      .d50-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:11px;border:1px solid;font-size:12.5px;margin-top:12px}
      .d50-rows{display:flex;flex-direction:column;gap:8px;margin-top:12px}
      .d50-row{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;background:#fff;display:flex;flex-direction:column;gap:10px}
      @media(min-width:640px){.d50-row{flex-direction:row;align-items:center;justify-content:space-between}}
      .d50-row-right{display:flex;flex-wrap:wrap;align-items:center;gap:10px;justify-content:space-between}
      @media(min-width:640px){.d50-row-right{justify-content:flex-end;gap:14px}}
      .d50-grp{padding:2px 6px;border-radius:5px;font-size:10px;font-weight:700}
      .d50-grp-i6{background:#e0f2fe;color:#075985}.d50-grp-v4{background:#d1fae5;color:#065f46}.d50-grp-ex{background:#f1f5f9;color:#475569}
      .d50-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9}
    `;
    document.head.appendChild(st);
  }

  function loadLocalCfg(holdingsJson) {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            currency: parsed.currency === "HKD" ? "HKD" : "USD",
            totalUsd: Number(parsed.totalUsd) > 0 ? Number(parsed.totalUsd) : DEFAULT_TOTAL_USD,
            actuals: parsed.actuals && typeof parsed.actuals === "object" ? parsed.actuals : {},
          };
        }
      }
    } catch (_) {}

    const seededActuals = { VOO: 0, QQQ: 0, SGOV: 0 };
    if (holdingsJson && Array.isArray(holdingsJson.positions)) {
      for (const p of holdingsJson.positions) {
        const tk = String(p.ticker || "").toUpperCase();
        if (!tk) continue;
        const st = p.state || {};
        if (st.status === "EXITED" && st.exitDate && st.exitDate < "2026-12-01") continue;
        if (Number(p.position_usd) > 0) {
          seededActuals[tk] = Math.round(Number(p.position_usd));
        }
      }
    }
    return { currency: "USD", totalUsd: DEFAULT_TOTAL_USD, actuals: seededActuals };
  }

  function saveLocalCfg(cfg) {
    try {
      localStorage.setItem(
        LS_KEY,
        JSON.stringify({ currency: cfg.currency, totalUsd: cfg.totalUsd, actuals: cfg.actuals })
      );
    } catch (_) {}
  }

  function fmtMoney(usd, currency) {
    const val = Number(usd) || 0;
    if (currency === "HKD") {
      const hkd = Math.round(val * FX_HKD_PER_USD);
      return `${hkd < 0 ? "-" : ""}HK$${Math.abs(hkd).toLocaleString("en-US")}`;
    }
    const r = Math.round(val);
    return `${r < 0 ? "-" : ""}$${Math.abs(r).toLocaleString("en-US")}`;
  }

  function fmtSignedMoney(usd, currency) {
    const val = Number(usd) || 0;
    const prefix = val > 0 ? "+" : val < 0 ? "-" : "";
    return prefix + fmtMoney(Math.abs(val), currency);
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function fetchAllData() {
    if (cacheData) return cacheData;
    if (loadingPromise) return loadingPromise;
    loadingPromise = (async () => {
      const getJson = async (url) => {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
        return res.json();
      };
      const [board, model, holdings] = await Promise.all([
        getJson("./data/board_us.json"),
        getJson("./data/model_portfolio.json"),
        getJson("./data/my_holdings.json"),
      ]);
      cacheData = { board, model, holdings };
      return cacheData;
    })();
    return loadingPromise;
  }

  function computeModelPlan(data, cfg) {
    const { board, model, holdings } = data;
    const totalUsd = cfg.totalUsd;
    const v4Budget = totalUsd * 0.5;
    const i6Budget = totalUsd * 0.5;
    const v4Slot = v4Budget / 10;
    const v4Add = v4Slot * 0.5;
    const i6Half = i6Budget / 2;

    const i6 = board.i6Status || null;
    const spyInfo = i6 && i6.spy ? i6.spy : null;
    const qqqInfo = i6 && i6.qqq ? i6.qqq : null;
    const vooTarget = spyInfo && spyInfo.wkAbove200 ? i6Half : 0;
    const qqqTarget = qqqInfo && qqqInfo.wkAbove200 ? i6Half : 0;

    const mpPositions = model && Array.isArray(model.positions) ? model.positions : [];
    const activeV4 = [];
    const exitedRecent = [];
    const pendingV4 = [];

    for (const p of mpPositions) {
      const tk = String(p.ticker || "").toUpperCase();
      if (!tk) continue;
      if (p.status === "ACTIVE") {
        activeV4.push({
          ticker: tk,
          name: p.name || tk,
          sector: p.sector || "",
          status: "ACTIVE",
          entryDate: p.entryDate || "",
          sl: p.sl,
          retPct: p.retPct,
          fastHit: Boolean(p.fastHit),
          targetUsd: p.fastHit ? v4Slot + v4Add : v4Slot,
        });
      } else if (p.status === "PENDING_OPEN") {
        pendingV4.push({
          ticker: tk,
          name: p.name || tk,
          sector: p.sector || "",
          status: "PENDING_OPEN",
          triggerDate: p.triggerDate || "",
          targetUsd: v4Slot,
        });
      } else if (p.status === "STOP_LOSS" || p.status === "TAKE_PROFIT") {
        exitedRecent.push({
          ticker: tk,
          name: p.name || tk,
          sector: p.sector || "",
          status: p.status,
          exitDate: p.exitDate || "",
          exitPrice: p.exitPrice,
          retPct: p.retPct,
          eventToday: p.eventToday || null,
          targetUsd: 0,
        });
      }
    }

    const hPositions = holdings && Array.isArray(holdings.positions) ? holdings.positions : [];
    const knownTks = new Set([
      ...activeV4.map((x) => x.ticker),
      ...pendingV4.map((x) => x.ticker),
      ...exitedRecent.map((x) => x.ticker),
    ]);
    for (const hp of hPositions) {
      const tk = String(hp.ticker || "").toUpperCase();
      if (!tk || knownTks.has(tk)) continue;
      const st = hp.state || {};
      if (st.status === "EXITED" && st.exitDate && st.exitDate >= "2026-12-01") {
        exitedRecent.push({
          ticker: tk,
          name: hp.name || tk,
          sector: hp.sectorKey || hp.sector || "",
          status: "EXITED",
          exitDate: st.exitDate,
          exitPrice: st.exitPrice,
          retPct: null,
          eventToday: st.exitDate === board.latestMarketDate ? "EXITED" : null,
          targetUsd: 0,
        });
        knownTks.add(tk);
      }
    }

    const xlk = board.xlkFast || null;
    const xlkPicks = xlk && xlk.triggered && Array.isArray(xlk.picks) ? xlk.picks : [];
    for (const xp of xlkPicks) {
      const tk = String(xp.ticker || "").toUpperCase();
      if (!tk || knownTks.has(tk)) continue;
      pendingV4.push({
        ticker: tk,
        name: tk,
        sector: "XLK快線",
        status: "XLK_FAST",
        triggerDate: board.latestMarketDate || "",
        ret20: xp.ret20,
        targetUsd: v4Slot,
      });
      knownTks.add(tk);
    }

    const v4ActiveSum =
      activeV4.reduce((a, b) => a + b.targetUsd, 0) + pendingV4.reduce((a, b) => a + b.targetUsd, 0);
    const v4IdleCash = Math.max(0, v4Budget - v4ActiveSum);
    const i6IdleCash = Math.max(0, i6Budget - vooTarget - qqqTarget);
    const sgovTarget = v4IdleCash + i6IdleCash;

    return {
      totalUsd,
      v4Budget,
      i6Budget,
      v4Slot,
      v4Add,
      i6Half,
      i6,
      spyInfo,
      qqqInfo,
      vooTarget,
      qqqTarget,
      sgovTarget,
      v4IdleCash,
      i6IdleCash,
      activeV4,
      pendingV4,
      exitedRecent,
      xlk,
      lmd: board.latestMarketDate || (model && model.latestMarketDate) || "",
    };
  }

  function renderHomeCard(mount, data) {
    ensureStyles();
    const cfg = loadLocalCfg(data.holdings);
    const plan = computeModelPlan(data, cfg);
    const cur = cfg.currency;

    const tasks = [];
    const todayExits = plan.exitedRecent.filter(
      (x) => x.eventToday || (x.exitDate && x.exitDate === plan.lmd)
    );
    for (const ex of todayExits) {
      const userAmt = Number(cfg.actuals[ex.ticker] || 0);
      const pxTxt = ex.exitPrice ? `$${Number(ex.exitPrice).toFixed(2)}` : "";
      tasks.push({
        tone: "red",
        badge: "觸線核對",
        text: `<b>${esc(ex.ticker)}</b>（${esc(ex.sector)}）於 ${esc(ex.exitDate)} 觸及參考線 ${esc(pxTxt)}。${
          userAmt > 0 ? `本機紀錄尚有 <b>${fmtMoney(userAmt, cur)}</b>，請核對是否已同步離場。` : "請核對個人紀錄已清空。"
        }`,
      });
    }

    for (const pd of plan.pendingV4) {
      const isFast = pd.status === "XLK_FAST";
      tasks.push({
        tone: "green",
        badge: isFast ? "XLK 快線亮燈" : "新板塊焦點",
        text: `<b>${esc(pd.ticker)}</b>（${esc(pd.sector)}）符合觀察條件｜1 份模型參考額度 <b class="d50-mono">${fmtMoney(
          pd.targetUsd,
          cur
        )}</b>（開市跳空 ≤ +2.5% 先有效，風險參考線 ${isFast ? "-8%" : "-10%"}）。`,
      });
    }

    if (plan.xlk && !plan.xlk.triggered && plan.xlk.belowSma50 && Number(plan.xlk.consec) === 1) {
      tasks.push({
        tone: "amber",
        badge: "快線預備 1/2",
        text: `<b>XLK</b> 企穩 EMA20（$${plan.xlk.e20}）第 1 日，留意下一個交易日收市是否連續第 2 日守穩。`,
      });
    }

    if (plan.spyInfo && plan.qqqInfo) {
      const s = plan.spyInfo;
      const q = plan.qqqInfo;
      const fridayNote = plan.i6.isWeekEnd
        ? `今日（${plan.i6.asOfDate}）為本週五收市判定日`
        : `以最近週五（${plan.i6.lastWeekEndDate}）收市為準`;
      const sFlipped = s.above200 !== s.wkAbove200;
      const qFlipped = q.above200 !== q.wkAbove200;
      if (plan.i6.isWeekEnd && (sFlipped || qFlipped)) {
        tasks.push({
          tone: "blue",
          badge: "週五 I6 判定",
          text: `${fridayNote}：200 日線狀態轉換，請按下方紅綠燈核對下週一 VOO / QQQ / SGOV 比例。`,
        });
      } else if (!s.wkAbove200 && !q.wkAbove200) {
        tasks.push({
          tone: "slate",
          badge: "I6 雙指數防守",
          text: `${fridayNote}：SPY（${s.vsSma200Pct}%）與 QQQ（${q.vsSma200Pct}%）均低於 200 日線，I6 50% 額度（<b class="d50-mono">${fmtMoney(
            plan.i6Budget,
            cur
          )}</b>）維持 <b>SGOV</b> 短債防守狀態。`,
        });
      } else {
        tasks.push({
          tone: "green",
          badge: "I6 雙指數狀態",
          text: `${fridayNote}：VOO 參考 <b class="d50-mono">${fmtMoney(plan.vooTarget, cur)}</b>｜QQQ 參考 <b class="d50-mono">${fmtMoney(
            plan.qqqTarget,
            cur
          )}</b>｜SGOV 防守 <b class="d50-mono">${fmtMoney(plan.i6IdleCash, cur)}</b>。`,
        });
      }
    }

    if (tasks.length === 0) {
      tasks.push({
        tone: "slate",
        badge: "平穩觀望",
        text: `今日（${esc(plan.lmd)}）無新觸發或觸線事件，既有 V4 活躍名單按原參考線追蹤，空置額度參考泊入 SGOV。`,
      });
    }

    const renderI6Tile = (info, targetUsd) => {
      if (!info) return "";
      const on = Boolean(info.wkAbove200);
      const dailyOn = Boolean(info.above200);
      return `
        <div class="d50-tile ${on ? "d50-tile-on" : ""}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
            <div>
              <span class="d50-mono" style="font-weight:700;font-size:14px;color:#0f172a">${esc(info.etf)}</span>
              <span style="font-size:11px;color:#64748b;margin-left:4px">(${esc(info.proxy)})</span>
            </div>
            <span class="d50-chip ${on ? "d50-chip-green" : "d50-chip-red"}">${on ? "🟢 企穩 200日線" : "🔴 低於 200日線"}</span>
          </div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;font-size:12px;margin-top:8px">
            <span style="color:#64748b">最新收市 <b class="d50-mono" style="color:#0f172a">$${info.close.toFixed(2)}</b></span>
            <span class="d50-mono" style="font-weight:700;color:${dailyOn ? "#047857" : "#dc2626"}">
              距200線 ${info.vsSma200Pct >= 0 ? "+" : ""}${info.vsSma200Pct.toFixed(1)}%
            </span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;margin-top:8px;padding-top:7px;border-top:1px solid #e2e8f0;color:#475569">
            <span>200日線：<b class="d50-mono" style="color:#0f172a">$${info.sma200.toFixed(2)}</b></span>
            <span>模型參考：<b class="d50-mono" style="color:#0f172a">${on ? `${esc(info.etf)} ${fmtMoney(targetUsd, cur)}` : `SGOV ${fmtMoney(plan.i6Half, cur)}`}</b></span>
          </div>
        </div>
      `;
    };

    mount.innerHTML = `
      <section aria-label="50/50 雙引擎每日狀態" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              50/50 雙引擎 · 每日核對看板
              <span class="d50-chip d50-chip-sky">50% V4 + 50% I6</span>
            </h2>
            <p class="d50-sub">
              模擬總額 <b class="d50-mono" style="color:#0f172a">${fmtMoney(plan.totalUsd, cur)}</b>：V4 每份 <b class="d50-mono" style="color:#0f172a">${fmtMoney(plan.v4Slot, cur)}</b>｜I6 各 <b class="d50-mono" style="color:#0f172a">${fmtMoney(plan.i6Half, cur)}</b>｜SGOV 參考 <b class="d50-mono" style="color:#047857">${fmtMoney(plan.sgovTarget, cur)}</b>
            </p>
          </div>
          <button type="button" id="dual5050-goto-holdings" class="d50-btn">改總額／核對實倉 →</button>
        </div>

        <div class="d50-tasks">
          ${tasks
            .map(
              (t) => `
            <div class="d50-task d50-t-${t.tone}">
              <span class="d50-badge d50-b-${t.tone}">${esc(t.badge)}</span>
              <div>${t.text}</div>
            </div>
          `
            )
            .join("")}
        </div>

        ${
          plan.spyInfo && plan.qqqInfo
            ? `
          <div class="d50-i6-wrap">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px">
              <span style="font-weight:700;color:#0f172a">I6 雙指數 · 每週五 200 日線狀態燈</span>
              <span style="font-size:11px;color:#64748b">最近判定週五：<b class="d50-mono" style="color:#334155">${esc(plan.i6.lastWeekEndDate)}</b>（企穩＝持有，跌穿＝泊 SGOV）</span>
            </div>
            <div class="d50-i6-grid">
              ${renderI6Tile(plan.spyInfo, plan.vooTarget)}
              ${renderI6Tile(plan.qqqInfo, plan.qqqTarget)}
            </div>
          </div>
        `
            : ""
        }
      </section>
    `;

    const btn = mount.querySelector("#dual5050-goto-holdings");
    if (btn) {
      btn.addEventListener("click", () => {
        const allBtns = Array.from(document.querySelectorAll("button"));
        const target = allBtns.find((b) => b.textContent && b.textContent.includes("持倉追蹤"));
        if (target) target.click();
      });
    }
  }

  function renderHoldingsReconciler(mount, data) {
    ensureStyles();
    const cfg = loadLocalCfg(data.holdings);
    const plan = computeModelPlan(data, cfg);
    const cur = cfg.currency;

    const rows = [];
    const seen = new Set();

    rows.push({
      group: "I6",
      ticker: "VOO",
      label: "標普500（睇 SPY 週五200日線）",
      modelStatus: plan.spyInfo && plan.spyInfo.wkAbove200 ? "週五企穩 200線" : "低於 200線防守",
      targetUsd: plan.vooTarget,
      isExited: false,
    });
    rows.push({
      group: "I6",
      ticker: "QQQ",
      label: "納指100（睇 QQQ 週五200日線）",
      modelStatus: plan.qqqInfo && plan.qqqInfo.wkAbove200 ? "週五企穩 200線" : "低於 200線防守",
      targetUsd: plan.qqqTarget,
      isExited: false,
    });
    rows.push({
      group: "I6",
      ticker: "SGOV",
      label: "短期美債現金池（I6 防守 + V4 空餘）",
      modelStatus: `I6 ${fmtMoney(plan.i6IdleCash, cur)} + V4 空位 ${fmtMoney(plan.v4IdleCash, cur)}`,
      targetUsd: plan.sgovTarget,
      isExited: false,
    });
    seen.add("VOO");
    seen.add("QQQ");
    seen.add("SGOV");

    for (const p of plan.activeV4) {
      rows.push({
        group: "V4",
        ticker: p.ticker,
        label: `${p.sector} · ${p.entryDate ? p.entryDate.slice(5) + "起" : "活躍"}${p.sl ? ` · SL $${Number(p.sl).toFixed(1)}` : ""}`,
        modelStatus: p.fastHit ? "活躍（1.5 份）" : "活躍（1 份）",
        targetUsd: p.targetUsd,
        isExited: false,
      });
      seen.add(p.ticker);
    }

    for (const p of plan.pendingV4) {
      if (seen.has(p.ticker)) continue;
      rows.push({
        group: "V4",
        ticker: p.ticker,
        label: `${p.sector} · 新訊號（開市高開 ≤2.5%）`,
        modelStatus: p.status === "XLK_FAST" ? "XLK 快線亮燈" : "待開市觀察",
        targetUsd: p.targetUsd,
        isExited: false,
      });
      seen.add(p.ticker);
    }

    for (const ex of plan.exitedRecent) {
      if (seen.has(ex.ticker)) continue;
      const uAmt = Number(cfg.actuals[ex.ticker] || 0);
      if (uAmt > 0 || ex.eventToday || ex.exitDate === plan.lmd) {
        rows.push({
          group: "V4",
          ticker: ex.ticker,
          label: `${ex.sector} · ${ex.exitDate} 觸及參考線${ex.exitPrice ? ` $${Number(ex.exitPrice).toFixed(2)}` : ""}`,
          modelStatus: "模型已離場",
          targetUsd: 0,
          isExited: true,
        });
        seen.add(ex.ticker);
      }
    }

    for (const [tk, val] of Object.entries(cfg.actuals)) {
      const up = tk.toUpperCase();
      if (seen.has(up)) continue;
      if (Number(val) > 0) {
        rows.push({
          group: "EXTRA",
          ticker: up,
          label: "個人額外紀錄（非目前 Top 2 名單）",
          modelStatus: "自行追蹤",
          targetUsd: 0,
          isExited: false,
          isExtra: true,
        });
        seen.add(up);
      }
    }

    let diffCount = 0;
    let totalActualUsd = 0;
    const evaluated = rows.map((r) => {
      const actualUsd = Math.max(0, Number(cfg.actuals[r.ticker] || 0));
      totalActualUsd += actualUsd;
      const diffUsd = actualUsd - r.targetUsd;
      const tol = Math.max(500, r.targetUsd * 0.15);

      let statusTag = "✅ 吻合";
      let chipCls = "d50-chip-green";
      let advice = "";

      if (r.isExited && actualUsd > 0) {
        statusTag = "🚨 待核對離場";
        chipCls = "d50-chip-red";
        advice = `模型已觸線，尚餘 ${fmtMoney(actualUsd, cur)}`;
        diffCount += 1;
      } else if (r.isExtra && actualUsd > 0) {
        statusTag = "📌 額外持倉";
        chipCls = "d50-chip-slate";
        advice = "不屬目前 Top 2，按原止蝕自行追蹤";
      } else if (r.targetUsd === 0 && actualUsd === 0) {
        statusTag = "✅ 空倉吻合";
        chipCls = "d50-chip-green";
      } else if (Math.abs(diffUsd) <= tol) {
        statusTag = "✅ 吻合";
        chipCls = "d50-chip-green";
      } else if (diffUsd > tol) {
        statusTag = "⚠️ 偏重";
        chipCls = "d50-chip-amber";
        advice = `超出目標 ${fmtSignedMoney(diffUsd, cur)}`;
        diffCount += 1;
      } else {
        statusTag = actualUsd === 0 ? "🆕 未配置" : "⚠️ 偏輕";
        chipCls = "d50-chip-sky";
        advice = `少於目標 ${fmtSignedMoney(diffUsd, cur)}`;
        diffCount += 1;
      }

      return { ...r, actualUsd, diffUsd, statusTag, chipCls, advice };
    });

    const unallocatedUsd = plan.totalUsd - totalActualUsd;
    const displayTotalInput = cur === "HKD" ? Math.round(plan.totalUsd * FX_HKD_PER_USD) : Math.round(plan.totalUsd);

    mount.innerHTML = `
      <section aria-label="自訂總資產與 50/50 核對表" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              50/50 總資產計算機 · 實倉核對表
              <span class="d50-chip d50-chip-slate">🔒 只存本機瀏覽器</span>
            </h2>
            <p class="d50-sub">自行填寫模擬總資產同各項實際持有金額，自動比對 50% V4 + 50% I6 模型有冇遺漏或偏重。</p>
          </div>
          <div class="d50-seg">
            <button type="button" data-cur="USD" class="dual-cur-btn ${cur === "USD" ? "active" : ""}">USD 美元</button>
            <button type="button" data-cur="HKD" class="dual-cur-btn ${cur === "HKD" ? "active" : ""}">HKD 港元</button>
          </div>
        </div>

        <div class="d50-kpi-grid">
          <div class="d50-kpi d50-kpi-main">
            <label for="dual-total-input" style="font-size:11px;font-weight:700;color:#075985">自訂總資產（${cur === "HKD" ? "港元 HK$" : "美元 US$"}）</label>
            <div style="display:flex;align-items:center;gap:6px;margin-top:5px">
              <span class="d50-mono" style="font-weight:700;color:#64748b;font-size:13px">${cur === "HKD" ? "HK$" : "$"}</span>
              <input id="dual-total-input" type="number" step="1000" min="1000" value="${displayTotalInput}" class="d50-input d50-mono" style="font-size:16px" />
            </div>
            <div style="font-size:11px;color:#64748b;margin-top:5px">≈ ${cur === "HKD" ? fmtMoney(plan.totalUsd, "USD") : fmtMoney(plan.totalUsd, "HKD")}（匯率 7.78）</div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">V4 銀包 (50%)</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;margin-top:3px">${fmtMoney(plan.v4Budget, cur)}</div>
            <div style="font-size:11px;color:#0369a1;margin-top:5px">每份(1/10)：<b class="d50-mono">${fmtMoney(plan.v4Slot, cur)}</b></div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">I6 雙指數 (50%)</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;margin-top:3px">${fmtMoney(plan.i6Budget, cur)}</div>
            <div style="font-size:11px;color:#475569;margin-top:5px">VOO/QQQ 各 <b class="d50-mono">${fmtMoney(plan.i6Half, cur)}</b></div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">SGOV 短債參考</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#047857;margin-top:3px">${fmtMoney(plan.sgovTarget, cur)}</div>
            <div style="font-size:11px;color:#64748b;margin-top:5px">未部署現金收息</div>
          </div>
        </div>

        <div class="d50-banner ${diffCount > 0 ? "d50-t-amber" : "d50-t-green"}">
          <span style="font-weight:700">
            ${diffCount > 0 ? `⚠️ 核對發現 ${diffCount} 項與 50/50 模型目標有差異` : "✅ 全部項目與 50/50 模型目標吻合！"}
          </span>
          <span class="d50-mono" style="font-size:11.5px">
            已填總計：<b>${fmtMoney(totalActualUsd, cur)}</b>｜未分配差額：<b>${fmtSignedMoney(unallocatedUsd, cur)}</b>
          </span>
        </div>

        <div class="d50-rows">
          ${evaluated
            .map((r) => {
              const displayActual = cur === "HKD" ? Math.round(r.actualUsd * FX_HKD_PER_USD) : Math.round(r.actualUsd);
              const grpCls = r.group === "I6" ? "d50-grp-i6" : r.group === "V4" ? "d50-grp-v4" : "d50-grp-ex";
              return `
              <div class="d50-row">
                <div style="min-width:0">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
                    <span class="d50-grp ${grpCls}">${r.group === "EXTRA" ? "其他" : r.group}</span>
                    <span class="d50-mono" style="font-weight:700;font-size:14px;color:#0f172a">${esc(r.ticker)}</span>
                    <span style="font-size:11.5px;color:#64748b">${esc(r.modelStatus)}</span>
                  </div>
                  <div style="font-size:11.5px;color:#64748b;margin-top:3px">${esc(r.label)}</div>
                </div>

                <div class="d50-row-right">
                  <div style="text-align:right">
                    <div style="font-size:10px;color:#94a3b8">模型目標</div>
                    <div class="d50-mono" style="font-size:12.5px;font-weight:700;color:#1e293b">${fmtMoney(r.targetUsd, cur)}</div>
                  </div>

                  <div style="width:116px">
                    <div style="font-size:10px;color:#94a3b8;margin-bottom:2px">我實際持有 (${cur})</div>
                    <input type="number" min="0" step="100" data-tk="${esc(r.ticker)}" value="${displayActual}" class="dual-actual-input d50-input d50-mono" />
                  </div>

                  <div style="min-width:112px;text-align:right">
                    <span class="d50-chip ${r.chipCls}">${r.statusTag}</span>
                    ${r.advice ? `<div class="d50-mono" style="font-size:10.5px;color:#64748b;margin-top:3px">${esc(r.advice)}</div>` : ""}
                  </div>
                </div>
              </div>
            `;
            })
            .join("")}
        </div>

        <div class="d50-foot">
          <div style="display:flex;align-items:center;gap:6px">
            <input id="dual-add-tk" type="text" placeholder="新增其他代號 (如 AAPL)" class="d50-input" style="width:155px;text-transform:uppercase;font-size:12px" />
            <button type="button" id="dual-add-btn" class="d50-btn d50-btn-dark">+ 加入核對</button>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <button type="button" id="dual-sync-model-btn" class="d50-btn d50-btn-green">一鍵套用模型目標值</button>
            <button type="button" id="dual-reset-btn" class="d50-btn d50-btn-muted">重設</button>
          </div>
        </div>
      </section>
    `;

    mount.querySelectorAll(".dual-cur-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cfg.currency = btn.getAttribute("data-cur") === "HKD" ? "HKD" : "USD";
        saveLocalCfg(cfg);
        renderHoldingsReconciler(mount, data);
      });
    });

    const totalInput = mount.querySelector("#dual-total-input");
    if (totalInput) {
      totalInput.addEventListener("change", () => {
        const v = Number(totalInput.value);
        if (v > 0) {
          cfg.totalUsd = cfg.currency === "HKD" ? v / FX_HKD_PER_USD : v;
          saveLocalCfg(cfg);
          renderHoldingsReconciler(mount, data);
        }
      });
    }

    mount.querySelectorAll(".dual-actual-input").forEach((inp) => {
      inp.addEventListener("change", () => {
        const tk = inp.getAttribute("data-tk");
        const rawV = Math.max(0, Number(inp.value) || 0);
        cfg.actuals[tk] = cfg.currency === "HKD" ? Math.round(rawV / FX_HKD_PER_USD) : Math.round(rawV);
        saveLocalCfg(cfg);
        renderHoldingsReconciler(mount, data);
      });
    });

    const addBtn = mount.querySelector("#dual-add-btn");
    const addInp = mount.querySelector("#dual-add-tk");
    if (addBtn && addInp) {
      addBtn.addEventListener("click", () => {
        const tk = addInp.value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, "");
        if (!tk) return;
        cfg.actuals[tk] = cfg.actuals[tk] || Math.round(plan.v4Slot);
        saveLocalCfg(cfg);
        renderHoldingsReconciler(mount, data);
      });
    }

    const syncBtn = mount.querySelector("#dual-sync-model-btn");
    if (syncBtn) {
      syncBtn.addEventListener("click", () => {
        const nextAct = {};
        for (const r of rows) {
          nextAct[r.ticker] = r.targetUsd > 0 ? Math.round(r.targetUsd) : 0;
        }
        cfg.actuals = nextAct;
        saveLocalCfg(cfg);
        renderHoldingsReconciler(mount, data);
      });
    }

    const resetBtn = mount.querySelector("#dual-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        try {
          localStorage.removeItem(LS_KEY);
        } catch (_) {}
        renderHoldingsReconciler(mount, data);
      });
    }
  }

  async function hydrateMounts() {
    const homeMount = document.getElementById("dual5050-home-mount");
    const holdMount = document.getElementById("dual5050-holdings-mount");
    if (!homeMount && !holdMount) return;
    try {
      const data = await fetchAllData();
      if (homeMount && !homeMount.dataset.hydrated) {
        homeMount.dataset.hydrated = "1";
        renderHomeCard(homeMount, data);
      }
      if (holdMount && !holdMount.dataset.hydrated) {
        holdMount.dataset.hydrated = "1";
        renderHoldingsReconciler(holdMount, data);
      }
    } catch (e) {
      console.error("[dual_engine_5050] load error:", e);
    }
  }

  function boot() {
    const root = document.getElementById("root");
    if (!root) return;
    const obs = new MutationObserver(() => {
      hydrateMounts();
    });
    obs.observe(root, { childList: true, subtree: true });
    hydrateMounts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
