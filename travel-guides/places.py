"""Locations block for a guide: big interactive map + category filter + place cards.

Data:  _src/<slug>/locations.json  [{key,name,pt,q,ll,day,kid,cats,short,full,history}]
       _src/<slug>/gallery.json    {key: [{url,page,author,license}, ...]}  (_tools/commons_gallery.py)
       _src/<slug>/map.json        day colours + bases/airport (shared with the SVG route map)
Usage in content.html: {{PLACES}}
Client side: assets/places.js (Leaflet map, filter, slider).
"""
import html
import json
from urllib.parse import quote

CATS = {
    "history":   ("Історичне місце", "#b7791f"),
    "faith":     ("Біблійне / святе місце", "#364fc7"),
    "view":      ("Красивий вид", "#0e7490"),
    "adventure": ("Цікава пригода", "#e8590c"),
    "food":      ("Гастрономія", "#c2255c"),
    "xmas":      ("Різдвяний ярмарок", "#c92a2a"),
    "dive":      ("Дайвінг / снорклінг", "#1864ab"),
    "spa":       ("Спа / сауна / термальні ванни", "#d9480f"),
    "photo":     ("Інста-місце", "#e64980"),
    "drone":     ("Для зйомки дроном", "#7048e8"),
    "hike":      ("Hiking", "#8a5a2b"),
}

LEVELS = {"easy": ("Легкий", "#2f9e44"), "medium": ("Середній", "#e67700"), "hard": ("Складний", "#e03131")}

# Custom category icons as an SVG sprite (24x24, stroke-based, currentColor).
ICON_SPRITE = """<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="ic-history" viewBox="0 0 24 24"><path d="M3 9.5 12 4l9 5.5M4.5 10h15M6 10v8M10 10v8M14 10v8M18 10v8M3.5 20.5h17M4.5 18h15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="ic-view" viewBox="0 0 24 24"><circle cx="17" cy="6.5" r="2.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 19.5 9 9.5l3.6 5.4 2.2-3 6.7 7.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m7.4 12 1.6 1.4 1.5-1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="ic-adventure" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="1" fill="currentColor"/></symbol>
 <symbol id="ic-faith" viewBox="0 0 24 24"><path d="M12 2.8v18.4M7 8.2h10M8.5 21.2h7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M4.2 5.6 5.8 6.4M19.8 5.6l-1.6.8M4.6 11.4l1.6-.4M19.4 11.4l-1.6-.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></symbol>
 <symbol id="ic-xmas" viewBox="0 0 24 24"><path d="M12 2.6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z" fill="currentColor"/><path d="M12 8.6 7.6 13.4h2.6L6.4 18h11.2l-3.8-4.6h2.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 18v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="10" cy="15.6" r=".9" fill="currentColor"/><circle cx="13.8" cy="12.4" r=".8" fill="currentColor"/></symbol>
 <symbol id="ic-food" viewBox="0 0 24 24"><path d="M6 3v6.5a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M8 3v18M17.5 21V3c-2.3 1.2-3.5 3.6-3.5 6.8V13h3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="ic-photo" viewBox="0 0 24 24"><path d="M3.5 8.5A1.5 1.5 0 0 1 5 7h2.6l1.6-2.5h5.6L16.4 7H19a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.4" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
 <symbol id="ic-hike" viewBox="0 0 24 24"><path d="M7 3.5h5l.6 6.2 4.9 2.4c1.6.8 2.5 2 2.5 3.6V18H4.5l1-6.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M4.5 18v2.5H20V18M12.6 9.7l-2 1.3M14.6 10.7l-1.8 1.4M4.6 14h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
 <symbol id="ic-drone" viewBox="0 0 24 24"><rect x="9" y="9.5" width="6" height="5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 10 6.2 7.2M15 10l2.8-2.8M9 14l-2.8 2.8M15 14l2.8 2.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><ellipse cx="5.5" cy="6.5" rx="3" ry="1.1" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="18.5" cy="6.5" rx="3" ry="1.1" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="5.5" cy="17.5" rx="3" ry="1.1" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="18.5" cy="17.5" rx="3" ry="1.1" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="16.6" r=".9" fill="currentColor"/></symbol>
 <symbol id="ic-dive" viewBox="0 0 24 24"><path d="M3.5 9.5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.2l-1.3-1.6-1.3 1.6H5.5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M19.5 4v9.5a3 3 0 0 1-3 3h-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="19" r="1.3" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="11.5" cy="20.5" r=".9" fill="none" stroke="currentColor" stroke-width="1.3"/></symbol>
 <symbol id="ic-spa" viewBox="0 0 24 24"><path d="M8 11c-1.6-1.8 1.6-2.8 0-5M12 11c-1.6-1.8 1.6-2.8 0-5M16 11c-1.6-1.8 1.6-2.8 0-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M3.5 14.5q4.25 3 8.5 0t8.5 0M3.5 18.5q4.25 3 8.5 0t8.5 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
</svg>"""

