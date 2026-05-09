from fastapi import APIRouter, HTTPException
import yfinance as yf
import pandas as pd
import numpy as np
import time

router = APIRouter()


def safe(val, default=None):
    if val is None or (isinstance(val, float) and np.isnan(val)):
        return default
    return val


def score_value(info: dict) -> float:
    scores = []
    pe = safe(info.get("trailingPE"))
    forward_pe = safe(info.get("forwardPE"))
    pb = safe(info.get("priceToBook"))

    if pe and pe > 0:
        if pe < 10:
            scores.append(5)
        elif pe < 15:
            scores.append(4)
        elif pe < 20:
            scores.append(3)
        elif pe < 30:
            scores.append(2)
        else:
            scores.append(1)

    if forward_pe and forward_pe > 0:
        if forward_pe < 12:
            scores.append(5)
        elif forward_pe < 18:
            scores.append(4)
        elif forward_pe < 25:
            scores.append(3)
        elif forward_pe < 35:
            scores.append(2)
        else:
            scores.append(1)

    if pb and pb > 0:
        if pb < 1:
            scores.append(5)
        elif pb < 2:
            scores.append(4)
        elif pb < 3:
            scores.append(3)
        elif pb < 5:
            scores.append(2)
        else:
            scores.append(1)

    return round(sum(scores) / len(scores), 1) if scores else 2.5


def score_future(info: dict) -> float:
    scores = []
    eg = safe(info.get("earningsGrowth")) or safe(info.get("earningsQuarterlyGrowth"))
    rg = safe(info.get("revenueGrowth"))

    if eg is not None:
        if eg > 0.25:
            scores.append(5)
        elif eg > 0.15:
            scores.append(4)
        elif eg > 0.05:
            scores.append(3)
        elif eg > 0:
            scores.append(2)
        else:
            scores.append(1)

    if rg is not None:
        if rg > 0.20:
            scores.append(5)
        elif rg > 0.10:
            scores.append(4)
        elif rg > 0.05:
            scores.append(3)
        elif rg > 0:
            scores.append(2)
        else:
            scores.append(1)

    return round(sum(scores) / len(scores), 1) if scores else 2.5


def score_past(info: dict) -> float:
    scores = []
    roe = safe(info.get("returnOnEquity"))
    roa = safe(info.get("returnOnAssets"))

    if roe is not None:
        if roe > 0.20:
            scores.append(5)
        elif roe > 0.15:
            scores.append(4)
        elif roe > 0.10:
            scores.append(3)
        elif roe > 0.05:
            scores.append(2)
        elif roe > 0:
            scores.append(1)
        else:
            scores.append(0)

    if roa is not None:
        if roa > 0.10:
            scores.append(5)
        elif roa > 0.07:
            scores.append(4)
        elif roa > 0.04:
            scores.append(3)
        elif roa > 0.01:
            scores.append(2)
        elif roa > 0:
            scores.append(1)
        else:
            scores.append(0)

    return round(sum(scores) / len(scores), 1) if scores else 2.5


def score_health(info: dict) -> float:
    scores = []
    de = safe(info.get("debtToEquity"))
    cr = safe(info.get("currentRatio"))

    if de is not None:
        if de < 30:
            scores.append(5)
        elif de < 50:
            scores.append(4)
        elif de < 100:
            scores.append(3)
        elif de < 200:
            scores.append(2)
        else:
            scores.append(1)

    if cr is not None:
        if cr > 3:
            scores.append(5)
        elif cr > 2:
            scores.append(4)
        elif cr > 1.5:
            scores.append(3)
        elif cr > 1:
            scores.append(2)
        else:
            scores.append(1)

    return round(sum(scores) / len(scores), 1) if scores else 2.5


def score_dividends(info: dict) -> float:
    div_yield = safe(info.get("dividendYield"), 0)
    payout = safe(info.get("payoutRatio"), 0)

    if not div_yield or div_yield == 0:
        return 0.0

    scores = []
    if div_yield > 0.06:
        scores.append(5)
    elif div_yield > 0.04:
        scores.append(4)
    elif div_yield > 0.03:
        scores.append(3)
    elif div_yield > 0.02:
        scores.append(2)
    else:
        scores.append(1)

    if payout and payout > 0:
        if payout < 0.3:
            scores.append(5)
        elif payout < 0.5:
            scores.append(4)
        elif payout < 0.7:
            scores.append(3)
        elif payout < 0.9:
            scores.append(2)
        else:
            scores.append(1)

    return round(sum(scores) / len(scores), 1) if scores else 0.0


def fmt_large(val):
    if val is None:
        return None
    if abs(val) >= 1e12:
        return f"{val/1e12:.2f}T"
    if abs(val) >= 1e9:
        return f"{val/1e9:.2f}B"
    if abs(val) >= 1e6:
        return f"{val/1e6:.2f}M"
    return str(val)


