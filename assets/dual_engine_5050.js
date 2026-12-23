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
      const [board, model, holdings, backtest] = await Promise.all([
        getJson("./data/board_us.json"),
        getJson("./data/model_portfolio.json"),
        getJson("./data/my_holdings.json"),
        getJson("./data/backtest_summary.json").catch(() => null),
      ]);
      cacheData = { board, model, holdings, backtest };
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
          tag: p.tag || "V4",
          status: "ACTIVE",
          triggerDate: p.triggerDate || "",
          entryDate: p.entryDate || "",
          entryPrice: p.entryPrice != null ? Number(p.entryPrice) : null,
          lastClose: p.lastClose != null ? Number(p.lastClose) : null,
          sl: p.sl != null ? Number(p.sl) : null,
          retPct: p.retPct != null ? Number(p.retPct) : null,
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

    // 1. Any exited stock that user STILL has non-zero actual holding for (highest priority!)
    for (const ex of plan.exitedRecent) {
      const userAmt = Number(cfg.actuals[ex.ticker] || 0);
      if (userAmt > 0) {
        const pxTxt = ex.exitPrice ? `$${Number(ex.exitPrice).toFixed(2)}` : "";
        tasks.push({
          tone: "red",
          badge: "待核對離場",
          text: `<b>${esc(ex.ticker)}</b>（${esc(ex.sector)}）已於 ${esc(ex.exitDate)} 觸及參考線 ${esc(pxTxt)}，你本機紀錄尚有 <b class="d50-mono">${fmtMoney(userAmt, cur)}</b>，請核對是否已同步平倉並歸零。`,
        });
      }
    }

    // 2. Active model stocks (V4 + XLK fast-watch unified!) that user hasn't recorded yet (actual === 0)
    for (const p of plan.activeV4) {
      const userAmt = Number(cfg.actuals[p.ticker] || 0);
      if (userAmt <= 0) {
        const isFast = String(p.tag || "").includes("快線");
        const px = p.lastClose || p.entryPrice;
        const approxSh = px && px > 0 ? Math.max(1, Math.round(p.targetUsd / px)) : null;
        const retTxt =
          p.retPct != null ? `（${p.retPct >= 0 ? "+" : ""}${p.retPct.toFixed(1)}%）` : "";
        const priceFlow =
          p.entryPrice && p.lastClose
            ? `模型價 $${p.entryPrice.toFixed(2)} → 現價 <b>$${p.lastClose.toFixed(2)}</b>${retTxt}`
            : p.lastClose
            ? `現價 <b>$${p.lastClose.toFixed(2)}</b>`
            : "";
        tasks.push({
          tone: "green",
          badge: isFast ? "XLK 快線未記錄" : "V4 活躍未記錄",
          text: `<b>${esc(p.ticker)}</b>（${esc(p.sector)} · ${esc(p.entryDate ? p.entryDate.slice(5) + "起" : "活躍")}）｜${priceFlow}｜目標 <b class="d50-mono">${fmtMoney(
            p.targetUsd,
            cur
          )}</b>${approxSh ? `（約 ${approxSh} 股）` : ""}${p.sl ? `｜風險線 <b class="d50-mono">$${p.sl.toFixed(2)}</b>` : ""}`,
        });
      }
    }

    // 3. Brand-new pending next-open signals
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

    // 4. XLK 1/2 countdown warning
    if (plan.xlk && !plan.xlk.triggered && plan.xlk.belowSma50 && Number(plan.xlk.consec) === 1) {
      tasks.push({
        tone: "amber",
        badge: "快線預備 1/2",
        text: `<b>XLK</b> 企穩 EMA20（$${plan.xlk.e20}）第 1 日，留意下一個交易日收市是否連續第 2 日守穩。`,
      });
    }

    // 5. I6 Friday state change alert (only when Friday actually triggers/changes or mismatch)
    if (plan.spyInfo && plan.qqqInfo) {
      const s = plan.spyInfo;
      const q = plan.qqqInfo;
      const sFlipped = s.above200 !== s.wkAbove200;
      const qFlipped = q.above200 !== q.wkAbove200;
      if (plan.i6.isWeekEnd && (sFlipped || qFlipped)) {
        tasks.push({
          tone: "blue",
          badge: "週五 I6 轉燈",
          text: `今日（${esc(plan.i6.asOfDate)}）週五收市 200 日線狀態轉換，請按下方紅綠燈核對下週一 VOO / QQQ / SGOV 比例。`,
        });
      }
    }

    const hasAction = tasks.length > 0;
    if (!hasAction) {
      tasks.push({
        tone: "green",
        badge: "全部吻合",
        text: `截至 ${esc(plan.lmd)} 無需調倉：所有活躍模型股（${plan.activeV4.length} 隻）及 I6 雙指數（週五 200 日線）均已對齊，安心持有並讓 SGOV 收息即可。`,
      });
    }

    const renderActiveStockTile = (p) => {
      const userAmt = Number(cfg.actuals[p.ticker] || 0);
      const isHeld = userAmt > 0;
      const isFast = String(p.tag || "").includes("快線");
      const retPos = (p.retPct ?? 0) >= 0;
      return `
        <div class="d50-tile ${isHeld ? "" : "d50-tile-on"}" style="background:${isHeld ? "#ffffff" : "#f0fdf4"};border-color:${isHeld ? "#e2e8f0" : "#86efac"}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
              <span class="d50-mono" style="font-weight:700;font-size:15px;color:#0f172a">${esc(p.ticker)}</span>
              <span class="d50-grp ${isFast ? "d50-grp-i6" : "d50-grp-v4"}">${isFast ? "XLK 快線" : esc(p.sector)}</span>
              ${p.entryDate ? `<span class="d50-mono" style="font-size:10.5px;color:#64748b">${esc(p.entryDate.slice(5))}起</span>` : ""}
            </div>
            <span class="d50-chip ${isHeld ? "d50-chip-slate" : "d50-chip-green"}">${isHeld ? "✅ 已記錄" : "🆕 未記錄"}</span>
          </div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:7px;font-size:12px">
            <span style="color:#64748b">模型價 <b class="d50-mono" style="color:#334155">${p.entryPrice ? "$" + p.entryPrice.toFixed(2) : "--"}</b> → 現價 <b class="d50-mono" style="color:#0f172a">${p.lastClose ? "$" + p.lastClose.toFixed(2) : "--"}</b></span>
            <span class="d50-mono" style="font-weight:700;color:${retPos ? "#047857" : "#dc2626"}">${p.retPct != null ? (p.retPct >= 0 ? "+" : "") + p.retPct.toFixed(1) + "%" : "--"}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11px;margin-top:7px;padding-top:6px;border-top:1px solid #e2e8f0;color:#475569">
            <span>目標：<b class="d50-mono" style="color:#0f172a">${fmtMoney(p.targetUsd, cur)}</b></span>
            <span>風險線：<b class="d50-mono" style="color:#dc2626">${p.sl ? "$" + p.sl.toFixed(2) : "--"}</b></span>
          </div>
        </div>
      `;
    };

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
            <span style="color:#64748b">${esc(info.date)} 收市 <b class="d50-mono" style="color:#0f172a">$${info.close.toFixed(2)}</b></span>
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
      <section aria-label="50/50 雙引擎今日總覽" class="d50-card" style="border-color:${hasAction ? "#7dd3fc" : "#a7f3d0"};border-width:1.5px">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              🎯 今日一覽（50% V4 + 50% I6）
              <span class="d50-chip ${hasAction ? "d50-chip-sky" : "d50-chip-green"}">${hasAction ? `${tasks.length} 項待核對` : "無需調倉"}</span>
            </h2>
            <p class="d50-sub">
              數據日 <b class="d50-mono" style="color:#0f172a">${esc(plan.lmd)}</b>｜模擬總額 <b class="d50-mono" style="color:#0f172a">${fmtMoney(plan.totalUsd, cur)}</b>｜V4 每份 <b class="d50-mono" style="color:#0f172a">${fmtMoney(plan.v4Slot, cur)}</b>｜SGOV 現金池 <b class="d50-mono" style="color:#047857">${fmtMoney(plan.sgovTarget, cur)}</b>
            </p>
          </div>
          <button type="button" id="dual5050-goto-holdings" class="d50-btn">去持倉頁入數／核對 →</button>
        </div>

        <!-- Zone 1: Action Checklist -->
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

        <!-- Zone 2: Unified Active V4 + XLK Fast Grid -->
        <div class="d50-i6-wrap">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px">
            <span style="font-weight:700;color:#0f172a">📋 目前活躍名單（V4 ＋ XLK 快線合覽 · 共 ${plan.activeV4.length} 隻）</span>
            <span style="font-size:11px;color:#64748b">已觸線離場股已自動移至「持倉追蹤 → 已離場紀錄」</span>
          </div>
          ${
            plan.activeV4.length > 0
              ? `<div class="d50-i6-grid">${plan.activeV4.map(renderActiveStockTile).join("")}</div>`
              : `<div style="margin-top:8px;padding:10px;border-radius:10px;background:#f8fafc;font-size:12px;color:#64748b;text-align:center">目前沒有活躍個股，V4 額度全數保留於 SGOV 防守。</div>`
          }
        </div>

        <!-- Zone 3: I6 200MA Traffic Lights -->
        ${
          plan.spyInfo && plan.qqqInfo
            ? `
          <div class="d50-i6-wrap">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font-size:12px">
              <span style="font-weight:700;color:#0f172a">🧭 I6 雙指數 · 每週五 200 日線狀態燈</span>
              <span style="font-size:11px;color:#64748b">最近判定週五：<b class="d50-mono" style="color:#334155">${esc(plan.i6.lastWeekEndDate)}</b>（週五企穩＝持有，跌穿＝泊 SGOV）</span>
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

    // Separate cleaned exited positions (actual === 0) into a collapsed archive drawer!
    const exitedArchive = [];
    for (const ex of plan.exitedRecent) {
      if (seen.has(ex.ticker)) continue;
      const uAmt = Number(cfg.actuals[ex.ticker] || 0);
      const item = {
        group: "V4",
        ticker: ex.ticker,
        label: `${ex.sector} · ${ex.exitDate} 觸及參考線${ex.exitPrice ? ` $${Number(ex.exitPrice).toFixed(2)}` : ""}${ex.retPct != null ? ` (${ex.retPct >= 0 ? "+" : ""}${ex.retPct.toFixed(1)}%)` : ""}`,
        modelStatus: "已觸線離場",
        targetUsd: 0,
        isExited: true,
      };
      if (uAmt > 0) {
        // Still held by user -> keep visible with red alert + 1-tap clear button!
        rows.push(item);
      } else {
        // Already zeroed -> move cleanly out of active holdings into collapsed drawer!
        exitedArchive.push(item);
      }
      seen.add(ex.ticker);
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

                  <div style="min-width:118px;text-align:right">
                    <span class="d50-chip ${r.chipCls}">${r.statusTag}</span>
                    ${r.advice ? `<div class="d50-mono" style="font-size:10.5px;color:#64748b;margin-top:3px">${esc(r.advice)}</div>` : ""}
                    ${r.isExited && r.actualUsd > 0 ? `<button type="button" data-zero-tk="${esc(r.ticker)}" class="dual-zero-btn d50-btn d50-btn-muted" style="margin-top:4px;padding:2px 8px;font-size:10.5px;color:#b91c1c;border-color:#fecaca;background:#fef2f2">✓ 已平倉歸零</button>` : ""}
                  </div>
                </div>
              </div>
            `;
            })
            .join("")}
        </div>

        ${
          exitedArchive.length > 0
            ? `
          <div style="margin-top:10px">
            <button type="button" id="dual-toggle-exited" class="d50-btn d50-btn-muted" style="width:100%;justify-content:space-between;padding:7px 12px;background:#f8fafc;font-size:11.5px">
              <span>📁 已觸線／已離場紀錄（${exitedArchive.length} 隻已歸檔，唔阻住現役持倉）</span>
              <span id="dual-toggle-exited-arrow" class="d50-mono">展開 ▾</span>
            </button>
            <div id="dual-exited-drawer" style="display:none;margin-top:8px" class="d50-rows">
              ${exitedArchive
                .map(
                  (ex) => `
                <div class="d50-row" style="background:#f8fafc;opacity:0.86">
                  <div style="min-width:0">
                    <div style="display:flex;align-items:center;gap:6px">
                      <span class="d50-grp d50-grp-ex">已結束</span>
                      <span class="d50-mono" style="font-weight:700;font-size:13px;color:#475569">${esc(ex.ticker)}</span>
                    </div>
                    <div style="font-size:11px;color:#64748b;margin-top:2px">${esc(ex.label)}</div>
                  </div>
                  <span class="d50-chip d50-chip-slate">已清倉歸零</span>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }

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

    mount.querySelectorAll(".dual-zero-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tk = btn.getAttribute("data-zero-tk");
        if (tk) {
          cfg.actuals[tk] = 0;
          saveLocalCfg(cfg);
          renderHoldingsReconciler(mount, data);
        }
      });
    });

    const exToggle = mount.querySelector("#dual-toggle-exited");
    const exArrow = mount.querySelector("#dual-toggle-exited-arrow");
    const exDrawer = mount.querySelector("#dual-exited-drawer");
    if (exToggle && exDrawer) {
      let exOpen = false;
      exToggle.addEventListener("click", () => {
        exOpen = !exOpen;
        exDrawer.style.display = exOpen ? "flex" : "none";
        if (exArrow) exArrow.textContent = exOpen ? "收合 ▴" : "展開 ▾";
      });
    }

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

  let cache10y = null;

  function buildDualBlockHtml(d50, labelPrefix, stressTags) {
    const fmtHkd = (v) => `HK$${Math.round(Number(v) || 0).toLocaleString("en-US")}`;
    const fmtPct = (v) => `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(1)}%`;

    const pts = d50.curve; // [date, dual, v4, i6, voo]
    const W = 640, H = 225, padL = 56, padR = 16, padT = 16, padB = 28;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    let minV = Infinity, maxV = -Infinity;
    for (const r of pts) {
      for (let k = 1; k <= 4; k++) {
        if (r[k] < minV) minV = r[k];
        if (r[k] > maxV) maxV = r[k];
      }
    }
    minV = Math.floor((minV * 0.96) / 100000) * 100000;
    maxV = Math.ceil((maxV * 1.04) / 100000) * 100000;
    if (maxV <= minV) maxV = minV + 500000;

    const xOf = (idx) => padL + (idx / Math.max(1, pts.length - 1)) * plotW;
    const yOf = (val) => padT + (1 - (val - minV) / (maxV - minV)) * plotH;
    const pathOf = (col) =>
      pts.map((r, i) => `${i === 0 ? "M" : "L"}${xOf(i).toFixed(1)},${yOf(r[col]).toFixed(1)}`).join(" ");

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + t * (maxV - minV));
    const xTicks = [0, Math.floor(pts.length * 0.33), Math.floor(pts.length * 0.66), pts.length - 1];

    const svgChart = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="${esc(labelPrefix)} 走勢對比圖">
        ${yTicks
          .map((yv) => {
            const yy = yOf(yv).toFixed(1);
            return `
              <line x1="${padL}" y1="${yy}" x2="${W - padR}" y2="${yy}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
              <text x="${padL - 6}" y="${(Number(yy) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748b" font-family="JetBrains Mono,monospace">${(yv / 1000000).toFixed(1)}M</text>
            `;
          })
          .join("")}
        ${xTicks
          .map((xi) => {
            const xx = xOf(xi).toFixed(1);
            const lbl = String(pts[xi][0] || "").slice(0, 7);
            return `<text x="${xx}" y="${H - 6}" text-anchor="${xi === 0 ? "start" : xi === pts.length - 1 ? "end" : "middle"}" font-size="10.5" fill="#64748b" font-family="JetBrains Mono,monospace">${esc(lbl)}</text>`;
          })
          .join("")}
        <path d="${pathOf(4)}" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-dasharray="4,3" />
        <path d="${pathOf(3)}" fill="none" stroke="#d97706" stroke-width="1.8" opacity="0.88" />
        <path d="${pathOf(2)}" fill="none" stroke="#059669" stroke-width="1.9" opacity="0.85" />
        <path d="${pathOf(1)}" fill="none" stroke="#0284c7" stroke-width="2.8" />
      </svg>
    `;

    const cards = [
      { key: "dual5050", title: "🏆 50% V4 + 50% I6", sub: "雙引擎（每年再平衡）", accent: "#0284c7", main: true },
      { key: "v4", title: "100% V4 個股", sub: "原混合動能模型", accent: "#059669", main: false },
      { key: "i6", title: "100% I6 雙指數", sub: "VOO+QQQ 週五200MA", accent: "#d97706", main: false },
      { key: "voo", title: "100% VOO 基準", sub: "SPY 含息死揸", accent: "#64748b", main: false },
    ];
    const years = Object.keys(d50.dual5050.byYear || {}).sort();

    return `
      <div class="d50-kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
        ${cards
          .map((c) => {
            const s = d50[c.key];
            return `
            <div class="d50-kpi ${c.main ? "d50-kpi-main" : ""}">
              <div style="font-size:11.5px;font-weight:700;color:${c.accent}">${c.title}</div>
              <div style="font-size:10.5px;color:#64748b">${c.sub}</div>
              <div class="d50-mono" style="font-weight:700;font-size:16px;color:#0f172a;margin-top:6px">${fmtHkd(s.finalHkd)}</div>
              <div class="d50-mono" style="font-size:12px;font-weight:700;color:${s.totRet >= 0 ? "#047857" : "#dc2626"}">
                ${fmtPct(s.totRet)} <span style="font-weight:500;color:#64748b">(年化 ${fmtPct(s.cagr)})</span>
              </div>
              <div class="d50-mono" style="font-size:11px;color:#475569;margin-top:5px;padding-top:5px;border-top:1px solid #e2e8f0">
                MaxDD <b style="color:#dc2626">${s.maxDD.toFixed(1)}%</b>｜Sharpe <b>${s.sharpe.toFixed(2)}</b>
              </div>
            </div>
          `;
          })
          .join("")}
      </div>

      <div style="margin-top:14px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#fafcff">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:11.5px">
          <span style="font-weight:700;color:#0f172a">${esc(labelPrefix)}（HK$）</span>
          <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:#475569">
            <span><b style="color:#0284c7">━</b> 50/50 雙引擎</span>
            <span><b style="color:#059669">━</b> 100% V4</span>
            <span><b style="color:#d97706">━</b> 100% I6</span>
            <span><b style="color:#94a3b8">╌</b> 100% VOO</span>
          </div>
        </div>
        ${svgChart}
      </div>

      <div style="margin-top:12px;overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr style="border-bottom:1px solid #e2e8f0;color:#64748b;text-align:right">
              <th style="text-align:left;padding:6px 4px;font-weight:600">年份</th>
              <th style="padding:6px 4px;font-weight:700;color:#0284c7">50%V4+50%I6</th>
              <th style="padding:6px 4px;font-weight:600;color:#059669">100% V4</th>
              <th style="padding:6px 4px;font-weight:600;color:#d97706">100% I6</th>
              <th style="padding:6px 4px;font-weight:600">100% VOO</th>
            </tr>
          </thead>
          <tbody class="d50-mono">
            ${years
              .map((y) => {
                const tag = stressTags && stressTags[y] ? ` <span style="font-size:10px;padding:1px 5px;border-radius:4px;background:#fef2f2;color:#b91c1c;font-family:inherit;font-weight:600">${stressTags[y]}</span>` : "";
                const cell = (obj, bold) => {
                  const r = obj && obj[y];
                  if (!r) return `<td style="padding:6px 4px;text-align:right;color:#94a3b8">--</td>`;
                  const col = r.ret >= 0 ? "#047857" : "#dc2626";
                  return `<td style="padding:6px 4px;text-align:right;${bold ? "font-weight:700;background:#f0f9ff;" : ""}"><span style="color:${col}">${fmtPct(r.ret)}</span> <span style="font-size:10px;color:#94a3b8">(${r.maxDD.toFixed(1)}%)</span></td>`;
                };
                return `
                  <tr style="border-bottom:1px solid #f1f5f9">
                    <td style="padding:6px 4px;font-weight:700;color:#0f172a;white-space:nowrap">${esc(y)}${tag}</td>
                    ${cell(d50.dual5050.byYear, true)}
                    ${cell(d50.v4.byYear, false)}
                    ${cell(d50.i6.byYear, false)}
                    ${cell(d50.voo.byYear, false)}
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderBacktestCard(mount, data) {
    ensureStyles();
    const d50 = data && data.backtest && data.backtest.dual5050;
    if (!d50 || !d50.dual5050 || !Array.isArray(d50.curve) || d50.curve.length < 2) {
      mount.innerHTML = "";
      return;
    }

    mount.innerHTML = `
      <section aria-label="50/50 雙引擎歷史回測對照" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              50% V4 + 50% I6 · 雙引擎回測對照（2022–2026）
              <span class="d50-chip d50-chip-sky">每日自動更新</span>
            </h2>
            <p class="d50-sub">
              主畫面同步區間 <b class="d50-mono" style="color:#0f172a">${esc(d50.startDate)} → ${esc(d50.endDate)}</b>｜起始模擬 <b class="d50-mono">HK$1,000,000</b>（I6 含真實美債短息 ^IRX 與 5 bps 成本；V4 已修跳空止蝕）
            </p>
          </div>
        </div>

        ${buildDualBlockHtml(d50, "近 4 年資產淨值曲線對比", null)}

        <p style="font-size:11px;color:#64748b;margin:10px 0 0;line-height:1.5">
          註：括號內為當年最大回撤。V4 端尚未計入閒置現金息率且含現有龍頭池回溯偏差，下方保留完整 V4 逐筆歷史明細。本頁為量化研究模型模擬，非投資建議。
        </p>

        <!-- Collapsible 10-Year Full Stress Test Drawer (Hidden by default until user taps) -->
        <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1">
          <button type="button" id="dual5050-toggle-10y" class="d50-btn" style="width:100%;justify-content:space-between;padding:9px 14px;background:#f8fafc;border-color:#cbd5e1;color:#0f172a">
            <span>📊 查看全部年份：10 年跨熊市壓力回測（2016–2026 · 含 2018 / 2020 股災 / 2022 熊市）</span>
            <span id="dual5050-toggle-10y-arrow" class="d50-mono" style="color:#0284c7">展開 ▾</span>
          </button>
          <div id="dual5050-10y-drawer" style="display:none;margin-top:12px"></div>
        </div>
      </section>
    `;

    const toggleBtn = mount.querySelector("#dual5050-toggle-10y");
    const arrow = mount.querySelector("#dual5050-toggle-10y-arrow");
    const drawer = mount.querySelector("#dual5050-10y-drawer");
    if (toggleBtn && drawer) {
      let open = false;
      toggleBtn.addEventListener("click", async () => {
        open = !open;
        if (!open) {
          drawer.style.display = "none";
          arrow.textContent = "展開 ▾";
          return;
        }
        drawer.style.display = "block";
        arrow.textContent = "收合 ▴";
        if (drawer.dataset.loaded === "1") return;
        drawer.innerHTML = `<div style="padding:14px;text-align:center;font-size:12px;color:#64748b">載入 10 年全周期回測數據中…</div>`;
        try {
          if (!cache10y) {
            const res = await fetch("./data/backtest_10y_dual5050.json", { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            cache10y = await res.json();
          }
          const stressTags = { "2018": "跌市", "2020": "疫情股災", "2022": "加息熊市" };
          drawer.innerHTML = `
            <div style="padding:12px;border-radius:12px;border:1px solid #bae6fd;background:#f8fbff">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px">
                <span style="font-size:13.5px;font-weight:700;color:#0f172a">10 年全周期跨熊市壓力回測（${esc(cache10y.startDate)} → ${esc(cache10y.endDate)}）</span>
                <span class="d50-chip d50-chip-green">Calmar ${cache10y.dual5050.calmar.toFixed(2)}｜Sharpe ${cache10y.dual5050.sharpe.toFixed(2)}</span>
              </div>
              ${buildDualBlockHtml(cache10y, "10 年全周期資產淨值曲線對比", stressTags)}
              <p style="font-size:11px;color:#64748b;margin:10px 0 0;line-height:1.5">
                10 年壓力口徑：起始 HK$1,000,000，全部計入真實每日 ^IRX 美債短息、單邊 5 bps 成本、開市前鎖定 Top 2 與跳空止蝕 min(open, sl)。⚠️ 註：10 年 V4 個股端使用現今龍頭股池回溯（含倖存者偏差，但同時未計入個股股息），I6 雙指數端則為完全零選股偏差。
              </p>
            </div>
          `;
          drawer.dataset.loaded = "1";
        } catch (err) {
          drawer.innerHTML = `<div style="padding:12px;font-size:12px;color:#b91c1c">載入失敗：${esc(err && err.message ? err.message : err)}</div>`;
        }
      });
    }
  }

  async function hydrateMounts() {
    const homeMount = document.getElementById("dual5050-home-mount");
    const holdMount = document.getElementById("dual5050-holdings-mount");
    const btMount = document.getElementById("dual5050-backtest-mount");
    if (!homeMount && !holdMount && !btMount) return;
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
      if (btMount && !btMount.dataset.hydrated) {
        btMount.dataset.hydrated = "1";
        renderBacktestCard(btMount, data);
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