KID = {"ok": ("ok", "👶 ок з малюком"), "mid": ("mid", "👶 з переноскою"), "no": ("no", "👶 не з малюком")}


def wm_size(url: str, width: int) -> str:
    """Smaller Wikimedia thumbnail of the same file (standard widths: 330, 500, 960, 1280)."""
    return url.replace("/1280px-", f"/{width}px-") if url else url


def icon(cat: str, size: int = 18) -> str:
    return (f'<svg class="cat-ic" width="{size}" height="{size}" style="color:{CATS[cat][1]}" '
            f'aria-hidden="true"><use href="#ic-{cat}"/></svg>')


def cat_chip(cat: str) -> str:
    label, color = CATS[cat]
    return (f'<span class="cat-chip" style="--cc:{color}" title="{label}">'
            f'{icon(cat, 16)}<span>{label}</span></span>')


def cats_legend() -> str:
    return '<div class="cat-legend">' + "".join(cat_chip(c) for c in CATS) + "</div>"


def gm_link(q: str) -> str:
    return "https://www.google.com/maps/search/?api=1&query=" + quote(q)


def slider(key: str, photos: list) -> str:
    if not photos:
        return ""
    slides = []
    for i, p in enumerate(photos):
        credit = f'{p["author"]}, {p["license"]}'
        slides.append(
            f'<figure class="slide"><img src="{html.escape(p["url"])}" alt="" loading="lazy" '
            f'referrerpolicy="no-referrer" decoding="async">'
            f'<figcaption><a href="{html.escape(p["page"])}" target="_blank" rel="noopener">'
            f'📷 {html.escape(credit)}</a></figcaption></figure>')
    return (f'<div class="slider" data-slider>'
            f'<div class="slides">{"".join(slides)}</div>'
            f'<button type="button" class="sl-btn prev" aria-label="Попереднє фото">‹</button>'
            f'<button type="button" class="sl-btn next" aria-label="Наступне фото">›</button>'
            f'<div class="sl-count"><span class="sl-i">1</span> / {len(photos)}</div>'
            f'</div>')


def short_label(loc: dict) -> str:
    return loc.get("label") or loc["name"].split(":")[0].split(" — ")[0].split(" і ")[0]


def fmt_drive(km: int, mins: int) -> str:
    h, m = divmod(int(round(mins / 5.0) * 5), 60)
    t = f"{h} год {m:02d} хв" if h else f"{m} хв"
    return f"≈ {km} км · ≈ {t} за кермом"


TRANSIT = {"train": "🚆 Потяг", "metro": "🚇 Метро / RER", "bus": "🚌 Автобус", "taxi": "🚕 Таксі", "walk": "🚶 Пішки", "flight": "✈️ Переліт", "ferry": "⛴ Пором", "cable": "🚡 Канатна дорога", "tram": "🚋 Трамвай / метро"}


def is_transit_day(stops: list) -> bool:
    return any(s.startswith("~") and s != "~" for s in stops)


