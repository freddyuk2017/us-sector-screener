/**
 * dual_engine_5050.js — US Sector Radar v9.3 (主力：V4 輪動 ＋ A1 最多 6 隻大龍頭儲貨 · Cap 50% · 簡潔行動優先版)
 * - 首頁：主力 V4 + XLK 快線 + A1 急插儲貨今日一覽、A1 大龍頭急插雷達（等待 Spring / L5 ChoCH）
 *   （原 VOO / QQQ 200 日線 MPF 轉換提醒已獨立至第二頁 voo.html，首頁底部保留狀態摘要與一鍵直達）
 * - 持倉頁：100% 主力資金池計算機（V4 10份制優先 + A1 借用閒錢 Cap 50% + SGOV 剩餘短債池，只存本機）
 * - 回測頁：9 年全周期 V4 + A1 (Cap 50%) vs 100% V4 vs 100% A1 vs SPY 對照（保留舊版 50/50 I6 折疊抽屜）
 * 嚴守合規原則：全篇使用個人研究、追蹤計算機及模型參考字眼，絕不含投資建議。
 */
(function () {
  const LS_KEY = "us_radar_v4a1_cfg_v1";
  const LEGACY_LS_KEY = "us_radar_5050_cfg_v1";
  const FX_HKD_PER_USD = 7.78;
  const DEFAULT_TOTAL_USD = 100000;

  let cacheData = null;
  let loadingPromise = null;
  let cache10yI6 = null;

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
      .d50-chip-violet{background:#f5f3ff;color:#6d28d9;border-color:#ddd6fe}
      .d50-btn{display:inline-flex;align-items:center;justify-content:center;padding:6px 12px;border-radius:9px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid #cbd5e1;background:#fff;color:#0369a1;transition:background .15s;text-decoration:none}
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
      .d50-t-violet{background:#f5f3ff;border-color:#ddd6fe;color:#4c1d95}
      .d50-t-slate{background:#f8fafc;border-color:#e2e8f0;color:#334155}
      .d50-badge{padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:700;color:#fff;white-space:nowrap;flex-shrink:0;margin-top:2px}
      .d50-b-red{background:#dc2626}.d50-b-green{background:#059669}.d50-b-amber{background:#d97706}.d50-b-blue{background:#0284c7}.d50-b-violet{background:#7c3aed}.d50-b-slate{background:#475569}
      .d50-sec-wrap{margin-top:14px;padding-top:12px;border-top:1px solid #f1f5f9}
      .d50-grid-2{display:grid;grid-template-columns:1fr;gap:10px;margin-top:8px}
      @media(min-width:640px){.d50-grid-2{grid-template-columns:1fr 1fr}}
      .d50-tile{border-radius:12px;border:1px solid #e2e8f0;padding:11px 12px;background:#f8fafc}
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
      .d50-grp{padding:2px 6px;border-radius:5px;font-size:10px;font-weight:700;white-space:nowrap}
      .d50-grp-a1{background:#ede9fe;color:#5b21b6}
      .d50-grp-a1ho{background:#e0f2fe;color:#075985}
      .d50-grp-v4{background:#d1fae5;color:#065f46}
      .d50-grp-sgov{background:#f1f5f9;color:#334155}
      .d50-grp-ex{background:#f1f5f9;color:#475569}
      .d50-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9}
      .d50-voo-bar{margin-top:14px;padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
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
      // Graceful one-time migration from legacy 50/50 key (excluding VOO/QQQ which moved to voo.html)
      const legacyRaw = localStorage.getItem(LEGACY_LS_KEY);
      if (legacyRaw) {
        const lp = JSON.parse(legacyRaw);
        if (lp && typeof lp === "object") {
          const migrated = {};
          for (const [k, v] of Object.entries(lp.actuals || {})) {
            const uk = String(k).toUpperCase();
            if (uk !== "VOO" && uk !== "QQQ" && Number(v) > 0) migrated[uk] = Math.round(Number(v));
          }
          return {
            currency: lp.currency === "HKD" ? "HKD" : "USD",
            totalUsd: Number(lp.totalUsd) > 0 ? Number(lp.totalUsd) : DEFAULT_TOTAL_USD,
            actuals: migrated,
          };
        }
      }
    } catch (_) {}

    const seededActuals = { SGOV: 0 };
    if (holdingsJson && Array.isArray(holdingsJson.positions)) {
      for (const p of holdingsJson.positions) {
        const tk = String(p.ticker || "").toUpperCase();
        if (!tk) continue;
        const st = p.state || {};
        if (st.status === "EXITED" && st.exitDate && st.exitDate < "2026-12-01") continue;
        if (Number(p.position_usd) > 0) seededActuals[tk] = Math.round(Number(p.position_usd));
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
      const [board, model, holdings, backtest, plungeA1, btA1] = await Promise.all([
        getJson("./data/board_us.json"),
        getJson("./data/model_portfolio.json"),
        getJson("./data/my_holdings.json"),
        getJson("./data/backtest_summary.json").catch(() => null),
        getJson("./data/plunge_a1.json").catch(() => null),
        getJson("./data/backtest_a1_combined.json").catch(() => null),
      ]);
      cacheData = { board, model, holdings, backtest, plungeA1, btA1 };
      return cacheData;
    })();
    return loadingPromise;
  }

  function computeMainPlan(data, cfg) {
    const { board, model, holdings, plungeA1 } = data;
    const totalUsd = cfg.totalUsd;
    const v4Slot = totalUsd * 0.10; // 10 equal slots (10% each) of 100% main portfolio!
    const v4Add = v4Slot * 0.50;    // fast-horse +5%
    const a1CapUsd = totalUsd * 0.50;

    const mpPositions = model && Array.isArray(model.positions) ? model.positions : [];
    const activeV4 = [];
    const pendingV4 = [];
    const exitedRecent = [];
    const v4Tickers = new Set();

    for (const p of mpPositions) {
      const tk = String(p.ticker || "").toUpperCase();
      if (!tk) continue;
      if (p.status === "ACTIVE") {
        v4Tickers.add(tk);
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
        v4Tickers.add(tk);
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
          source: "V4",
          ticker: tk,
          name: p.name || tk,
          sector: p.sector || "",
          status: p.status,
          exitDate: p.exitDate || "",
          exitPrice: p.exitPrice,
          retPct: p.retPct,
          eventToday: p.eventToday || null,
        });
      }
    }

    const hPositions = holdings && Array.isArray(holdings.positions) ? holdings.positions : [];
    const seenExit = new Set(exitedRecent.map((x) => x.ticker));
    for (const hp of hPositions) {
      const tk = String(hp.ticker || "").toUpperCase();
      if (!tk || v4Tickers.has(tk) || seenExit.has(tk)) continue;
      const st = hp.state || {};
      if (st.status === "EXITED" && st.exitDate && st.exitDate >= "2026-12-01") {
        exitedRecent.push({
          source: "V4",
          ticker: tk,
          name: hp.name || tk,
          sector: hp.sectorKey || hp.sector || "",
          status: "EXITED",
          exitDate: st.exitDate,
          exitPrice: st.exitPrice,
          retPct: null,
          eventToday: st.exitDate === board.latestMarketDate ? "EXITED" : null,
        });
        seenExit.add(tk);
      }
    }

    const xlk = board.xlkFast || null;
    const xlkPicks = xlk && xlk.triggered && Array.isArray(xlk.picks) ? xlk.picks : [];
    for (const xp of xlkPicks) {
      const tk = String(xp.ticker || "").toUpperCase();
      if (!tk || v4Tickers.has(tk)) continue;
      v4Tickers.add(tk);
      pendingV4.push({
        ticker: tk,
        name: tk,
        sector: "XLK快線",
        status: "XLK_FAST",
        triggerDate: board.latestMarketDate || "",
        ret20: xp.ret20,
        targetUsd: v4Slot,
      });
    }

    const v4UsedUsd =
      activeV4.reduce((a, b) => a + b.targetUsd, 0) + pendingV4.reduce((a, b) => a + b.targetUsd, 0);

    // Ex-ante hard-capped sizing (Max 6 A1 stocks × 8.33% = 50% hard ceiling, 2.75%/2.75%/2.83% per tier, Decay 1.38%).
    // Zero retrospective scaling: every tranche's dollar size is fixed BEFORE the future happens!
    const a1MaxStocks = (plungeA1 && plungeA1.summary && Number(plungeA1.summary.maxStocks)) || 6;
    const a1SlotPct = 50.0 / a1MaxStocks;
    const a1TierPct = a1SlotPct * 0.33;
    const a1DecayTierPct = a1TierPct * 0.5;
    const a1SlotUsd = totalUsd * (a1SlotPct / 100.0);
    const a1TierUsd = totalUsd * (a1TierPct / 100.0);
    const a1DecayTierUsd = totalUsd * (a1DecayTierPct / 100.0);

    // A1 Plunge Accumulation positions (exclude any stock already held by V4 to avoid double-counting)
    const a1ActiveRaw = (plungeA1 && Array.isArray(plungeA1.active) ? plungeA1.active : []).filter(
      (p) => !v4Tickers.has(String(p.ticker || "").toUpperCase())
    );
    const a1PendingRaw = (plungeA1 && Array.isArray(plungeA1.pending) ? plungeA1.pending : []).filter(
      (p) => !v4Tickers.has(String(p.ticker || "").toUpperCase())
    );
    const a1Watchlist = (plungeA1 && Array.isArray(plungeA1.watchlist) ? plungeA1.watchlist : []).filter(
      (w) => !w.inPosition && !v4Tickers.has(String(w.ticker || "").toUpperCase())
    );

    const activeA1 = a1ActiveRaw.map((p) => ({
      ...p,
      ticker: String(p.ticker || "").toUpperCase(),
      targetUsd: (Number(p.slotPct || 0) / 100.0) * totalUsd,
    }));
    const pendingA1 = a1PendingRaw.map((p) => ({
      ...p,
      ticker: String(p.ticker || "").toUpperCase(),
      targetUsd: (Number(p.slotPct || 0) / 100.0) * totalUsd,
    }));
    const a1SlotsRemaining = Math.max(0, a1MaxStocks - activeA1.length);

    const a1Tickers = new Set([...activeA1.map((x) => x.ticker), ...pendingA1.map((x) => x.ticker)]);
    for (const ex of (plungeA1 && Array.isArray(plungeA1.exitedRecent) ? plungeA1.exitedRecent : [])) {
      const tk = String(ex.ticker || "").toUpperCase();
      if (!tk || v4Tickers.has(tk) || a1Tickers.has(tk) || seenExit.has(tk)) continue;
      exitedRecent.push({
        source: "A1",
        ticker: tk,
        name: ex.name || tk,
        sector: ex.sector || "",
        status: ex.status || "EXITED",
        exitDate: ex.exitDate || "",
        exitPrice: ex.exitPrice,
        retPct: ex.retPct,
        eventToday: ex.eventToday || null,
      });
      seenExit.add(tk);
    }

    const a1UsedUsd =
      activeA1.reduce((a, b) => a + b.targetUsd, 0) + pendingA1.reduce((a, b) => a + b.targetUsd, 0);
    const sgovTarget = Math.max(0, totalUsd - v4UsedUsd - a1UsedUsd);
    const cashShortfallUsd = Math.max(0, v4UsedUsd + a1UsedUsd - totalUsd);

    return {
      totalUsd,
      v4Slot,
      v4Add,
      a1CapUsd,
      a1MaxStocks,
      a1SlotPct,
      a1TierPct,
      a1DecayTierPct,
      a1SlotUsd,
      a1TierUsd,
      a1DecayTierUsd,
      a1SlotsRemaining,
      v4UsedUsd,
      a1UsedUsd,
      a1UsedPct: totalUsd > 0 ? (a1UsedUsd / totalUsd) * 100.0 : 0,
      v4UsedPct: totalUsd > 0 ? (v4UsedUsd / totalUsd) * 100.0 : 0,
      sgovTarget,
      sgovPct: totalUsd > 0 ? (sgovTarget / totalUsd) * 100.0 : 0,
      cashShortfallUsd,
      activeV4,
      pendingV4,
      activeA1,
      pendingA1,
      a1Watchlist,
      exitedRecent,
      xlk,
      i6: board.i6Status || null,
      lmd: board.latestMarketDate || (model && model.latestMarketDate) || "",
    };
  }

  function renderHomeCard(mount, data) {
    ensureStyles();
    const cfg = loadLocalCfg(data.holdings);
    const plan = computeMainPlan(data, cfg);
    const cur = cfg.currency;

    // Only REAL trading actions go into Action Zone (keep it razor-sharp, never flooded by book-keeping notes)
    const actions = [];

    for (const ex of plan.exitedRecent) {
      const userAmt = Number(cfg.actuals[ex.ticker] || 0);
      if (userAmt > 0) {
        const pxTxt = ex.exitPrice ? `$${Number(ex.exitPrice).toFixed(2)}` : "";
        actions.push({
          tone: "red",
          badge: `賣出核對`,
          text: `<b>${esc(ex.ticker)}</b>（${ex.source}）已於 ${esc(ex.exitDate)} 觸線 ${esc(pxTxt)}，本機尚餘 <b class="d50-mono">${fmtMoney(userAmt, cur)}</b> → 請核對清倉`,
        });
      }
    }

    for (const pa of plan.pendingA1) {
      actions.push({
        tone: "violet",
        badge: pa.isAdd ? "A1 明日加注" : "A1 明日買入",
        text: `<b>${esc(pa.ticker)}</b>（${esc(pa.tag)}）→ <b class="d50-mono">${fmtMoney(pa.targetUsd, cur)}</b>（${pa.slotPct}%${pa.isDecay ? " · 半倉" : ""}）｜收 $${pa.lastClose.toFixed(2)}`,
      });
    }

    for (const p of plan.activeA1) {
      if (p.eventToday === "HANDOFF_SMA50") {
        actions.push({
          tone: "blue",
          badge: "A1 今日交棒",
          text: `<b>${esc(p.ticker)}</b> 企上 SMA50（$${p.sma50}），停加注並改跟 V4 止蝕 <b class="d50-mono">$${p.sl ? p.sl.toFixed(2) : "--"}</b>`,
        });
      }
    }

    for (const pd of plan.pendingV4) {
      const isFast = pd.status === "XLK_FAST";
      actions.push({
        tone: "green",
        badge: isFast ? "XLK 買入" : "V4 買入",
        text: `<b>${esc(pd.ticker)}</b>（${esc(pd.sector)}）→ <b class="d50-mono">${fmtMoney(pd.targetUsd, cur)}</b>（10%｜高開 ≤+2.5%｜SL ${isFast ? "-8%" : "-10%"}）`,
      });
    }

    if (plan.xlk && !plan.xlk.triggered && plan.xlk.belowSma50 && Number(plan.xlk.consec) === 1) {
      actions.push({
        tone: "amber",
        badge: "XLK 預備 1/2",
        text: `<b>XLK</b> 企穩 EMA20（$${plan.xlk.e20}）第 1 日，明日續守即觸發`,
      });
    }

    const hasAction = actions.length > 0;

    // Consolidated 1-line book-keeping reminder (only if user hasn't synced active holdings yet)
    const unsyncedV4 = plan.activeV4.filter((p) => Number(cfg.actuals[p.ticker] || 0) <= 0);
    const unsyncedA1 = plan.activeA1.filter((p) => Number(cfg.actuals[p.ticker] || 0) <= 0);
    const unsyncedAll = [...unsyncedV4, ...unsyncedA1];

    const renderV4Tile = (p) => {
      const isFast = String(p.tag || "").includes("快線");
      const retPos = (p.retPct ?? 0) >= 0;
      const px = p.lastClose || p.entryPrice;
      return `
        <div class="d50-tile" style="background:#ffffff;border-color:#d1fae5;padding:9px 11px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:5px">
              <span class="d50-mono" style="font-weight:700;font-size:14.5px;color:#0f172a">${esc(p.ticker)}</span>
              <span class="d50-grp ${isFast ? "d50-grp-a1ho" : "d50-grp-v4"}">${isFast ? "XLK" : esc(p.sector)}</span>
            </div>
            <span class="d50-mono" style="font-weight:700;font-size:12.5px;color:${retPos ? "#047857" : "#dc2626"}">${p.retPct != null ? (p.retPct >= 0 ? "+" : "") + p.retPct.toFixed(1) + "%" : "--"}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#475569;gap:6px;flex-wrap:wrap">
            <span><b class="d50-mono" style="color:#0f172a">${fmtMoney(p.targetUsd, cur)}</b> <span style="color:#94a3b8">(${p.fastHit ? "15%" : "10%"})</span></span>
            <span class="d50-mono">現 $${px ? px.toFixed(1) : "--"} · <b style="color:#dc2626">SL $${p.sl ? p.sl.toFixed(1) : "--"}</b></span>
          </div>
        </div>
      `;
    };

    const renderA1Tile = (p) => {
      const isHO = p.status === "HANDED_OFF";
      const retPos = (p.retPct ?? 0) >= 0;
      return `
        <div class="d50-tile" style="background:#ffffff;border-color:${isHO ? "#bae6fd" : "#ddd6fe"};padding:9px 11px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
              <span class="d50-mono" style="font-weight:700;font-size:14.5px;color:#0f172a">${esc(p.ticker)}</span>
              <span class="d50-grp ${isHO ? "d50-grp-a1ho" : "d50-grp-a1"}">${isHO ? "交棒V4" : `儲${p.tiersFilled}/3層`}</span>
              ${p.isDecay ? `<span class="d50-chip d50-chip-amber" style="padding:1px 5px;font-size:10px">半倉</span>` : ""}
              ${p.beActivated ? `<span style="font-size:11px" title="+10%保本">🛡️</span>` : ""}
            </div>
            <span class="d50-mono" style="font-weight:700;font-size:12.5px;color:${retPos ? "#047857" : "#dc2626"}">${p.retPct >= 0 ? "+" : ""}${p.retPct.toFixed(1)}%</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#475569;gap:6px;flex-wrap:wrap">
            <span><b class="d50-mono" style="color:#0f172a">${fmtMoney(p.targetUsd, cur)}</b> <span style="color:#94a3b8">(${p.slotPct}%/${p.maxSlotPct}%)</span></span>
            <span class="d50-mono">現 $${p.lastClose.toFixed(1)} · ${isHO ? `<b style="color:#dc2626">SL $${p.sl ? p.sl.toFixed(1) : "--"}</b>` : `<b style="color:#0369a1">SMA50 $${p.sma50 || "--"}</b>`}</span>
          </div>
        </div>
      `;
    };

    const renderRadarTile = (w) => `
      <div class="d50-tile" style="background:#faf5ff;border-color:#e9d5ff;padding:8px 10px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
          <div style="display:flex;align-items:center;gap:5px">
            <span class="d50-mono" style="font-weight:700;font-size:13.5px;color:#0f172a">${esc(w.ticker)}</span>
            <span style="font-size:10.5px;color:#64748b">$${w.marketCapB >= 1000 ? (w.marketCapB / 1000).toFixed(1) + "T" : Math.round(w.marketCapB) + "B"}</span>
            ${w.isDecay ? `<span class="d50-chip d50-chip-amber" style="padding:0 5px;font-size:9.5px">半倉</span>` : ""}
          </div>
          <span class="d50-mono" style="font-weight:700;font-size:11.5px;color:#b91c1c">${w.dd252Pct.toFixed(0)}%</span>
        </div>
        <div style="font-size:11px;color:#475569;margin-top:4px;line-height:1.4">${esc(w.statusText)}</div>
      </div>
    `;

    const spyOn = plan.i6 && plan.i6.spy && plan.i6.spy.wkAbove200;
    const qqqOn = plan.i6 && plan.i6.qqq && plan.i6.qqq.wkAbove200;
    const vooLightTxt = plan.i6 && plan.i6.spy
      ? `SPY ${spyOn ? "🟢" : "🔴"} · QQQ ${qqqOn ? "🟢" : "🔴"}`
      : "查看 200MA";

    const watchPreview = plan.a1Watchlist.slice(0, 4).map((w) => w.ticker).join(" · ");

    mount.innerHTML = `
      <section aria-label="今日行動與持倉" class="d50-card" style="border-color:${hasAction ? "#7dd3fc" : "#a7f3d0"};border-width:1.5px">
        <!-- Header: Title + 1-line Allocation Bar -->
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              🎯 今日行動與持倉
              <span class="d50-chip ${hasAction ? "d50-chip-sky" : "d50-chip-green"}">${hasAction ? `⚡ ${actions.length} 項行動` : "✅ 今日無買賣"}</span>
            </h2>
            <p class="d50-sub d50-mono" style="margin-top:5px">
              ${esc(plan.lmd)} ｜ <b style="color:#047857">V4 ${plan.v4UsedPct.toFixed(0)}%</b> · <b style="color:#6d28d9">A1 ${plan.a1UsedPct.toFixed(1)}% (${plan.activeA1.length}/${plan.a1MaxStocks})</b> · <b style="color:#334155">SGOV ${plan.sgovPct.toFixed(0)}%</b>
            </p>
          </div>
          <div style="display:flex;gap:6px">
            <a href="./voo.html" class="d50-btn d50-btn-dark" style="padding:5px 10px">🧭 VOO</a>
            <button type="button" id="dual5050-goto-holdings" class="d50-btn" style="padding:5px 10px">計算機 →</button>
          </div>
        </div>

        <!-- Block 1: TODAY'S ACTION -->
        <div class="d50-tasks">
          ${
            hasAction
              ? actions.map((t) => `<div class="d50-task d50-t-${t.tone}" style="padding:8px 11px"><span class="d50-badge d50-b-${t.tone}">${esc(t.badge)}</span><div>${t.text}</div></div>`).join("")
              : `<div class="d50-task d50-t-green" style="padding:8px 11px"><span class="d50-badge d50-b-green">無新訊號</span><div>今日無需買賣，續持以下倉位並跟止蝕線即可。</div></div>`
          }
          ${
            unsyncedAll.length > 0
              ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:9px;background:#f8fafc;border:1px solid #e2e8f0;font-size:11.5px;color:#475569">
                  <span>📝 本機核對表未入數：<b class="d50-mono" style="color:#0f172a">${esc(unsyncedAll.map((x) => x.ticker).join("、"))}</b></span>
                  <button type="button" id="dual5050-goto-holdings-2" style="border:0;background:transparent;color:#0284c7;font-weight:700;cursor:pointer;font-size:11.5px;white-space:nowrap">去對數 →</button>
                </div>`
              : ""
          }
        </div>

        <!-- Block 2: CURRENT HOLDINGS (V4 + A1 + SGOV) -->
        <div class="d50-sec-wrap">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px">
            <span style="font-weight:700;color:#0f172a">🚀 V4 趨勢倉（${plan.activeV4.length} 隻 · ${plan.v4UsedPct.toFixed(0)}%）</span>
            <span class="d50-mono" style="font-size:11px;color:#64748b">每份 10% = ${fmtMoney(plan.v4Slot, cur)}</span>
          </div>
          ${
            plan.activeV4.length > 0
              ? `<div class="d50-grid-2">${plan.activeV4.map(renderV4Tile).join("")}</div>`
              : `<div style="margin-top:6px;padding:8px;border-radius:9px;background:#f8fafc;font-size:11.5px;color:#64748b;text-align:center">目前空倉（資金轉入 A1 / SGOV）</div>`
          }
        </div>

        <div class="d50-sec-wrap" style="margin-top:11px;padding-top:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;flex-wrap:wrap">
            <span style="font-weight:700;color:#0f172a">🧲 A1 儲貨倉（${plan.activeA1.length}/${plan.a1MaxStocks} 隻 · ${plan.a1UsedPct.toFixed(1)}%）</span>
            <span class="d50-mono" style="font-size:11px;color:#64748b">每槍 ${plan.a1TierPct.toFixed(2)}% = ${fmtMoney(plan.a1TierUsd, cur)}（半倉 ${plan.a1DecayTierPct.toFixed(2)}%）</span>
          </div>
          ${
            plan.activeA1.length > 0
              ? `<div class="d50-grid-2">${plan.activeA1.map(renderA1Tile).join("")}</div>`
              : `<div style="margin-top:6px;padding:8px;border-radius:9px;background:#f8fafc;font-size:11.5px;color:#64748b;text-align:center">目前未有 A1 持倉</div>`
          }
        </div>

        <!-- SGOV Cash Pill -->
        <div style="margin-top:10px;padding:8px 11px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;font-size:12px">
          <span style="font-weight:700;color:#334155">💵 SGOV 短期美債（閒置現金）</span>
          <span class="d50-mono" style="font-weight:700;color:#0f172a">${fmtMoney(plan.sgovTarget, cur)} <span style="font-weight:500;color:#64748b">(${plan.sgovPct.toFixed(1)}%)</span></span>
        </div>

        <!-- Block 3: Collapsible Radar & Compact VOO Link -->
        ${
          plan.a1Watchlist.length > 0
            ? `
            <div style="margin-top:10px">
              <button type="button" id="a1-toggle-radar" class="d50-btn d50-btn-muted" style="width:100%;justify-content:space-between;padding:7px 11px;background:#faf5ff;border-color:#e9d5ff;color:#5b21b6;font-size:11.5px">
                <span>🔭 A1 觀察雷達（${plan.a1Watchlist.length} 隻：${esc(watchPreview)}${plan.a1Watchlist.length > 4 ? "…" : ""}）</span>
                <span id="a1-radar-arrow" class="d50-mono">${plan.a1SlotsRemaining === 0 ? "名額已滿" : `餘${plan.a1SlotsRemaining}位`} · 展開 ▾</span>
              </button>
              <div id="a1-radar-drawer" style="display:none;margin-top:8px" class="d50-grid-2">${plan.a1Watchlist.map(renderRadarTile).join("")}</div>
            </div>
          `
            : ""
        }

        <div class="d50-voo-bar" style="margin-top:10px;padding:8px 11px">
          <span><b>🧭 VOO / MPF：</b><span style="color:#475569">${esc(vooLightTxt)}</span></span>
          <a href="./voo.html" class="d50-btn" style="padding:3px 9px;font-size:11px">前往 VOO 頁 →</a>
        </div>
      </section>
    `;

    const goHoldings = () => {
      const allBtns = Array.from(document.querySelectorAll("button"));
      const target = allBtns.find((b) => b.textContent && b.textContent.includes("持倉追蹤"));
      if (target) target.click();
    };
    const btn = mount.querySelector("#dual5050-goto-holdings");
    if (btn) btn.addEventListener("click", goHoldings);
    const btn2 = mount.querySelector("#dual5050-goto-holdings-2");
    if (btn2) btn2.addEventListener("click", goHoldings);

    const rBtn = mount.querySelector("#a1-toggle-radar");
    const rBox = mount.querySelector("#a1-radar-drawer");
    const rArrow = mount.querySelector("#a1-radar-arrow");
    if (rBtn && rBox) {
      let open = false;
      const closedLbl = `${plan.a1SlotsRemaining === 0 ? "名額已滿" : `餘${plan.a1SlotsRemaining}位`} · 展開 ▾`;
      rBtn.addEventListener("click", () => {
        open = !open;
        rBox.style.display = open ? "grid" : "none";
        if (rArrow) rArrow.textContent = open ? "收合 ▴" : closedLbl;
      });
    }
  }

  function renderHoldingsReconciler(mount, data) {
    ensureStyles();
    const cfg = loadLocalCfg(data.holdings);
    const plan = computeMainPlan(data, cfg);
    const cur = cfg.currency;

    const rows = [];
    const seen = new Set();

    rows.push({
      group: "SGOV",
      ticker: "SGOV",
      label: "短期美債現金池（V4 ＋ A1 未部署餘額收息）",
      modelStatus: `V4 佔 ${plan.v4UsedPct.toFixed(0)}% ＋ A1 佔 ${plan.a1UsedPct.toFixed(1)}%`,
      targetUsd: plan.sgovTarget,
      isExited: false,
    });
    seen.add("SGOV");

    for (const p of plan.activeV4) {
      rows.push({
        group: "V4",
        ticker: p.ticker,
        label: `${p.sector} · ${p.entryDate ? p.entryDate.slice(5) + "起" : "活躍"}${p.sl ? ` · SL $${Number(p.sl).toFixed(1)}` : ""}`,
        modelStatus: p.fastHit ? "V4 活躍（15%）" : "V4 活躍（10%）",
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
        label: `${p.sector} · 新訊號（高開 ≤2.5%）`,
        modelStatus: p.status === "XLK_FAST" ? "XLK 快線亮燈" : "待開市觀察",
        targetUsd: p.targetUsd,
        isExited: false,
      });
      seen.add(p.ticker);
    }

    for (const p of plan.activeA1) {
      if (seen.has(p.ticker)) continue;
      const isHO = p.status === "HANDED_OFF";
      rows.push({
        group: isHO ? "A1_HO" : "A1",
        ticker: p.ticker,
        label: `${p.sector} · ${p.entryDate.slice(5)}起 · ${isHO ? `已交棒V4 · SL $${p.sl ? p.sl.toFixed(2) : "--"}` : `儲貨 ${p.tiersFilled}/3層 · 等上 SMA50 ($${p.sma50 || "--"})`}${p.isDecay ? " · Decay半倉" : ""}`,
        modelStatus: isHO ? `A1 交棒 (${p.slotPct}%)` : `A1 儲貨 (${p.slotPct}%)`,
        targetUsd: p.targetUsd,
        isExited: false,
      });
      seen.add(p.ticker);
    }

    for (const p of plan.pendingA1) {
      if (seen.has(p.ticker)) continue;
      rows.push({
        group: "A1",
        ticker: p.ticker,
        label: `${p.sector} · ${p.tag} · 明日開市新儲貨`,
        modelStatus: `A1 明日 (${p.slotPct}%)`,
        targetUsd: p.targetUsd,
        isExited: false,
      });
      seen.add(p.ticker);
    }

    const exitedArchive = [];
    for (const ex of plan.exitedRecent) {
      if (seen.has(ex.ticker)) continue;
      const uAmt = Number(cfg.actuals[ex.ticker] || 0);
      const item = {
        group: ex.source === "A1" ? "A1_HO" : "V4",
        ticker: ex.ticker,
        label: `[${ex.source}] ${ex.sector} · ${ex.exitDate} 離場${ex.exitPrice ? ` $${Number(ex.exitPrice).toFixed(2)}` : ""}${ex.retPct != null ? ` (${ex.retPct >= 0 ? "+" : ""}${ex.retPct.toFixed(1)}%)` : ""}`,
        modelStatus: "已觸線離場",
        targetUsd: 0,
        isExited: true,
      };
      if (uAmt > 0) rows.push(item);
      else exitedArchive.push(item);
      seen.add(ex.ticker);
    }

    for (const [tk, val] of Object.entries(cfg.actuals)) {
      const up = tk.toUpperCase();
      if (seen.has(up) || Number(val) <= 0) continue;
      rows.push({
        group: "EXTRA",
        ticker: up,
        label: "個人額外紀錄（非目前 V4 / A1 名單）",
        modelStatus: "自行追蹤",
        targetUsd: 0,
        isExited: false,
        isExtra: true,
      });
      seen.add(up);
    }

    let diffCount = 0;
    let totalActualUsd = 0;
    const evaluated = rows.map((r) => {
      const actualUsd = Math.max(0, Number(cfg.actuals[r.ticker] || 0));
      totalActualUsd += actualUsd;
      const diffUsd = actualUsd - r.targetUsd;
      const tol = Math.max(400, r.targetUsd * 0.15);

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
        advice = "不屬目前名單，按原止蝕追蹤";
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
      <section aria-label="V4+A1 主力總資產計算機" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              主力倉計算機（V4 ＋ A1 最多 ${plan.a1MaxStocks} 隻）
              <span class="d50-chip d50-chip-slate">🔒 只存本機</span>
            </h2>
            <p class="d50-sub d50-mono">V4 每份 10% ｜ A1 每隻 ${plan.a1SlotPct.toFixed(1)}%（每槍 ${plan.a1TierPct.toFixed(2)}% · 半倉 ${plan.a1DecayTierPct.toFixed(2)}%）｜ 餘額 SGOV ｜ <a href="./voo.html" style="color:#0284c7;font-weight:700">VOO/MPF 頁 →</a></p>
          </div>
          <div class="d50-seg">
            <button type="button" data-cur="USD" class="dual-cur-btn ${cur === "USD" ? "active" : ""}">USD 美元</button>
            <button type="button" data-cur="HKD" class="dual-cur-btn ${cur === "HKD" ? "active" : ""}">HKD 港元</button>
          </div>
        </div>

        <div class="d50-kpi-grid">
          <div class="d50-kpi d50-kpi-main">
            <label for="dual-total-input" style="font-size:11px;font-weight:700;color:#075985">美股主力總資產（${cur === "HKD" ? "港元 HK$" : "美元 US$"}）</label>
            <div style="display:flex;align-items:center;gap:6px;margin-top:5px">
              <span class="d50-mono" style="font-weight:700;color:#64748b;font-size:13px">${cur === "HKD" ? "HK$" : "$"}</span>
              <input id="dual-total-input" type="number" step="1000" min="1000" value="${displayTotalInput}" class="d50-input d50-mono" style="font-size:16px" />
            </div>
            <div style="font-size:11px;color:#64748b;margin-top:5px">≈ ${cur === "HKD" ? fmtMoney(plan.totalUsd, "USD") : fmtMoney(plan.totalUsd, "HKD")}（匯率 7.78）</div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">V4 活躍佔比</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#047857;margin-top:3px">${fmtMoney(plan.v4UsedUsd, cur)}</div>
            <div style="font-size:11px;color:#475569;margin-top:5px">每份(10%)：<b class="d50-mono">${fmtMoney(plan.v4Slot, cur)}</b></div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">A1 儲貨（${plan.activeA1.length}/${plan.a1MaxStocks} 隻 · Cap 50%）</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#6d28d9;margin-top:3px">${fmtMoney(plan.a1UsedUsd, cur)}</div>
            <div style="font-size:11px;color:#475569;margin-top:5px">每槍 ${plan.a1TierPct.toFixed(2)}%：<b class="d50-mono">${fmtMoney(plan.a1TierUsd, cur)}</b>｜每隻 <b class="d50-mono">${fmtMoney(plan.a1SlotUsd, cur)}</b></div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">SGOV 現金池</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#0f172a;margin-top:3px">${fmtMoney(plan.sgovTarget, cur)}</div>
            <div style="font-size:11px;color:${plan.cashShortfallUsd > 0 ? "#b45309" : "#64748b"};margin-top:5px">${plan.cashShortfallUsd > 0 ? `現金不足 ${fmtMoney(plan.cashShortfallUsd, cur)}` : `Decay 半槍 ${plan.a1DecayTierPct.toFixed(2)}%：${fmtMoney(plan.a1DecayTierUsd, cur)}`}</div>
          </div>
        </div>

        <div class="d50-banner ${diffCount > 0 ? "d50-t-amber" : "d50-t-green"}">
          <span style="font-weight:700">
            ${diffCount > 0 ? `⚠️ 核對發現 ${diffCount} 項與 V4+A1 模型目標有差異` : "✅ 全部項目與 V4+A1 (Cap 50%) 模型目標吻合！"}
          </span>
          <span class="d50-mono" style="font-size:11.5px">
            已填總計：<b>${fmtMoney(totalActualUsd, cur)}</b>｜未分配差額：<b>${fmtSignedMoney(unallocatedUsd, cur)}</b>
          </span>
        </div>

        <div class="d50-rows">
          ${evaluated
            .map((r) => {
              const displayActual = cur === "HKD" ? Math.round(r.actualUsd * FX_HKD_PER_USD) : Math.round(r.actualUsd);
              const grpCls =
                r.group === "V4" ? "d50-grp-v4" :
                r.group === "A1" ? "d50-grp-a1" :
                r.group === "A1_HO" ? "d50-grp-a1ho" :
                r.group === "SGOV" ? "d50-grp-sgov" : "d50-grp-ex";
              const grpLbl =
                r.group === "V4" ? "V4" :
                r.group === "A1" ? "A1儲貨" :
                r.group === "A1_HO" ? "A1交棒" :
                r.group === "SGOV" ? "現金池" : "其他";
              return `
              <div class="d50-row">
                <div style="min-width:0">
                  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
                    <span class="d50-grp ${grpCls}">${grpLbl}</span>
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
              </div>`;
            })
            .join("")}
        </div>

        ${
          exitedArchive.length > 0
            ? `
          <div style="margin-top:10px">
            <button type="button" id="dual-toggle-exited" class="d50-btn d50-btn-muted" style="width:100%;justify-content:space-between;padding:7px 12px;background:#f8fafc;font-size:11.5px">
              <span>📁 已觸線／已離場紀錄（${exitedArchive.length} 隻已歸檔）</span>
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
                </div>`
                )
                .join("")}
            </div>
          </div>`
            : ""
        }

        <div class="d50-foot">
          <div style="display:flex;align-items:center;gap:6px">
            <input id="dual-add-tk" type="text" placeholder="新增其他代號 (如 NVDA)" class="d50-input" style="width:155px;text-transform:uppercase;font-size:12px" />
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
        for (const r of rows) nextAct[r.ticker] = r.targetUsd > 0 ? Math.round(r.targetUsd) : 0;
        cfg.actuals = nextAct;
        saveLocalCfg(cfg);
        renderHoldingsReconciler(mount, data);
      });
    }

    const resetBtn = mount.querySelector("#dual-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        try { localStorage.removeItem(LS_KEY); } catch (_) {}
        renderHoldingsReconciler(mount, data);
      });
    }
  }

  function buildCurveBlockHtml(pack, seriesMeta, labelPrefix, stressTags) {
    const fmtHkd = (v) => `HK$${Math.round(Number(v) || 0).toLocaleString("en-US")}`;
    const fmtPct = (v) => `${Number(v) >= 0 ? "+" : ""}${Number(v).toFixed(1)}%`;

    const pts = pack.curve;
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
              <text x="${padL - 6}" y="${(Number(yy) + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748b" font-family="JetBrains Mono,monospace">${(yv / 1000000).toFixed(1)}M</text>`;
          })
          .join("")}
        ${xTicks
          .map((xi) => {
            const xx = xOf(xi).toFixed(1);
            const lbl = String(pts[xi][0] || "").slice(0, 7);
            return `<text x="${xx}" y="${H - 6}" text-anchor="${xi === 0 ? "start" : xi === pts.length - 1 ? "end" : "middle"}" font-size="10.5" fill="#64748b" font-family="JetBrains Mono,monospace">${esc(lbl)}</text>`;
          })
          .join("")}
        <path d="${pathOf(4)}" fill="none" stroke="${seriesMeta[3].color}" stroke-width="1.6" stroke-dasharray="4,3" />
        <path d="${pathOf(3)}" fill="none" stroke="${seriesMeta[2].color}" stroke-width="1.8" opacity="0.85" />
        <path d="${pathOf(2)}" fill="none" stroke="${seriesMeta[1].color}" stroke-width="1.9" opacity="0.88" />
        <path d="${pathOf(1)}" fill="none" stroke="${seriesMeta[0].color}" stroke-width="2.8" />
      </svg>
    `;

    const years = Object.keys((pack[seriesMeta[0].key] || {}).byYear || {}).sort();

    return `
      <div class="d50-kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(145px,1fr))">
        ${seriesMeta
          .map((c) => {
            const s = pack[c.key];
            if (!s) return "";
            return `
            <div class="d50-kpi ${c.main ? "d50-kpi-main" : ""}">
              <div style="font-size:11.5px;font-weight:700;color:${c.color}">${c.title}</div>
              <div style="font-size:10.5px;color:#64748b">${c.sub}</div>
              <div class="d50-mono" style="font-weight:700;font-size:16px;color:#0f172a;margin-top:6px">${fmtHkd(s.finalHkd)}</div>
              <div class="d50-mono" style="font-size:12px;font-weight:700;color:${s.totRet >= 0 ? "#047857" : "#dc2626"}">
                ${fmtPct(s.totRet)} <span style="font-weight:500;color:#64748b">(年化 ${fmtPct(s.cagr)})</span>
              </div>
              <div class="d50-mono" style="font-size:11px;color:#475569;margin-top:5px;padding-top:5px;border-top:1px solid #e2e8f0">
                MaxDD <b style="color:#dc2626">${s.maxDD.toFixed(1)}%</b>｜Sharpe <b>${s.sharpe.toFixed(2)}</b>
                ${s.roic != null ? `<br/>平均倉位 <b>${s.avgInvPct}%</b>｜ROIC <b>${fmtPct(s.roic)}</b>` : ""}
              </div>
            </div>`;
          })
          .join("")}
      </div>

      <div style="margin-top:14px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#fafcff">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:11.5px">
          <span style="font-weight:700;color:#0f172a">${esc(labelPrefix)}（HK$）</span>
          <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:11px;color:#475569">
            ${seriesMeta.map((c, idx) => `<span><b style="color:${c.color}">${idx === 3 ? "╌" : "━"}</b> ${esc(c.legend)}</span>`).join("")}
          </div>
        </div>
        ${svgChart}
      </div>

      <div style="margin-top:12px;overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead>
            <tr style="border-bottom:1px solid #e2e8f0;color:#64748b;text-align:right">
              <th style="text-align:left;padding:6px 4px;font-weight:600">年份</th>
              ${seriesMeta.map((c) => `<th style="padding:6px 4px;font-weight:${c.main ? "700" : "600"};color:${c.color}">${esc(c.legend)}</th>`).join("")}
            </tr>
          </thead>
          <tbody class="d50-mono">
            ${years
              .map((y) => {
                const tag = stressTags && stressTags[y] ? ` <span style="font-size:10px;padding:1px 5px;border-radius:4px;background:#fef2f2;color:#b91c1c;font-family:inherit;font-weight:600">${stressTags[y]}</span>` : "";
                const cell = (key, bold) => {
                  const r = pack[key] && pack[key].byYear && pack[key].byYear[y];
                  if (!r) return `<td style="padding:6px 4px;text-align:right;color:#94a3b8">--</td>`;
                  const col = r.ret >= 0 ? "#047857" : "#dc2626";
                  return `<td style="padding:6px 4px;text-align:right;${bold ? "font-weight:700;background:#f0f9ff;" : ""}"><span style="color:${col}">${fmtPct(r.ret)}</span> <span style="font-size:10px;color:#94a3b8">(${r.maxDD.toFixed(1)}%)</span></td>`;
                };
                return `
                  <tr style="border-bottom:1px solid #f1f5f9">
                    <td style="padding:6px 4px;font-weight:700;color:#0f172a;white-space:nowrap">${esc(y)}${tag}</td>
                    ${seriesMeta.map((c) => cell(c.key, c.main)).join("")}
                  </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderBacktestCard(mount, data) {
    ensureStyles();
    const a1bt = data && data.btA1;
    const d50 = data && data.backtest && data.backtest.dual5050;
    if (!a1bt || !a1bt.v4_a1 || !Array.isArray(a1bt.curve)) {
      mount.innerHTML = "";
      return;
    }

    const maxS = (data.plungeA1 && data.plungeA1.summary && Number(data.plungeA1.summary.maxStocks)) || 6;
    const slotP = (50.0 / maxS).toFixed(1);
    const tierP = ((50.0 / maxS) * 0.33).toFixed(2);
    const a1Meta = [
      { key: "v4_a1", title: `🏆 V4 + A1 (${maxS}隻 · 50%)`, sub: `每隻${slotP}% · 每槍${tierP}%`, legend: `V4+A1(${maxS}隻)`, color: "#0284c7", main: true },
      { key: "v4", title: "100% V4 混合", sub: "原板塊輪動", legend: "100% V4", color: "#059669", main: false },
      { key: "a1", title: "100% A1 儲貨", sub: "獨立急插儲貨", legend: "100% A1", color: "#7c3aed", main: false },
      { key: "spy", title: "100% SPY 基準", sub: "買入持有", legend: "SPY", color: "#94a3b8", main: false },
    ];
    const stressTags = { "2018": "跌市", "2020": "疫情股災", "2022": "加息熊市", "2025": "震盪" };

    mount.innerHTML = `
      <section aria-label="V4+A1 9 年回測對照" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              🏆 9 年回測：V4 ＋ A1 最多 ${maxS} 隻 (Cap 50%)
              <span class="d50-chip d50-chip-sky">事前定額 · 跨熊市</span>
            </h2>
            <p class="d50-sub d50-mono">
              ${esc(a1bt.startDate)} → ${esc(a1bt.endDate)} ｜ HK$100萬 ｜ 每隻 ${slotP}% · 每槍 ${tierP}% · ADV≥$300M ｜ 0% 閒錢息
            </p>
          </div>
          <a href="./voo.html" class="d50-btn">VOO/I6 專頁 →</a>
        </div>

        ${buildCurveBlockHtml(a1bt, a1Meta, "9 年資產淨值曲線對比（2017–2026）", stressTags)}

        <p style="font-size:11px;color:#64748b;margin:10px 0 0;line-height:1.5">
          註：括號為當年最大回撤；事前固定注碼零縮放、剔除 &lt;$15 股、未計股息與 SGOV 息。單筆最痛虧損 ${a1bt.v4_a1.worstTrade}%。量化研究模擬，非投資建議。
        </p>

        ${
          d50
            ? `
          <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1">
            <button type="button" id="dual5050-toggle-legacy-i6" class="d50-btn" style="width:100%;justify-content:space-between;padding:9px 14px;background:#f8fafc;border-color:#cbd5e1;color:#0f172a">
              <span>🧭 展開保留對照：原 50% V4 + 50% I6（VOO/QQQ 200日線）4 年及 10 年回測</span>
              <span id="dual5050-toggle-i6-arrow" class="d50-mono" style="color:#0284c7">展開 ▾</span>
            </button>
            <div id="dual5050-legacy-i6-drawer" style="display:none;margin-top:12px"></div>
          </div>`
            : ""
        }
      </section>
    `;

    const toggleBtn = mount.querySelector("#dual5050-toggle-legacy-i6");
    const arrow = mount.querySelector("#dual5050-toggle-i6-arrow");
    const drawer = mount.querySelector("#dual5050-legacy-i6-drawer");
    if (toggleBtn && drawer && d50) {
      let open = false;
      const i6Meta = [
        { key: "dual5050", title: "50% V4 + 50% I6", sub: "雙引擎再平衡", legend: "50%V4+50%I6", color: "#0284c7", main: true },
        { key: "v4", title: "100% V4", sub: "原混合動能", legend: "100% V4", color: "#059669", main: false },
        { key: "i6", title: "100% I6", sub: "VOO+QQQ 200MA", legend: "100% I6", color: "#d97706", main: false },
        { key: "voo", title: "100% VOO", sub: "SPY 含息死揸", legend: "100% VOO", color: "#94a3b8", main: false },
      ];
      toggleBtn.addEventListener("click", async () => {
        open = !open;
        drawer.style.display = open ? "block" : "none";
        arrow.textContent = open ? "收合 ▴" : "展開 ▾";
        if (!open || drawer.dataset.loaded === "1") return;
        let html = `<div style="padding:12px;border-radius:12px;border:1px solid #e2e8f0;background:#fafcff">`;
        html += `<div style="font-size:13px;font-weight:700;margin-bottom:8px">4 年同步對照（${esc(d50.startDate)} → ${esc(d50.endDate)}）</div>`;
        html += buildCurveBlockHtml(d50, i6Meta, "近 4 年 50% V4 + 50% I6 走勢", null);
        html += `</div>`;
        try {
          if (!cache10yI6) {
            const res = await fetch("./data/backtest_10y_dual5050.json", { cache: "no-store" });
            if (res.ok) cache10yI6 = await res.json();
          }
          if (cache10yI6) {
            html += `<div style="margin-top:12px;padding:12px;border-radius:12px;border:1px solid #bae6fd;background:#f8fbff">`;
            html += `<div style="font-size:13px;font-weight:700;margin-bottom:8px">10 年全周期對照（${esc(cache10yI6.startDate)} → ${esc(cache10yI6.endDate)}）</div>`;
            html += buildCurveBlockHtml(cache10yI6, i6Meta, "10 年 50% V4 + 50% I6 走勢", { "2018": "跌市", "2020": "疫情股災", "2022": "加息熊市" });
            html += `</div>`;
          }
        } catch (_) {}
        drawer.innerHTML = html;
        drawer.dataset.loaded = "1";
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
      console.error("[dual_engine_v9] load error:", e);
    }
  }

  function boot() {
    const root = document.getElementById("root");
    if (!root) return;
    const obs = new MutationObserver(() => hydrateMounts());
    obs.observe(root, { childList: true, subtree: true });
    hydrateMounts();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
