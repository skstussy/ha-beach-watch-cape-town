"""Dated guide information. Never use a mapped facility to infer staffing."""

import json
from pathlib import Path

BLUE_FLAG = "https://docs.google.com/document/d/1hJkTXKYFZsQb9pGfWf5AfGZKzmpRTWTB/edit"
FULL = set(
    """gordons-bay-bikini-beach camps-bay-central clifton-fourth-beach fish-hoek-beach
llandudno melkbosstrand muizenberg-surfers-corner silwerstroomstrand
za-grotto za-kleinmond za-onrus gr-stilbaai gr-witsand za-geo-999286
gr-herolds gr-victoria gr-wilderness gr-valley gr-lookout
za-dolphin za-francis za-hobie za-humewood za-kings za-kent za-arthur
kzn-trafalgar kzn-st-michaels kzn-pennington za-geo-1020698 kzn-salt-rock kzn-thompson kzn-willard""".split()
)
PILOT = set(
    """big-bay strand-lifesaving-club strandfontein-beach za-osm-n589028388
kzn-edward kzn-umtentweni za-osm-n9073668920 kzn-ramsgate kzn-scottburgh
za-gonubie za-mcdougall""".split()
)

NSRI = "https://www.nsri.org.za/2026/12/nsri-lifeguards-on-duty-at-knysna-and-sedgefield-beaches-as-the-holiday-season-begins/"
UMDONI = "https://iol.co.za/sunday-tribune/news/2026-10-30-ethekwini-and-umdoni-beaches-ready-for-festive-season-visitors/"
DURBAN = "https://beachwater.durban.gov.za/"
KNYSNA = {"gr-buffalo": (1, 9), "gr-brenton": (1, 9), "gr-myoli": (2, 10), "za-geo-950810": (5, 10)}


def visitor_information(sites):
    """Keep listed amenities separate from exact pins and operating windows."""
    data = json.loads(Path(__file__).with_name("visitor_info.json").read_text("utf8"))
    for listing in data["listings"]:
        url = data["sources"][listing["source"]]
        for key in listing["beaches"]:
            if key not in sites:
                continue
            site = sites[key]
            for feature, text in listing.items():
                if feature in ("source", "beaches", "window", "checked"):
                    continue
                if feature == "service":
                    # Reported days or hours alone cannot qualify a swimming slot.
                    if "window" in listing:
                        site.update(patrol_window=listing["window"], roster=text, roster_url=url)
                    else:
                        site.update(service=text, patrol_link=url)
                else:
                    item = {"text": text, "url": url}
                    if listing.get("checked"):
                        item["checked"] = listing["checked"]
                    site.setdefault("visitor", {})[feature] = item


def enrich(sites, facilities):
    for key, site in sites.items():
        extra = facilities.get(key, {})
        if extra:
            site["nearby"] = extra
        wc = extra.get("toilets")
        if wc and not site["wc"]:
            site["wc"] = [[wc["metres"], wc["name"], wc["lat"], wc["lon"]]]
        if key in FULL | PILOT:
            site["award"] = "Full award" if key in FULL else "Pilot site"
            site["award_url"] = BLUE_FLAG
        if key in ("za-grotto", "za-kleinmond", "za-onrus", "za-hobie", "za-humewood", "za-kings"):
            site["award_note"] = "A delayed start was reported. Check the flag on site."
        if key == "za-osm-n589028388":
            site["district"] = "George"
            site["roster"] = sites["gr-wilderness"]["roster"]
            site["roster_url"] = sites["gr-wilderness"]["source"]
        if key in KNYSNA:
            start, hour = KNYSNA[key]
            site["roster"] = f"{start} Dec 2026 – 31 Jan 2027 · {hour:02d}:00–18:00"
            site["patrol_window"] = [f"2026-12-{start:02d}", "2027-01-31", hour, 18]
            site["roster_url"] = NSRI
        elif key in ("kzn-scottburgh", "kzn-pennington"):
            site["roster"] = (
                "Daily service reported for summer 2026/27. Check today's hours at the beach."
            )
            site["roster_url"] = UMDONI
        elif site.get("district") == "eThekwini":
            site["patrol_link"] = DURBAN
        elif key in ("kzn-willard", "kzn-thompson", "kzn-salt-rock"):
            site["patrol_link"] = (
                "https://www.citizen.co.za/north-coast-courier/news-headlines/local-municipal-news/2026/12/18/kwadukuza-appoints-60-additional-lifeguards-for-festive-season/"
            )
            site["patrol_note"] = "KwaDukuza summer patrols · Check this beach locally"
        elif key in ("za-hobie", "za-kings", "za-humewood"):
            site["patrol_link"] = "https://www.nmbt.co.za/coastal__beaches_port_elizabeth.html"
    visitor_information(sites)