def gmaps_dir(stops: list, q_of) -> str:
    """Google Maps link for a day: driving (stops after a ferry leg '~' are left out), or public
    transport from the first to the last stop when the day has '~train'/'~bus' hops."""
    if is_transit_day(stops):
        qs = [q_of(s) for s in stops if not s.startswith("~")]
        # a loop day (base -> ... -> base): Maps transit has no waypoints, so aim at the last real stop
        qs = qs if qs[-1] != qs[0] else [qs[0]] + [q for q in qs if q != qs[0]][-1:] or qs
        return ("https://www.google.com/maps/dir/?api=1&travelmode=transit"
                f"&origin={quote(qs[0])}&destination={quote(qs[-1])}")
    if "~" in stops:
        stops = stops[:stops.index("~")]
    qs = [q_of(s) for s in stops]
    url = ("https://www.google.com/maps/dir/?api=1&travelmode=driving"
           f"&origin={quote(qs[0])}&destination={quote(qs[-1])}")
    if len(qs) > 2:
        url += "&waypoints=" + quote("|".join(qs[1:-1]))
    return url


def plan_model(plans: dict, routes: dict, locs: dict) -> dict:
    """Per plan: route order of locations, day of each location, enriched days."""
    colors = plans["colors"]
    pts = plans["points"]

    def q_of(s):
        return pts[s]["q"] if s.startswith("@") else locs[s]["q"]

    model = {}
    for pid, plan in plans["plans"].items():
        order, day_of, days = [], {}, []
        for n, day in enumerate(plan["days"], 1):
            for s in day["stops"]:
                if s in locs and s not in day_of:
                    day_of[s] = n
                    order.append(s)
            r = routes.get(pid, [{}] * len(plan["days"]))[n - 1] if routes else {}
            days.append({
                "n": n, "title": day["title"], "note": day.get("note", ""), "color": colors[n - 1],
                "stops": [s for s in day["stops"] if not s.startswith("~")],
                "loc_stops": [s for s in day["stops"] if s in locs],
                "points": sorted({s for s in day["stops"] if s.startswith("@") and not s.startswith("@via")}),
                "km": r.get("km"), "min": r.get("min"),
                "legs": r.get("legs", []), "ferry": r.get("ferry", []), "transit": r.get("transit", []),
                "move": day.get("move", ""), "by_transit": is_transit_day(day["stops"]),
                "gmaps": gmaps_dir(day["stops"], q_of), "anchor": day.get("anchor") or f"p{pid}-day{n}",
                "raw_stops": day["stops"], "food": day.get("food", ""), "rainy": day.get("rainy", ""),
                "summer": day.get("summer", ""),
            })
        model[pid] = {"label": plan["label"], "nights": plan["nights"], "bases": plan["bases"],
                      "intro": plan["intro"], "order": order, "dayOf": day_of, "days": days}
    return model


def render_days_switch(model: dict, default: str, label: str = "Тривалість:") -> str:
    btns = "".join(
        f'<button type="button" class="seg-btn{" is-on" if pid == default else ""}" data-plan="{pid}" '
        f'aria-pressed="{"true" if pid == default else "false"}">{p["label"]}</button>'
        for pid, p in model.items())
    return (f'<div class="days-switch"><div class="seg seg-days" role="group" aria-label="Варіант поїздки">'
            f'<span class="seg-label">{label}</span>{btns}</div></div>')


