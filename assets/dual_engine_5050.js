/**
 * dual_engine_5050.js — US Sector Radar v9.4
 * 雙引擎實戰架構：50% V4 趨勢輪動（含 C 版快馬盈利預留）＋ 25% VOO ＋ 25% QQQ（每週最後交易日 200 日線）＋ SGOV 短債池
 * - A1 急插儲貨區塊目前設為 SHOW_A1 = false（暫時隱藏，原始計算與回測程式保留，隨時可一鍵恢復）
 * - 網站唯一可編輯變數：總本金（HKD / USD），其餘準確持倉與配置金額全部自動計算，免手動逐隻對數
 * 嚴守合規原則：全篇使用個人研究、追蹤計算機及模型參考字眼，絕不含投資建議。
 */
(function () {
  const SHOW_A1 = false; // 暫時隱藏 A1 急插儲貨；設為 true 即可恢復顯示
  const LS_KEY = "us_radar_5050_total_v2";
  const LEGACY_KEYS = ["us_radar_v4a1_cfg_v1", "us_radar_5050_cfg_v1"];
  const FX_HKD_PER_USD = 7.78;
  const DEFAULT_TOTAL_HKD = 748000;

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
      .d50-btn-muted{background:#fff;color:#64748b;border-color:#e2e8f0}
      .d50-btn-muted:hover{background:#f8fafc}
      .d50-tasks{display:flex;flex-direction:column;gap:8px;margin-top:12px}
      .d50-task{display:flex;align-items:flex-start;gap:9px;padding:9px 12px;border-radius:12px;border:1px solid;font-size:12.5px;line-height:1.55}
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
      .d50-tile{border-radius:12px;border:1px solid #e2e8f0;padding:10px 12px;background:#f8fafc}
      .d50-tile-on{border-color:#a7f3d0;background:#ecfdf5}
      .d50-tile-off{border-color:#fecaca;background:#fef2f2}
      .d50-mono{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums}
      .d50-seg{display:inline-flex;border:1px solid #e2e8f0;background:#f8fafc;border-radius:9px;padding:2px}
      .d50-seg button{border:0;background:transparent;padding:4px 10px;border-radius:7px;font-size:12px;font-weight:700;color:#64748b;cursor:pointer}
      .d50-seg button.active{background:#fff;color:#0369a1;box-shadow:0 1px 2px rgba(15,23,42,.08)}
      .d50-kpi-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-top:12px}
      @media(min-width:640px){.d50-kpi-grid{grid-template-columns:1.7fr 1fr 1fr 1fr}}
      .d50-kpi{border:1px solid #e2e8f0;border-radius:12px;padding:11px 12px;background:#fff}
      .d50-kpi-main{border-color:#7dd3fc;background:#f0f9ff}
      .d50-input{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:5px 8px;font-weight:700;color:#0f172a;background:#fff;font-size:13px}
      .d50-input:focus{outline:none;border-color:#0284c7;box-shadow:0 0 0 2px rgba(2,132,199,.18)}
      .d50-rows{display:flex;flex-direction:column;gap:8px;margin-top:10px}
      .d50-row{border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;background:#fff;display:flex;flex-direction:column;gap:8px}
      @media(min-width:640px){.d50-row{flex-direction:row;align-items:center;justify-content:space-between}}
      .d50-row-right{display:flex;flex-wrap:wrap;align-items:center;gap:12px;justify-content:space-between}
      @media(min-width:640px){.d50-row-right{justify-content:flex-end;gap:16px}}
      .d50-grp{padding:2px 6px;border-radius:5px;font-size:10px;font-weight:700;white-space:nowrap}
      .d50-grp-v4{background:#d1fae5;color:#065f46}
      .d50-grp-xlk{background:#e0f2fe;color:#075985}
      .d50-grp-idx{background:#fef3c7;color:#92400e}
      .d50-grp-sgov{background:#f1f5f9;color:#334155}
      .d50-grp-ex{background:#f1f5f9;color:#475569}
      .d50-voo-bar{margin-top:12px;padding:8px 11px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
    `;
    document.head.appendChild(st);
  }

  function loadCapitalCfg(holdingsJson) {
    const fallbackHkd =
      (holdingsJson && Number(holdingsJson.defaultTotalHkd) > 0 && Number(holdingsJson.defaultTotalHkd)) ||
      DEFAULT_TOTAL_HKD;
    const fallbackUsd = fallbackHkd / FX_HKD_PER_USD;

    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return {
            currency: parsed.currency === "USD" ? "USD" : "HKD",
            totalUsd: Number(parsed.totalUsd) > 0 ? Number(parsed.totalUsd) : fallbackUsd,
          };
        }
      }
      // Graceful one-time migration of total capital & currency only (ignore old per-stock manual entries)
      for (const lk of LEGACY_KEYS) {
        const lraw = localStorage.getItem(lk);
        if (!lraw) continue;
        const lp = JSON.parse(lraw);
        if (lp && typeof lp === "object" && Number(lp.totalUsd) > 0 && Number(lp.totalUsd) !== 100000) {
          return {
            currency: lp.currency === "USD" ? "USD" : "HKD",
            totalUsd: Number(lp.totalUsd),
          };
        }
      }
    } catch (_) {}

    return { currency: "HKD", totalUsd: fallbackUsd };
  }

  function saveCapitalCfg(cfg) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ currency: cfg.currency, totalUsd: cfg.totalUsd }));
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
        SHOW_A1 ? getJson("./data/plunge_a1.json").catch(() => null) : Promise.resolve(null),
        SHOW_A1 ? getJson("./data/backtest_a1_combined.json").catch(() => null) : Promise.resolve(null),
      ]);
      cacheData = { board, model, holdings, backtest, plungeA1, btA1 };
      return cacheData;
    })();
    return loadingPromise;
  }

  function computeDual5050Plan(data, cfg) {
    const { board, model, holdings } = data;
    const totalUsd = cfg.totalUsd;
    const v4PoolUsd = totalUsd * 0.50; // 50% V4 趨勢池
    const idxPoolUsd = totalUsd * 0.50; // 50% 指數防守池 (25% VOO + 25% QQQ)
    const v4Slot = v4PoolUsd * 0.10; // 每注 = V4 池 10% = 總本金 5%
    const v4Add = v4PoolUsd * 0.05; // 快馬加注 = V4 池 5% = 總本金 2.5%

    // Map user's exact configured holdings (for accurate slotMult / real shares / real buyPrice)
    const myMap = new Map();
    const hPositions = holdings && Array.isArray(holdings.positions) ? holdings.positions : [];
    for (const hp of hPositions) {
      const tk = String(hp.ticker || "").toUpperCase();
      if (!tk) continue;
      if (hp.state && hp.state.status === "EXITED") continue;
      myMap.set(tk, hp);
    }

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
        const my = myMap.get(tk);
        const slotMult = my && Number(my.slotMult) > 0 ? Number(my.slotMult) : p.fastHit ? 1.5 : 1.0;
        const entryPrice = p.entryPrice != null ? Number(p.entryPrice) : my && my.buyPrice ? Number(my.buyPrice) : null;
        const lastClose = p.lastClose != null ? Number(p.lastClose) : null;
        const days = p.days != null ? Number(p.days) : 99;
        const fastHit = slotMult >= 1.4 || Boolean(p.fastHit && !my);
        const inFastWindow = !fastHit && days <= 5 && entryPrice != null;
        const fastTriggerPx = inFastWindow ? entryPrice * 1.03 : null;
        const fastDistPct = fastTriggerPx && lastClose ? (fastTriggerPx / lastClose - 1.0) * 100.0 : null;
        // C 版盈利預留：首 5 日內且上日收市高於入場價 -> 預留 2.5% 總本金（V4 池 5%）
        const cReserveEligible = inFastWindow && lastClose != null && lastClose > entryPrice;

        activeV4.push({
          ticker: tk,
          name: p.name || (my && my.name) || tk,
          sector: p.sector || (my && my.sectorKey) || "",
          tag: p.tag || "V4",
          status: "ACTIVE",
          triggerDate: p.triggerDate || "",
          entryDate: p.entryDate || (my && my.buyDate) || "",
          entryPrice,
          lastClose,
          sl: p.sl != null ? Number(p.sl) : null,
          slPct: p.slPct != null ? Number(p.slPct) : (my && Number(my.slPct)) || 0.1,
          retPct: p.retPct != null ? Number(p.retPct) : null,
          days,
          slotMult,
          fastHit,
          inFastWindow,
          fastTriggerPx,
          fastDistPct,
          cReserveEligible,
          targetUsd: v4Slot * slotMult,
          targetPctTotal: 5.0 * slotMult,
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
          targetPctTotal: 5.0,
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
        targetPctTotal: 5.0,
      });
    }

    const v4UsedUsd =
      activeV4.reduce((a, b) => a + b.targetUsd, 0) + pendingV4.reduce((a, b) => a + b.targetUsd, 0);
    const v4IdleUsd = Math.max(0, v4PoolUsd - v4UsedUsd);
    const cReserveList = activeV4.filter((p) => p.cReserveEligible);
    const cReserveUsd = cReserveList.length * v4Add;
    const v4FreeForNewUsd = Math.max(0, v4IdleUsd - cReserveUsd);

    // 50% I6 Index Pool (25% VOO + 25% QQQ, evaluated on last trading day of each completed week)
    const i6 = board.i6Status || null;
    const spyOn = Boolean(i6 && i6.spy && i6.spy.wkAbove200);
    const qqqOn = Boolean(i6 && i6.qqq && i6.qqq.wkAbove200);
    const vooTargetUsd = spyOn ? totalUsd * 0.25 : 0;
    const qqqTargetUsd = qqqOn ? totalUsd * 0.25 : 0;
    const idxUsedUsd = vooTargetUsd + qqqTargetUsd;
    const idxSgovUsd = Math.max(0, idxPoolUsd - idxUsedUsd);

    const buildIdxMeta = (info, tk, on, targetUsd) => {
      if (!info) return null;
      const my = myMap.get(tk);
      const entryDate = (my && my.buyDate) || info.entryDate || null;
      const entryPrice =
        my && Number(my.buyPrice) > 0
          ? Number(my.buyPrice)
          : info.entryPrice != null
          ? Number(info.entryPrice)
          : null;
      const etfClose = info.etfClose != null ? Number(info.etfClose) : null;
      const etfSma200 = info.etfSma200 != null ? Number(info.etfSma200) : null;
      const retPct =
        on && etfClose != null && entryPrice != null && entryPrice > 0
          ? ((etfClose / entryPrice) - 1.0) * 100.0
          : null;
      const estShares = on && etfClose && etfClose > 0 ? Math.floor(targetUsd / etfClose) : null;
      return {
        ...info,
        on,
        targetUsd,
        entryDate,
        entryPrice,
        etfClose,
        etfSma200,
        retPct,
        estShares,
      };
    };

    const vooMeta = buildIdxMeta(i6 && i6.spy, "VOO", spyOn, vooTargetUsd);
    const qqqMeta = buildIdxMeta(i6 && i6.qqq, "QQQ", qqqOn, qqqTargetUsd);

    const sgovTotalUsd = v4IdleUsd + idxSgovUsd;

    return {
      totalUsd,
      v4PoolUsd,
      idxPoolUsd,
      v4Slot,
      v4Add,
      v4UsedUsd,
      v4UsedPct: totalUsd > 0 ? (v4UsedUsd / totalUsd) * 100.0 : 0,
      v4IdleUsd,
      v4IdlePct: totalUsd > 0 ? (v4IdleUsd / totalUsd) * 100.0 : 0,
      cReserveList,
      cReserveUsd,
      v4FreeForNewUsd,
      i6,
      vooMeta,
      qqqMeta,
      spyOn,
      qqqOn,
      vooTargetUsd,
      qqqTargetUsd,
      vooPct: spyOn ? 25 : 0,
      qqqPct: qqqOn ? 25 : 0,
      idxUsedUsd,
      idxSgovUsd,
      idxSgovPct: totalUsd > 0 ? (idxSgovUsd / totalUsd) * 100.0 : 0,
      sgovTotalUsd,
      sgovTotalPct: totalUsd > 0 ? (sgovTotalUsd / totalUsd) * 100.0 : 0,
      activeV4,
      pendingV4,
      exitedRecent,
      xlk,
      lmd: board.latestMarketDate || (model && model.latestMarketDate) || "",
    };
  }

  function renderHomeCard(mount, data) {
    ensureStyles();
    const cfg = loadCapitalCfg(data.holdings);
    const plan = computeDual5050Plan(data, cfg);
    const cur = cfg.currency;

    // Action Zone: ONLY concrete trading signals or active Day 1-5 fast-horse triggers
    const actions = [];

    for (const ex of plan.exitedRecent) {
      if (ex.eventToday) {
        const pxTxt = ex.exitPrice ? `$${Number(ex.exitPrice).toFixed(2)}` : "";
        actions.push({
          tone: "red",
          badge: "V4 今日觸線",
          text: `<b>${esc(ex.ticker)}</b>（${esc(ex.sector)}）觸發離場參考線 ${esc(pxTxt)}`,
        });
      }
    }

    for (const pd of plan.pendingV4) {
      const isFast = pd.status === "XLK_FAST";
      actions.push({
        tone: "green",
        badge: isFast ? "XLK 買入" : "V4 買入",
        text: `<b>${esc(pd.ticker)}</b>（${esc(pd.sector)}）→ <b class="d50-mono">${fmtMoney(pd.targetUsd, cur)}</b>（總倉 5%｜高開 ≤+2.5%｜SL ${isFast ? "-8%" : "-10%"}）`,
      });
    }

    // Active Day 1-5 fast-horse watch (with C 版盈利預留 indicator)
    const fastWatch = plan.activeV4.filter((p) => p.inFastWindow);
    for (const fw of fastWatch) {
      const remainDays = Math.max(1, 5 - fw.days);
      const dayLbl = fw.days === 4 ? "下個交易日最後機會" : `尚餘 ${remainDays} 日`;
      actions.push({
        tone: "blue",
        badge: fw.cReserveEligible ? "快馬 · C版預留" : "快馬觀察",
        text: `<b>${esc(fw.ticker)}</b> 觸及 <b class="d50-mono">$${fw.fastTriggerPx.toFixed(2)}</b>（距現價 ${fw.fastDistPct >= 0 ? "+" : ""}${fw.fastDistPct.toFixed(1)}%）加注 <b class="d50-mono">${fmtMoney(plan.v4Add, cur)}</b>（2.5%）｜${dayLbl}`,
      });
    }

    if (plan.i6 && plan.i6.spy && plan.i6.qqq) {
      const s = plan.i6.spy;
      const q = plan.i6.qqq;
      const midFlip = s.above200 !== s.wkAbove200 || q.above200 !== q.wkAbove200;
      if (plan.i6.isWeekEnd) {
        actions.push({
          tone: plan.spyOn || plan.qqqOn ? "green" : "amber",
          badge: `週線確認 ${plan.i6.lastWeekEndDate.slice(5)}`,
          text: `<b>VOO</b> ${plan.spyOn ? `🟢 企穩 200 線 → 配置 <b class="d50-mono">${fmtMoney(plan.vooTargetUsd, cur)}</b> (25%)` : "🔴 線下 → 泊 SGOV"} ｜ <b>QQQ</b> ${plan.qqqOn ? `🟢 企穩 200 線 → <b class="d50-mono">${fmtMoney(plan.qqqTargetUsd, cur)}</b> (25%)` : "🔴 線下 → 泊 SGOV"}`,
        });
      } else if (midFlip) {
        actions.push({
          tone: "amber",
          badge: "週中穿線預警",
          text: `200 日線週中偏離上週判定（${esc(plan.i6.lastWeekEndDate)}），嚴守<b>每週最後交易日收市</b>先作切換。`,
        });
      }
    }

    if (plan.xlk && !plan.xlk.triggered && plan.xlk.belowSma50 && Number(plan.xlk.consec) === 1) {
      actions.push({
        tone: "amber",
        badge: "XLK 預備 1/2",
        text: `<b>XLK</b> 企穩 EMA20（$${plan.xlk.e20}）第 1 日，明日續守即觸發`,
      });
    }

    const hasAction = actions.length > 0;

    const renderV4Tile = (p) => {
      const isFast = String(p.tag || "").includes("快線");
      const retPos = (p.retPct ?? 0) >= 0;
      const px = p.lastClose || p.entryPrice;
      return `
        <div class="d50-tile" style="background:#ffffff;border-color:#d1fae5;padding:9px 11px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
              <span class="d50-mono" style="font-weight:700;font-size:14.5px;color:#0f172a">${esc(p.ticker)}</span>
              <span class="d50-grp ${isFast ? "d50-grp-xlk" : "d50-grp-v4"}">${isFast ? "XLK快線" : esc(p.sector)}</span>
              ${p.cReserveEligible ? `<span class="d50-chip d50-chip-sky" style="padding:0 5px;font-size:9.5px">C預留</span>` : ""}
            </div>
            <span class="d50-mono" style="font-weight:700;font-size:12.5px;color:${retPos ? "#047857" : "#dc2626"}">${p.retPct != null ? (p.retPct >= 0 ? "+" : "") + p.retPct.toFixed(1) + "%" : "--"}</span>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#475569;gap:6px;flex-wrap:wrap">
            <span><b class="d50-mono" style="color:#0f172a">${fmtMoney(p.targetUsd, cur)}</b> <span style="color:#94a3b8">(${p.targetPctTotal.toFixed(1)}%)</span></span>
            <span class="d50-mono">現 $${px ? px.toFixed(2) : "--"} · <b style="color:#dc2626">SL $${p.sl ? p.sl.toFixed(2) : "--"}</b></span>
          </div>
          ${
            p.inFastWindow && p.fastTriggerPx
              ? `<div class="d50-mono" style="margin-top:4px;font-size:10.5px;color:#0369a1">快馬觸發 $${p.fastTriggerPx.toFixed(2)}（+3% · 第 ${p.days}/5 日）</div>`
              : ""
          }
        </div>
      `;
    };

    const renderIdxTile = (meta, pctLbl) => {
      if (!meta) return "";
      const on = Boolean(meta.on);
      const retPos = (meta.retPct ?? 0) >= 0;
      const midFlip = meta.above200 !== meta.wkAbove200;
      return `
        <div class="d50-tile ${on ? "d50-tile-on" : "d50-tile-off"}" style="padding:9px 11px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
              <span class="d50-mono" style="font-weight:700;font-size:14.5px;color:#0f172a">${esc(meta.etf)}</span>
              <span class="d50-chip ${on ? "d50-chip-green" : "d50-chip-red"}" style="padding:1px 7px;font-size:10.5px">${on ? `🟢 持有 ${pctLbl}` : "🔴 泊 SGOV"}</span>
            </div>
            ${
              on && meta.retPct != null
                ? `<span class="d50-mono" style="font-weight:700;font-size:12.5px;color:${retPos ? "#047857" : "#dc2626"}">${meta.retPct >= 0 ? "+" : ""}${meta.retPct.toFixed(2)}%</span>`
                : `<span class="d50-mono" style="font-size:11px;color:#64748b">${esc(meta.proxy)} ${meta.vsSma200Pct >= 0 ? "+" : ""}${meta.vsSma200Pct.toFixed(2)}%</span>`
            }
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;font-size:11.5px;color:#334155;gap:6px;flex-wrap:wrap">
            <span><b class="d50-mono" style="color:#0f172a">${on ? fmtMoney(meta.targetUsd, cur) : fmtMoney(0, cur)}</b>${on && meta.estShares ? ` <span style="color:#64748b">(約 ${meta.estShares} 股)</span>` : ""}</span>
            ${
              on && meta.entryPrice && meta.etfClose
                ? `<span class="d50-mono">買 $${meta.entryPrice.toFixed(2)} · 現 $${meta.etfClose.toFixed(2)}</span>`
                : `<span class="d50-mono">週線 ${esc(meta.wkDate.slice(5))} · ${meta.vsSma200Pct >= 0 ? "+" : ""}${meta.vsSma200Pct.toFixed(2)}%</span>`
            }
          </div>
          ${
            on
              ? `<div class="d50-mono" style="margin-top:4px;font-size:10.5px;color:${midFlip ? "#b45309" : "#475569"}">${meta.entryDate && meta.entryDate !== "NEXT_OPEN" ? `${esc(meta.entryDate.slice(5))}入場 · ` : ""}${esc(meta.proxy)} 週線 ${esc(meta.wkDate.slice(5))} (${meta.vsSma200Pct >= 0 ? "+" : ""}${meta.vsSma200Pct.toFixed(2)}%)${midFlip ? " · ⚠️週中穿線等週末" : ""}</div>`
              : ""
          }
        </div>
      `;
    };

    mount.innerHTML = `
      <section aria-label="今日行動與準確持倉" class="d50-card" style="border-color:${hasAction ? "#7dd3fc" : "#a7f3d0"};border-width:1.5px">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              🎯 今日行動與持倉
              <span class="d50-chip ${hasAction ? "d50-chip-sky" : "d50-chip-green"}">${hasAction ? `⚡ ${actions.length} 項重點` : "✅ 今日無買賣"}</span>
            </h2>
            <p class="d50-sub d50-mono" style="margin-top:5px">
              ${esc(plan.lmd)} ｜ <b style="color:#047857">V4 ${plan.v4UsedPct.toFixed(0)}%</b> · <b style="color:${plan.spyOn ? "#047857" : "#64748b"}">VOO ${plan.vooPct}%</b> · <b style="color:${plan.qqqOn ? "#047857" : "#64748b"}">QQQ ${plan.qqqPct}%</b> · <b style="color:#334155">SGOV ${plan.sgovTotalPct.toFixed(0)}%</b>
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <div class="d50-seg">
              <button type="button" data-cur="HKD" class="dual-cur-btn ${cur === "HKD" ? "active" : ""}">HKD</button>
              <button type="button" data-cur="USD" class="dual-cur-btn ${cur === "USD" ? "active" : ""}">USD</button>
            </div>
            <button type="button" id="dual5050-goto-holdings" class="d50-btn" style="padding:5px 10px">
              本金 <span class="d50-mono" style="margin-left:3px">${fmtMoney(plan.totalUsd, cur)}</span> ✎
            </button>
          </div>
        </div>

        <!-- Block 1: TODAY'S ACTION -->
        <div class="d50-tasks">
          ${
            hasAction
              ? actions.map((t) => `<div class="d50-task d50-t-${t.tone}"><span class="d50-badge d50-b-${t.tone}">${esc(t.badge)}</span><div>${t.text}</div></div>`).join("")
              : `<div class="d50-task d50-t-green"><span class="d50-badge d50-b-green">無新訊號</span><div>今日無需買賣，續持以下 50/25/25 倉位並跟止蝕線即可。</div></div>`
          }
        </div>

        <!-- Block 2: 50% V4 HOLDINGS -->
        <div class="d50-sec-wrap">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;flex-wrap:wrap">
            <span style="font-weight:700;color:#0f172a">🚀 50% V4 趨勢倉（${plan.activeV4.length} 隻 · 已用 ${plan.v4UsedPct.toFixed(0)}% / 50%）</span>
            <span class="d50-mono" style="font-size:11px;color:#64748b">每份 5% = ${fmtMoney(plan.v4Slot, cur)}</span>
          </div>
          ${
            plan.activeV4.length > 0
              ? `<div class="d50-grid-2">${plan.activeV4.map(renderV4Tile).join("")}</div>`
              : `<div style="margin-top:6px;padding:8px;border-radius:9px;background:#f8fafc;font-size:11.5px;color:#64748b;text-align:center">目前 V4 空倉（50% 資金全數泊 SGOV 收息）</div>`
          }
        </div>

        <!-- Block 3: 50% INDEX DEFENSIVE POOL (25% VOO + 25% QQQ) -->
        ${
          plan.i6 && plan.i6.spy && plan.i6.qqq
            ? `
          <div class="d50-sec-wrap" style="margin-top:11px;padding-top:10px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px;flex-wrap:wrap">
              <span style="font-weight:700;color:#0f172a">🧭 50% 指數倉（每週最後交易日 200 日線）</span>
              <span class="d50-mono" style="font-size:11px;color:#64748b">判定日 ${esc(plan.i6.lastWeekEndDate)}</span>
            </div>
            <div class="d50-grid-2">
              ${renderIdxTile(plan.vooMeta, "25%")}
              ${renderIdxTile(plan.qqqMeta, "25%")}
            </div>
          </div>`
            : ""
        }

        <!-- Block 4: SGOV CASH POOL -->
        <div style="margin-top:10px;padding:9px 11px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <span style="font-weight:700;color:#334155">💵 SGOV 短期美債合計</span>
            <span class="d50-mono" style="font-weight:700;color:#0f172a">${fmtMoney(plan.sgovTotalUsd, cur)} <span style="font-weight:500;color:#64748b">(${plan.sgovTotalPct.toFixed(0)}%)</span></span>
          </div>
          <div class="d50-mono" style="font-size:11px;color:#64748b;margin-top:4px">
            V4 閒置 ${fmtMoney(plan.v4IdleUsd, cur)}${plan.cReserveUsd > 0 ? `（含 C 版快馬預留 ${fmtMoney(plan.cReserveUsd, cur)}）` : ""} ＋ 指數防守 ${fmtMoney(plan.idxSgovUsd, cur)}
          </div>
        </div>

        <div class="d50-voo-bar">
          <span><b>🧭 MPF / 200 日線專頁：</b><span style="color:#475569">週線燈號與跨熊市回測</span></span>
          <a href="./voo.html" class="d50-btn" style="padding:3px 9px;font-size:11px">前往 VOO 頁 →</a>
        </div>
      </section>
    `;

    mount.querySelectorAll(".dual-cur-btn").forEach((cbtn) => {
      cbtn.addEventListener("click", () => {
        cfg.currency = cbtn.getAttribute("data-cur") === "USD" ? "USD" : "HKD";
        saveCapitalCfg(cfg);
        renderHomeCard(mount, data);
        const holdMount = document.getElementById("dual5050-holdings-mount");
        if (holdMount) renderHoldingsCalculator(holdMount, data);
        const btMount = document.getElementById("dual5050-backtest-mount");
        if (btMount) renderBacktestCard(btMount, data);
      });
    });

    const btn = mount.querySelector("#dual5050-goto-holdings");
    if (btn) {
      btn.addEventListener("click", () => {
        const allBtns = Array.from(document.querySelectorAll("button"));
        const target = allBtns.find((b) => b.textContent && b.textContent.includes("持倉追蹤"));
        if (target) target.click();
      });
    }
  }

  function renderHoldingsCalculator(mount, data) {
    ensureStyles();
    const cfg = loadCapitalCfg(data.holdings);
    const plan = computeDual5050Plan(data, cfg);
    const cur = cfg.currency;
    const displayTotalInput = cur === "HKD" ? Math.round(plan.totalUsd * FX_HKD_PER_USD) : Math.round(plan.totalUsd);

    const rows = [];

    // 1. Active V4 holdings
    for (const p of plan.activeV4) {
      const isFast = String(p.tag || "").includes("快線");
      const estSh = p.lastClose && p.lastClose > 0 ? Math.floor(p.targetUsd / p.lastClose) : null;
      const fastTxt =
        p.inFastWindow && p.fastTriggerPx
          ? ` · 快馬 $${p.fastTriggerPx.toFixed(2)}${p.cReserveEligible ? " (C版預留)" : ""}`
          : "";
      rows.push({
        grpCls: isFast ? "d50-grp-xlk" : "d50-grp-v4",
        grpLbl: isFast ? "XLK快線" : "V4",
        ticker: p.ticker,
        subTitle: `${p.sector} · ${p.entryDate ? p.entryDate.slice(5) + "入場" : "活躍"}${p.entryPrice ? ` @$${p.entryPrice.toFixed(2)}` : ""}`,
        detail: `現價 $${p.lastClose ? p.lastClose.toFixed(2) : "--"} ｜ 止蝕 SL $${p.sl ? p.sl.toFixed(2) : "--"}${fastTxt}`,
        retPct: p.retPct,
        targetUsd: p.targetUsd,
        pctLabel: `總倉 ${p.targetPctTotal.toFixed(1)}%${estSh ? ` · 約 ${estSh} 股` : ""}`,
      });
    }

    // 2. Pending V4 entries
    for (const p of plan.pendingV4) {
      const isFast = p.status === "XLK_FAST";
      rows.push({
        grpCls: isFast ? "d50-grp-xlk" : "d50-grp-v4",
        grpLbl: isFast ? "XLK新訊號" : "V4新訊號",
        ticker: p.ticker,
        subTitle: `${p.sector} · 待開市（高開 ≤+2.5%）`,
        detail: `初始止蝕 ${isFast ? "-8%" : "-10%"} ｜ 首 5 日見 +3% 加半注`,
        retPct: null,
        targetUsd: p.targetUsd,
        pctLabel: `總倉 5.0%`,
      });
    }

    // 3. Index Pool (VOO 25% + QQQ 25%) — with real ETF buy price, live close, return % & estimated shares
    for (const meta of [plan.vooMeta, plan.qqqMeta]) {
      if (!meta) continue;
      const on = Boolean(meta.on);
      const midFlip = meta.above200 !== meta.wkAbove200;
      const entryTxt =
        on && meta.entryPrice
          ? `${meta.entryDate && meta.entryDate !== "NEXT_OPEN" ? meta.entryDate.slice(5) + "入場" : "待開市"} @$${meta.entryPrice.toFixed(2)}`
          : `指標 ${meta.proxy} · 週線判定日 ${meta.wkDate}`;
      const detailTxt =
        on && meta.etfClose
          ? `現價 $${meta.etfClose.toFixed(2)}${meta.etfSma200 ? ` ｜ 200日線參考 $${meta.etfSma200.toFixed(2)}` : ""} ｜ 指標 ${meta.proxy} ${meta.vsSma200Pct >= 0 ? "+" : ""}${meta.vsSma200Pct.toFixed(2)}%${midFlip ? " (⚠️週中偏離，等週末確認)" : ""}`
          : `指標 ${meta.proxy} 收 $${meta.close.toFixed(2)} vs 200日線 $${meta.sma200.toFixed(2)} (${meta.vsSma200Pct >= 0 ? "+" : ""}${meta.vsSma200Pct.toFixed(2)}%)`;
      rows.push({
        grpCls: "d50-grp-idx",
        grpLbl: "指數 25%",
        ticker: meta.etf,
        subTitle: entryTxt,
        detail: detailTxt,
        statusChip: on ? { cls: "d50-chip-green", txt: "🟢 持有 25%" } : { cls: "d50-chip-red", txt: "🔴 轉 SGOV" },
        retPct: on ? meta.retPct : null,
        targetUsd: meta.targetUsd,
        pctLabel: on ? `總倉 25.0%${meta.estShares ? ` · 約 ${meta.estShares} 股` : ""}` : "0%（已計入 SGOV）",
      });
    }

    // 4. SGOV Cash Pool (always split clearly)
    const sgovEstSh = Math.round(plan.sgovTotalUsd / 100.37);
    rows.push({
      grpCls: "d50-grp-sgov",
      grpLbl: "短債現金池",
      ticker: "SGOV",
      subTitle: `V4 閒置 ${fmtMoney(plan.v4IdleUsd, cur)} ＋ 指數防守 ${fmtMoney(plan.idxSgovUsd, cur)}`,
      detail: `${plan.cReserveUsd > 0 ? `當中 V4 閒置含 C 版快馬預留 ${fmtMoney(plan.cReserveUsd, cur)}（剩餘新倉可用 ${fmtMoney(plan.v4FreeForNewUsd, cur)}）｜` : ""}⚠️ 請勿將指數專用 SGOV 誤當 V4 資金`,
      targetUsd: plan.sgovTotalUsd,
      pctLabel: `總倉 ${plan.sgovTotalPct.toFixed(1)}% · 約 ${sgovEstSh} 股`,
    });

    const exitedArchive = plan.exitedRecent.slice(0, 12);

    mount.innerHTML = `
      <section aria-label="50/25/25 準確持倉計算機" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              💼 50/25/25 準確持倉與倉位表
              <span class="d50-chip d50-chip-sky">唯一變數：總本金</span>
            </h2>
            <p class="d50-sub d50-mono">50% V4（每注 5% · 快馬 +2.5% · C版盈利預留）＋ 25% VOO ＋ 25% QQQ ＋ 餘額 SGOV</p>
          </div>
          <div class="d50-seg">
            <button type="button" data-cur="HKD" class="dual-cur-btn ${cur === "HKD" ? "active" : ""}">HKD 港元</button>
            <button type="button" data-cur="USD" class="dual-cur-btn ${cur === "USD" ? "active" : ""}">USD 美元</button>
          </div>
        </div>

        <div class="d50-kpi-grid">
          <div class="d50-kpi d50-kpi-main">
            <label for="dual-total-input" style="font-size:11px;font-weight:700;color:#075985">總本金（${cur === "HKD" ? "港元 HK$" : "美元 US$"} · 只存本機）</label>
            <div style="display:flex;align-items:center;gap:6px;margin-top:5px">
              <span class="d50-mono" style="font-weight:700;color:#64748b;font-size:13px">${cur === "HKD" ? "HK$" : "$"}</span>
              <input id="dual-total-input" type="number" step="1000" min="1000" value="${displayTotalInput}" class="d50-input d50-mono" style="font-size:16px" />
            </div>
            <div style="font-size:11px;color:#64748b;margin-top:5px">≈ ${cur === "HKD" ? fmtMoney(plan.totalUsd, "USD") : fmtMoney(plan.totalUsd, "HKD")}（匯率 ${FX_HKD_PER_USD}）</div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">50% V4 趨勢池</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#047857;margin-top:3px">${fmtMoney(plan.v4UsedUsd, cur)} <span style="font-size:11px;font-weight:500;color:#64748b">/ ${fmtMoney(plan.v4PoolUsd, cur)}</span></div>
            <div style="font-size:11px;color:#475569;margin-top:5px">首注 5%：<b class="d50-mono">${fmtMoney(plan.v4Slot, cur)}</b>｜加注：<b class="d50-mono">${fmtMoney(plan.v4Add, cur)}</b></div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">50% 指數池（VOO+QQQ）</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#b45309;margin-top:3px">${fmtMoney(plan.idxUsedUsd, cur)} <span style="font-size:11px;font-weight:500;color:#64748b">/ ${fmtMoney(plan.idxPoolUsd, cur)}</span></div>
            <div style="font-size:11px;color:#475569;margin-top:5px">VOO ${plan.spyOn ? "🟢 25%" : "🔴 0%"} ｜ QQQ ${plan.qqqOn ? "🟢 25%" : "🔴 0%"}</div>
          </div>

          <div class="d50-kpi">
            <div style="font-size:11px;color:#64748b">SGOV 短期美債合計</div>
            <div class="d50-mono" style="font-weight:700;font-size:15px;color:#0f172a;margin-top:3px">${fmtMoney(plan.sgovTotalUsd, cur)}</div>
            <div style="font-size:11px;color:#475569;margin-top:5px">V4 閒置 ${plan.v4IdlePct.toFixed(0)}% ＋ 指數防守 ${plan.idxSgovPct.toFixed(0)}%</div>
          </div>
        </div>

        <div class="d50-rows">
          ${rows
            .map(
              (r) => `
            <div class="d50-row">
              <div style="min-width:0">
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
                  <span class="d50-grp ${r.grpCls}">${esc(r.grpLbl)}</span>
                  <span class="d50-mono" style="font-weight:700;font-size:14.5px;color:#0f172a">${esc(r.ticker)}</span>
                  <span style="font-size:11.5px;color:#64748b">${esc(r.subTitle)}</span>
                  ${r.statusChip ? `<span class="d50-chip ${r.statusChip.cls}" style="padding:1px 7px;font-size:10.5px">${r.statusChip.txt}</span>` : ""}
                  ${
                    r.retPct != null
                      ? `<span class="d50-mono" style="font-size:12px;font-weight:700;color:${r.retPct >= 0 ? "#047857" : "#dc2626"}">${r.retPct >= 0 ? "+" : ""}${r.retPct.toFixed(1)}%</span>`
                      : ""
                  }
                </div>
                <div style="font-size:11.5px;color:#475569;margin-top:3px">${esc(r.detail)}</div>
              </div>
              <div class="d50-row-right">
                <div style="text-align:right">
                  <div class="d50-mono" style="font-size:14.5px;font-weight:700;color:#0f172a">${fmtMoney(r.targetUsd, cur)}</div>
                  <div class="d50-mono" style="font-size:11px;color:#64748b">${esc(r.pctLabel)}</div>
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>

        ${
          exitedArchive.length > 0
            ? `
          <div style="margin-top:12px">
            <button type="button" id="dual-toggle-exited" class="d50-btn d50-btn-muted" style="width:100%;justify-content:space-between;padding:7px 12px;background:#f8fafc;font-size:11.5px">
              <span>📁 近期 V4 已觸線／已離場紀錄（${exitedArchive.length} 筆）</span>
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
                      <span style="font-size:11px;color:#64748b">${esc(ex.sector)} · ${esc(ex.exitDate)}</span>
                    </div>
                  </div>
                  <span class="d50-mono" style="font-size:12px;font-weight:700;color:${(ex.retPct || 0) >= 0 ? "#047857" : "#dc2626"}">
                    ${ex.exitPrice ? `$${Number(ex.exitPrice).toFixed(2)} · ` : ""}${ex.retPct != null ? (ex.retPct >= 0 ? "+" : "") + ex.retPct.toFixed(1) + "%" : "已離場"}
                  </span>
                </div>`
                )
                .join("")}
            </div>
          </div>`
            : ""
        }
      </section>
    `;

    mount.querySelectorAll(".dual-cur-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cfg.currency = btn.getAttribute("data-cur") === "USD" ? "USD" : "HKD";
        saveCapitalCfg(cfg);
        renderHoldingsCalculator(mount, data);
        const homeMount = document.getElementById("dual5050-home-mount");
        if (homeMount) renderHomeCard(homeMount, data);
        const btMount = document.getElementById("dual5050-backtest-mount");
        if (btMount) renderBacktestCard(btMount, data);
      });
    });

    const totalInput = mount.querySelector("#dual-total-input");
    if (totalInput) {
      totalInput.addEventListener("change", () => {
        const v = Number(totalInput.value);
        if (v > 0) {
          cfg.totalUsd = cfg.currency === "HKD" ? v / FX_HKD_PER_USD : v;
          saveCapitalCfg(cfg);
          renderHoldingsCalculator(mount, data);
          const homeMount = document.getElementById("dual5050-home-mount");
          if (homeMount) renderHomeCard(homeMount, data);
        }
      });
    }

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
  }

  function buildCurveBlockHtml(pack, seriesMeta, labelPrefix, stressTags, cur) {
    const sym = cur === "USD" ? "US$" : "HK$";
    const fmtSim = (v) => `${sym}${Math.round(Number(v) || 0).toLocaleString("en-US")}`;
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
              <div class="d50-mono" style="font-weight:700;font-size:16px;color:#0f172a;margin-top:6px">${fmtSim(s.finalHkd)}</div>
              <div class="d50-mono" style="font-size:12px;font-weight:700;color:${s.totRet >= 0 ? "#047857" : "#dc2626"}">
                ${fmtPct(s.totRet)} <span style="font-weight:500;color:#64748b">(年化 ${fmtPct(s.cagr)})</span>
              </div>
              <div class="d50-mono" style="font-size:11px;color:#475569;margin-top:5px;padding-top:5px;border-top:1px solid #e2e8f0">
                MaxDD <b style="color:#dc2626">${s.maxDD.toFixed(1)}%</b>｜Sharpe <b>${s.sharpe.toFixed(2)}</b>
              </div>
            </div>`;
          })
          .join("")}
      </div>

      <div style="margin-top:14px;padding:12px;border:1px solid #e2e8f0;border-radius:12px;background:#fafcff">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:11.5px">
          <span style="font-weight:700;color:#0f172a">${esc(labelPrefix)}（${cur === "USD" ? "US$" : "HK$"}）</span>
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
    const cfg = loadCapitalCfg(data.holdings);
    const cur = cfg.currency;
    const d50 = data && data.backtest && data.backtest.dual5050;
    if (!d50 || !d50.dual5050 || !Array.isArray(d50.curve)) {
      mount.innerHTML = "";
      return;
    }

    const i6Meta = [
      { key: "dual5050", title: "🏆 50% V4 + 50% I6", sub: "50/25/25 雙引擎", legend: "50%V4+50%I6", color: "#0284c7", main: true },
      { key: "v4", title: "100% V4 混合", sub: "板塊輪動 + XLK快線", legend: "100% V4", color: "#059669", main: false },
      { key: "i6", title: "100% I6 指數", sub: "VOO+QQQ 200日線", legend: "100% I6", color: "#d97706", main: false },
      { key: "voo", title: "100% VOO 死揸", sub: "SPY 含息持有", legend: "100% VOO", color: "#94a3b8", main: false },
    ];

    mount.innerHTML = `
      <section aria-label="50% V4 + 50% I6 雙引擎回測對照" class="d50-card">
        <div class="d50-head">
          <div>
            <h2 class="d50-title">
              🏆 雙引擎回測：50% V4 ＋ 25% VOO ＋ 25% QQQ
              <span class="d50-chip d50-chip-sky">含 ^IRX 短息 · 5 bps</span>
            </h2>
            <p class="d50-sub d50-mono">
              ${esc(d50.startDate)} → ${esc(d50.endDate)} ｜ 初始 ${cur === "USD" ? "US$100萬" : "HK$100萬"} ｜ 每週最後交易日 200 日線防守
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <div class="d50-seg">
              <button type="button" data-cur="HKD" class="dual-cur-btn ${cur === "HKD" ? "active" : ""}">HKD</button>
              <button type="button" data-cur="USD" class="dual-cur-btn ${cur === "USD" ? "active" : ""}">USD</button>
            </div>
            <a href="./voo.html" class="d50-btn">VOO / MPF 頁 →</a>
          </div>
        </div>

        ${buildCurveBlockHtml(d50, i6Meta, "近 4 年淨值曲線對比（2022–2026）", null, cur)}

        <p style="font-size:11px;color:#64748b;margin:10px 0 0;line-height:1.5">
          註：括號為當年最大回撤；閒置現金計入歷史短期美債息（^IRX），跳空止蝕按真實開市價成交。量化研究模擬，非投資建議。
        </p>

        <div style="margin-top:14px;padding-top:12px;border-top:1px dashed #cbd5e1">
          <button type="button" id="dual5050-toggle-10y" class="d50-btn" style="width:100%;justify-content:space-between;padding:9px 14px;background:#f8fafc;border-color:#cbd5e1;color:#0f172a">
            <span>📊 展開 10 年全周期跨熊市回測（2016–2026，涵蓋 2018 / 2020 / 2022）</span>
            <span id="dual5050-toggle-10y-arrow" class="d50-mono" style="color:#0284c7">展開 ▾</span>
          </button>
          <div id="dual5050-10y-drawer" style="display:none;margin-top:12px"></div>
        </div>
      </section>
    `;

    mount.querySelectorAll(".dual-cur-btn").forEach((cbtn) => {
      cbtn.addEventListener("click", () => {
        cfg.currency = cbtn.getAttribute("data-cur") === "USD" ? "USD" : "HKD";
        saveCapitalCfg(cfg);
        renderBacktestCard(mount, data);
        const homeMount = document.getElementById("dual5050-home-mount");
        if (homeMount) renderHomeCard(homeMount, data);
        const holdMount = document.getElementById("dual5050-holdings-mount");
        if (holdMount) renderHoldingsCalculator(holdMount, data);
      });
    });

    const toggleBtn = mount.querySelector("#dual5050-toggle-10y");
    const arrow = mount.querySelector("#dual5050-toggle-10y-arrow");
    const drawer = mount.querySelector("#dual5050-10y-drawer");
    if (toggleBtn && drawer) {
      let open = false;
      toggleBtn.addEventListener("click", async () => {
        open = !open;
        drawer.style.display = open ? "block" : "none";
        arrow.textContent = open ? "收合 ▴" : "展開 ▾";
        if (!open || drawer.dataset.loaded === "1") return;
        try {
          if (!cache10yI6) {
            const res = await fetch("./data/backtest_10y_dual5050.json", { cache: "no-store" });
            if (res.ok) cache10yI6 = await res.json();
          }
          if (cache10yI6) {
            drawer.innerHTML = `<div style="padding:12px;border-radius:12px;border:1px solid #bae6fd;background:#f8fbff">${buildCurveBlockHtml(
              cache10yI6,
              i6Meta,
              `10 年跨熊市壓力對照（${cache10yI6.startDate} → ${cache10yI6.endDate}）`,
              { "2018": "跌市", "2020": "疫情股災", "2022": "加息熊市" },
              cur
            )}</div>`;
            drawer.dataset.loaded = "1";
          }
        } catch (_) {}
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
        renderHoldingsCalculator(holdMount, data);
      }
      if (btMount && !btMount.dataset.hydrated) {
        btMount.dataset.hydrated = "1";
        renderBacktestCard(btMount, data);
      }
    } catch (e) {
      console.error("[dual_engine_v9.4] load error:", e);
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