@router.get("/stock/{ticker}")
async def get_stock_report(ticker: str):
    try:
        stock = yf.Ticker(ticker.upper())
        for attempt in range(3):
            try:
                info = stock.info
                break
            except Exception as e:
                if "429" in str(e) and attempt < 2:
                    time.sleep(2 ** attempt)
                else:
                    raise

        if not info or info.get("regularMarketPrice") is None and info.get("currentPrice") is None:
            raise HTTPException(status_code=404, detail=f"Ticker '{ticker}' not found")

        price = safe(info.get("currentPrice")) or safe(info.get("regularMarketPrice")) or 0
        prev_close = safe(info.get("previousClose")) or price
        change = price - prev_close
        change_pct = (change / prev_close * 100) if prev_close else 0

        v = score_value(info)
        f = score_future(info)
        p = score_past(info)
        h = score_health(info)
        d = score_dividends(info)
        overall = round((v + f + p + h + (d if d > 0 else 2.5)) / 5, 1)

        hist = yf.Ticker(ticker.upper()).history(period="1y")
        price_history = []
        if not hist.empty:
            for date, row in hist.iterrows():
                price_history.append({
                    "date": date.strftime("%Y-%m-%d"),
                    "close": round(float(row["Close"]), 2),
                    "volume": int(row["Volume"]),
                })

        return {
            "ticker": ticker.upper(),
            "name": safe(info.get("longName")) or safe(info.get("shortName")) or ticker.upper(),
            "exchange": safe(info.get("exchange"), ""),
            "currency": safe(info.get("currency"), "USD"),
            "sector": safe(info.get("sector"), "N/A"),
            "industry": safe(info.get("industry"), "N/A"),
            "description": safe(info.get("longBusinessSummary"), ""),
            "country": safe(info.get("country"), ""),
            "website": safe(info.get("website"), ""),
            "employees": safe(info.get("fullTimeEmployees")),
            "price": round(price, 2),
            "change": round(change, 2),
            "changePercent": round(change_pct, 2),
            "marketCap": safe(info.get("marketCap")),
            "marketCapFmt": fmt_large(safe(info.get("marketCap"))),
            "week52High": safe(info.get("fiftyTwoWeekHigh")),
            "week52Low": safe(info.get("fiftyTwoWeekLow")),
            "avgVolume": safe(info.get("averageVolume")),
            "scores": {
                "value": v,
                "future": f,
                "past": p,
                "health": h,
                "dividends": d,
                "overall": overall,
            },
            "valuation": {
                "pe": safe(info.get("trailingPE")),
                "forwardPE": safe(info.get("forwardPE")),
                "pb": safe(info.get("priceToBook")),
                "ps": safe(info.get("priceToSalesTrailing12Months")),
                "evEbitda": safe(info.get("enterpriseToEbitda")),
                "eps": safe(info.get("trailingEps")),
                "forwardEps": safe(info.get("forwardEps")),
                "peg": safe(info.get("pegRatio")),
            },
            "financial": {
                "revenue": safe(info.get("totalRevenue")),
                "revenueFmt": fmt_large(safe(info.get("totalRevenue"))),
                "revenueGrowth": safe(info.get("revenueGrowth")),
                "grossMargin": safe(info.get("grossMargins")),
                "operatingMargin": safe(info.get("operatingMargins")),
                "netMargin": safe(info.get("profitMargins")),
                "netIncome": safe(info.get("netIncomeToCommon")),
                "netIncomeFmt": fmt_large(safe(info.get("netIncomeToCommon"))),
                "earningsGrowth": safe(info.get("earningsGrowth")) or safe(info.get("earningsQuarterlyGrowth")),
                "roe": safe(info.get("returnOnEquity")),
                "roa": safe(info.get("returnOnAssets")),
                "freeCashFlow": safe(info.get("freeCashflow")),
                "freeCashFlowFmt": fmt_large(safe(info.get("freeCashflow"))),
            },
            "health": {
                "debtToEquity": safe(info.get("debtToEquity")),
                "currentRatio": safe(info.get("currentRatio")),
                "quickRatio": safe(info.get("quickRatio")),
                "totalCash": safe(info.get("totalCash")),
                "totalCashFmt": fmt_large(safe(info.get("totalCash"))),
                "totalDebt": safe(info.get("totalDebt")),
                "totalDebtFmt": fmt_large(safe(info.get("totalDebt"))),
            },
            "dividends": {
                "yield": safe(info.get("dividendYield")),
                "rate": safe(info.get("dividendRate")),
                "payoutRatio": safe(info.get("payoutRatio")),
                "exDate": safe(info.get("exDividendDate")),
                "fiveYearAvgYield": safe(info.get("fiveYearAvgDividendYield")),
            },
            "priceHistory": price_history,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def search_stocks(q: str):
    try:
        results = yf.Search(q, max_results=8)
        quotes = results.quotes if hasattr(results, "quotes") else []
        return [
            {
                "ticker": r.get("symbol", ""),
                "name": r.get("longname") or r.get("shortname") or r.get("symbol", ""),
                "exchange": r.get("exchange", ""),
                "type": r.get("quoteType", ""),
            }
            for r in quotes
            if r.get("quoteType") in ("EQUITY", "ETF")
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