def render_day_plans(model: dict, locs: dict, gallery: dict, points: dict, default: str, skip=(),
                     labels: dict = None) -> str:
    labels = {"food": "🍽 Де поїсти:", "rainy": "☔ Якщо дощ:", "summer": "🌞 Влітку замість цього:", **(labels or {})}
    """Detailed day cards for every plan except `skip` (that one is hand-written in content.html)."""
    out = []
    for pid, p in model.items():
        if pid in skip:
            continue
        num = {k: i for i, k in enumerate(p["order"], 1)}
        days = []
        for d in p["days"]:
            stops = []
            for s_ in d["raw_stops"]:
                if s_ == "~":
                    stops.append('<li class="pt"><span class="s-title">⛴ Пором Porto Santo Line</span>'
                                 '<p class="drive">≈ 2,5 год морем; авто лишається у Фуншалі.</p></li>')
                    continue
                if s_.startswith("~"):
                    stops.append(f'<li class="pt"><span class="s-title">{TRANSIT.get(s_[1:], s_[1:])}</span></li>')
                    continue
                if s_.startswith("@via"):
                    continue  # shape point of a train line
                if s_.startswith("@"):
                    ico = ("✈️" if s_.startswith("@airport") else "⛴" if s_.startswith("@port")
                           else "🚉" if s_.startswith("@station") else "🛏")
                    stops.append(f'<li class="pt"><span class="s-title">{ico} {html.escape(points[s_]["name"])}</span></li>')
                    continue
                loc = locs[s_]
                kid_cls, kid_txt = KID[loc["kid"]]
                ph = (gallery.get(s_) or [None])[0]
                fig = ""
                if ph:
                    fig = (f'<figure class="photo sm"><img src="{html.escape(wm_size(ph["url"], 960))}" alt="{html.escape(loc["name"])}" '
                           f'loading="lazy" referrerpolicy="no-referrer"><figcaption><a href="{html.escape(ph["page"])}" '
                           f'target="_blank" rel="noopener">📷 {html.escape(ph["author"])}, {html.escape(ph["license"])}</a>'
                           f'</figcaption></figure>')
                stops.append(f"""
        <li><span class="t" style="color:{d['color']}">зупинка {num[s_]}</span> · <span class="s-title">{html.escape(loc['name'])}</span>
          <span class="kid {kid_cls}">{kid_txt}</span>
          <a class="gm" href="{html.escape(gm_link(loc['q']))}" target="_blank" rel="noopener">📍 Google Maps</a>
          <p>{loc['short']}</p>{fig}
          <p><a class="to-card" href="#place-{s_}">Детальніше про локацію, історія й фото ↑</a></p></li>""")
            drive = fmt_drive(d["km"], d["min"]) if d["km"] else ""
            if d["move"]:
                drive = html.escape(d["move"]) + (" · " + drive if drive else "")
            extra = ""
            if d["note"]:
                extra += f'<p class="day-note">💡 {d["note"]}</p>'
            if d["food"]:
                extra += f'<div class="food"><b>{labels["food"]}</b> {d["food"]}</div>'
            if d["rainy"]:
                extra += f'<div class="rainy"><b>{labels["rainy"]}</b> {d["rainy"]}</div>'
            if d["summer"]:
                extra += f'<div class="summer"><b>{labels["summer"]}</b> {d["summer"]}</div>'

            days.append(f"""
  <div class="day" id="{d['anchor']}">
    <div class="day-head"><span class="day-num" style="background:{d['color']}">{d['n']}</span><span class="day-title">{html.escape(d['title'])}</span><span class="day-meta">{drive}</span></div>
    <p><a class="gm route" href="{html.escape(d['gmaps'])}" target="_blank" rel="noopener">{'🚆' if d['by_transit'] else '🚗'} Маршрут дня {d['n']} у Google Maps</a></p>
    <ol class="stops">{''.join(stops)}
    </ol>
    {extra}
  </div>""")
        hidden = "" if pid == default else " hidden"
        out.append(f'<div class="days-plan" data-plan="{pid}"{hidden}>\n'
                   f'  <p class="plan-summary"><b>{p["label"]} · {p["nights"]}</b> · {html.escape(p["bases"])}<br>'
                   f'<span>{html.escape(p["intro"])}</span></p>{"".join(days)}\n</div>')
    return "\n".join(out)


def render_itinerary(pid: str, p: dict, locs: dict, num: dict, active: bool) -> str:
    rows = []
    for d in p["days"]:
        chips = "".join(
            f'<span class="it-stop"><b style="background:{d["color"]}">{num[s]}</b>{html.escape(short_label(locs[s]))}</span>'
            for s in d["loc_stops"])
        drive = fmt_drive(d["km"], d["min"]) if d["km"] else ""
        if d["move"]:
            drive = html.escape(d["move"]) + (" · " + drive if drive else "")
        more = f'<a class="it-more" href="#{d["anchor"]}">Детально про день ↓</a>'
        rows.append(f"""
  <li class="it-day" data-day="{d['n']}" style="--dc:{d['color']}">
    <button type="button" class="it-head" aria-pressed="false" title="Показати день на карті">
      <span class="it-n">{d['n']}</span><span class="it-title">День {d['n']} · {html.escape(d['title'])}</span>
      <span class="it-drive">{drive}{' · ⛴ пором' if d['ferry'] else ''}</span>
    </button>
    <div class="it-stops">{chips}</div>
    {f'<p class="it-note">{d["note"]}</p>' if d['note'] else ''}
    <div class="it-links"><a class="gm route" href="{html.escape(d['gmaps'])}" target="_blank" rel="noopener">{'🚆' if d['by_transit'] else '🚗'} Маршрут дня в Google Maps</a>{more}</div>
  </li>""")
    hidden = "" if active else " hidden"
    return f'<ol class="itinerary" data-plan="{pid}"{hidden}>{"".join(rows)}\n</ol>'


def level_badge(level: str) -> str:
    label, color = LEVELS[level]
    return f'<span class="lvl-badge" style="--lc:{color}">{label}</span>'


def _dist(a, b):
    import math
    dy = (a[0] - b[0]) * 111_000
    dx = (a[1] - b[1]) * 111_000 * math.cos(math.radians(a[0]))
    return math.hypot(dx, dy)


def hike_model(hikes: list, trails: dict) -> list:
    """Number hikes 1..N in file order; start = trail end nearest the trailhead hint,
    end (finish) = the trail end farthest from the start."""
    out = []
    for n, h in enumerate(hikes, 1):
        t = trails.get(h["key"], {})
        lines = t.get("lines", [])
        start = t.get("head", h["start"])
        ends = [l[0] for l in lines] + [l[-1] for l in lines]
        end = max(ends, key=lambda p: _dist(p, start)) if ends else start
        out.append(dict(h, n=n, start_ll=start, end_ll=end, lines=lines))
    return out


def ll_link(ll) -> str:
    return f"https://www.google.com/maps/search/?api=1&query={ll[0]:.5f},{ll[1]:.5f}"


def render_hikes(hikes: list, gallery: dict, locs: dict) -> str:
    cards = []
    for h in hikes:
        photos = gallery.get("hike-" + h["key"], [])
        thumb = wm_size(photos[0]["url"], 500) if photos else ""
        color = LEVELS[h["level"]][1]
        kid_cls, kid_txt = KID[h["kid"]]
        near = (f'<span class="near">поруч з локацією туру: <b>{html.escape(short_label(locs[h["tour"]]))}</b></span>'
                if h.get("tour") else "")
        cards.append(f"""
<article class="place hike" id="hike-{h['key']}" data-hike="{h['key']}" data-level="{h['level']}">
  <div class="place-top">
    <div class="place-thumb">{f'<img class="thumb-img" src="{html.escape(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' if thumb else ''}
      <span class="place-n" style="background:{color}">{h['n']}</span>
    </div>
    <div class="place-body">
      <div class="place-head">
        <h3>{html.escape(h['ua'])}</h3>
        <span class="place-pt">{html.escape(h['ref'])} · {html.escape(h['name'])}</span>
      </div>
      <div class="place-cats">{level_badge(h['level'])}{cat_chip('hike')}</div>
      <p class="place-short">{h['short']}</p>
      <ul class="hike-stats">
        <li title="Довжина">📏 {html.escape(h['dist'])}</li>
        <li title="Час">⏱ {html.escape(h['time'])}</li>
        <li title="Набір висоти">⛰ {html.escape(h['gain'])}</li>
        <li title="Вартість">🎟 {html.escape(h['fee'])}</li>
      </ul>
      <div class="place-meta">
        <span class="kid {kid_cls}">{kid_txt}</span>
        <a class="gm" href="{html.escape(ll_link(h['start_ll']))}" target="_blank" rel="noopener">▶ Старт</a>
        <a class="gm" href="{html.escape(ll_link(h['end_ll']))}" target="_blank" rel="noopener">🏁 Фініш</a>
        {near}
      </div>
    </div>
  </div>
  <details class="place-more">
    <summary><span>Детальніше: що очікувати, історія{', ' + str(len(photos)) + ' фото' if photos else ''}</span></summary>
    <div class="place-full">
      {slider('hike-' + h['key'], photos)}
      <div class="place-text">
        <h4>🥾 Що очікувати</h4>{h['full']}
        <h4>📜 Історія</h4>{h['history']}
      </div>
    </div>
  </details>
</article>""")
    return f"""
<div class="hikes hike-only" hidden>
  <h3 class="it-h">🥾 Hiking: {len(hikes)} найкращих стежок</h3>
  <p class="hikes-intro">Окремо від плану туру: для дня, коли малюк з бабусею, для одного з дорослих або для наступної поїздки. Номер на карті — старт стежки, 🏁 — фініш. Рівень — наша оцінка для сім'ї, траси — з OpenStreetMap.</p>
  <div class="places hikes-list">{''.join(cards)}
  </div>
  <div class="callout warn"><div class="ic">🎟</div><div class="body"><span class="tag">Бронювання</span><br>Усі маршрути PR — тільки зі слотом на <a href="https://simplifica.madeira.gov.pt" target="_blank" rel="noopener">simplifica.madeira.gov.pt</a> (на сьогодні/завтра), діти до 12 — безкоштовно, але вписати. Після пожеж і зливи маршрути тимчасово закривають — статус там же.</div></div>
</div>"""


def shot_link(loc: dict) -> str:
    sh = loc.get("shot")
    if not sh:
        return ""
    return f'<a class="gm shot" href="{html.escape(ll_link(sh["ll"]))}" target="_blank" rel="noopener">📸 Точка для фото</a>'


def shot_block(loc: dict) -> str:
    sh = loc.get("shot")
    if not sh:
        return ""
    rows = [f'<p><b>Звідки:</b> {sh["where"]}</p>']
    if sh.get("time"):
        rows.append(f'<p><b>Коли:</b> {sh["time"]}</p>')
    if sh.get("tip"):
        rows.append(f'<p><b>Порада:</b> {sh["tip"]}</p>')
    return f'<div class="shot-box"><h4>📸 Інста-кадр</h4>{"".join(rows)}<p>{shot_link(loc)}</p></div>'


YT_CHANNEL = "https://www.youtube.com/@ThreeDaysAway"


def yt_player(v: dict) -> str:
    """Lite YouTube player: a thumbnail with a play button; assets/places.js swaps in the iframe on click,
    so no YouTube scripts or cookies load until the reader actually presses play."""
    vid, title = html.escape(v["id"]), html.escape(v.get("title", ""))
    place = f'<span class="yt-place">{html.escape(v["place"])}</span>' if v.get("place") else ""
    return (f'<figure class="yt" data-yt="{vid}">'
            f'<button type="button" class="yt-play" aria-label="Відтворити: {title}">'
            f'<img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">'
            f'<span class="yt-btn" aria-hidden="true"></span></button>'
            f'<figcaption>{place}<span class="yt-t">{title}</span>'
            f'<a href="https://www.youtube.com/watch?v={vid}" target="_blank" rel="noopener">YouTube ↗</a></figcaption></figure>')


def video_block(videos: list) -> str:
    if not videos:
        return ""
    return (f'<div class="yt-box"><h4>🎬 Відео з нашого каналу</h4>'
            f'<div class="yt-grid">{"".join(yt_player(v) for v in videos)}</div></div>')


def region_videos_block(region: dict) -> str:
    """Videos from the channel shot in the guide's region but not at one of its locations: a list under the map."""
    if not region or not region.get("videos"):
        return ""
    note = f'<p class="section-desc">{region["note"]}</p>' if region.get("note") else ""
    return (f'<section class="yt-region tour-only"><h3 class="places-h">🎬 {html.escape(region.get("title", "Цей регіон на нашому YouTube-каналі"))}</h3>{note}'
            f'<div class="yt-grid yt-grid-wide">{"".join(yt_player(v) for v in region["videos"])}</div>'
            f'<p class="yt-channel"><a href="{YT_CHANNEL}" target="_blank" rel="noopener">▶ Канал Three Days Away на YouTube ↗</a></p></section>')


def render_places(locs_list: list, gallery: dict, plans: dict, routes: dict,
                  hikes: list = None, trails: dict = None, region: dict = None) -> str:
    locs = {l["key"]: l for l in locs_list}
    model = plan_model(plans, routes, locs)
    hk = hike_model(hikes or [], trails or {})
    default = plans["default"]
    dp = model[default]
    # numbers follow the route order of the selected plan; server renders the default plan
    num_default = {k: i for i, k in enumerate(dp["order"], 1)}
    cards = []
    ordered = dp["order"] + [k for k in locs if k not in dp["dayOf"]]
    for key in ordered:
        loc = locs[key]
        photos = gallery.get(key, [])
        thumb = wm_size(photos[0]["url"], 500) if photos else ""
        kid_cls, kid_txt = KID[loc["kid"]]
        cats = "".join(cat_chip(c) for c in loc["cats"])
        day = dp["dayOf"].get(key)
        color = dp["days"][day - 1]["color"] if day else "#888"
        hidden = "" if day else " hidden"
        cards.append(f"""
<article class="place" id="place-{key}" data-key="{key}" data-cats="{' '.join(loc['cats'])}"{hidden}>
  <div class="place-top">
    <div class="place-thumb">{f'<img class="thumb-img" src="{html.escape(thumb)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' if thumb else ''}
      <span class="place-n" style="background:{color}">{num_default.get(key, '')}</span>
    </div>
    <div class="place-body">
      <div class="place-head">
        <h3>{html.escape(loc['name'])}</h3>
        <span class="place-pt">{html.escape(loc['pt'])}</span>
      </div>
      <div class="place-cats">{cats}</div>
      <p class="place-short">{loc['short']}</p>
      <div class="place-meta">
        <span class="day-chip" style="--dc:{color}">{f'День {day}' if day else ''}</span>
        <span class="kid {kid_cls}">{kid_txt}</span>
        <a class="gm" href="{html.escape(gm_link(loc['q']))}" target="_blank" rel="noopener">📍 Google Maps</a>{shot_link(loc)}{f'<button type="button" class="gm yt-chip" data-open-video>🎬 Відео з каналу</button>' if loc.get('videos') else ''}
      </div>
    </div>
  </div>
  <details class="place-more">
    <summary><span>Детальніше: опис, історія{', ' + str(len(photos)) + ' фото' if photos else ''}{', відео' if loc.get('videos') else ''}</span></summary>
    <div class="place-full">
      {slider(key, photos)}
      <div class="place-text">
        <h4>🧭 Що робити</h4>{loc['full']}
        {shot_block(loc)}
        {video_block(loc.get('videos'))}
        <h4>📜 Історія</h4>{loc['history']}
      </div>
    </div>
  </details>
</article>""")

    itineraries, summaries = [], []
    for pid, p in model.items():
        num = {k: i for i, k in enumerate(p["order"], 1)}
        itineraries.append(render_itinerary(pid, p, locs, num, pid == default))
        hidden = "" if pid == default else " hidden"
        summaries.append(
            f'<p class="plan-summary" data-plan="{pid}"{hidden}><b>{p["label"]} · {p["nights"]}</b> · '
            f'{html.escape(p["bases"])} · {len(p["order"])} локацій<br><span>{html.escape(p["intro"])}</span></p>')

    data = {
        "places": {k: {"name": l["name"], "label": short_label(l), "ll": l["ll"], "cats": l["cats"],
                       "short": l["short"], "thumb": wm_size((gallery.get(k) or [{"url": ""}])[0]["url"], 500),
                       **({"shot": {"ll": l["shot"]["ll"], "where": l["shot"]["where"]}} if l.get("shot") else {})}
                   for k, l in locs.items()},
        "points": plans["points"],
        "plans": {pid: {"order": p["order"], "dayOf": p["dayOf"],
                        "days": [{k: d[k] for k in ("n", "title", "color", "legs", "ferry", "transit", "points")}
                                 for d in p["days"]]}
                  for pid, p in model.items()},
        "default": default,
        "ferryLabel": plans.get("ferry_label", "⛴ Пором"),
        "transitLabels": TRANSIT,
        "cats": {k: {"label": v[0], "color": v[1]} for k, v in CATS.items()},
        "hikes": {h["key"]: {"n": h["n"], "ref": h["ref"], "name": h["ua"], "label": h.get("label", h["ua"]),
                             "level": h["level"], "levelLabel": LEVELS[h["level"]][0], "color": LEVELS[h["level"]][1],
                             "short": h["short"], "dist": h["dist"], "time": h["time"],
                             "thumb": wm_size((gallery.get("hike-" + h["key"]) or [{"url": ""}])[0]["url"], 500),
                             "start": h["start_ll"], "end": h["end_ll"], "lines": h["lines"]}
                  for h in hk},
    }
    plan_btns = "".join(
        f'<button type="button" class="seg-btn{" is-on" if pid == default else ""}" data-plan="{pid}" '
        f'aria-pressed="{"true" if pid == default else "false"}">{p["label"]}</button>'
        for pid, p in model.items())
    lvl_btns = (f'<button type="button" class="lf-btn is-on" data-level="all">Усі <b>{len(hk)}</b></button>' + "".join(
        f'<button type="button" class="lf-btn" data-level="{lv}" style="--lc:{col}"><i></i>{lab} '
        f'<b>{sum(h["level"] == lv for h in hk)}</b></button>' for lv, (lab, col) in LEVELS.items()))
    filters = [f'<button type="button" class="cf-btn is-on" data-cat="all">Усі <b class="cf-n"></b></button>']
    used = {c for l in locs.values() for c in l["cats"]}
    for c, (label, color) in CATS.items():
        if c == "hike" or c not in used:   # e.g. "food" only where a guide tags places with it
            continue
        filters.append(f'<button type="button" class="cf-btn" data-cat="{c}" style="--cc:{color}">'
                       f'{icon(c, 16)} {label} <b class="cf-n"></b></button>')
    # a long, thin route (a coastline) wastes space in a tall map: plans.json can set "map_height"
    map_style = f' style="--map-h:{int(plans["map_height"])}px"' if plans.get("map_height") else ""
    return f"""
<div class="map-controls">
  <div class="seg" role="group" aria-label="Що показати на карті">
    <button type="button" class="seg-btn is-on" data-mode="places" aria-pressed="true">📍 Локації</button>
    <button type="button" class="seg-btn" data-mode="route" aria-pressed="false">🛣 Маршрут по днях</button>
    {f'<button type="button" class="seg-btn seg-hike" data-mode="hike" aria-pressed="false"><svg class="cat-ic" width="17" height="17" aria-hidden="true"><use href="#ic-hike"/></svg> Hiking</button>' if hk else ''}
  </div>
  <div class="seg seg-plan" role="group" aria-label="Варіант поїздки">
    <span class="seg-label">{plans.get("switch_label", "Тривалість:")}</span>{plan_btns}
  </div>
</div>
{''.join(summaries)}
<div class="cat-filter tour-only" role="group" aria-label="Фільтр за категорією">{''.join(filters)}</div>
<div class="lvl-filter hike-only" role="group" aria-label="Фільтр за складністю" hidden>{lvl_btns}</div>
<div class="bigmap-wrap">
  <div id="bigmap" class="bigmap" role="region" aria-label="Карта локацій і маршрутів"{map_style}></div>
  <button type="button" class="map-full" aria-pressed="false" title="Карта на весь екран (Esc — вийти)"><span class="mf-on">⛶ На весь екран</span><span class="mf-off">✕ Згорнути</span></button>
  <noscript><p class="muted">Для інтерактивної карти увімкніть JavaScript.</p></noscript>
</div>
<div class="day-legend" aria-hidden="true"></div>
<div class="itineraries" hidden>
  <h3 class="it-h">🗓 План по днях</h3>
  {''.join(itineraries)}
  <p class="muted it-foot">Час за кермом — оцінка роутера OSRM; з малюком додавайте ~30%. Натисніть на день, щоб виділити його на карті.</p>
</div>
{render_hikes(hk, gallery, locs) if hk else ''}
{region_videos_block(region)}
<h3 class="places-h tour-only">📍 Локації маршруту</h3>
<div class="places tour-list tour-only">{''.join(cards)}
</div>
<script type="application/json" id="places-data">{json.dumps(data, ensure_ascii=False, separators=(',', ':'))}</script>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" crossorigin="">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" crossorigin="" defer></script>
<script src="assets/places.js" defer></script>
"""
