"""Additional coastal guides. Approximate seeds are snapped to the national OSM coastline."""

LOCATIONS = {
    "Northern Cape": [
        ["nolloth", "Port Nolloth", 16.867, -29.252],
        ["mcdougall", "McDougall’s Bay", 16.87389, -29.28],
        ["kleinzee", "Kleinzee", 17.053, -29.678],
        ["hondeklip", "Hondeklip Bay", 17.275, -30.316],
    ],
    "West Coast": [
        ["strandfontein-west", "Strandfontein · West Coast", 18.226, -31.756],
        ["dooringbaai", "Doringbaai", 18.236, -31.819],
        ["elands", "Elands Bay", 18.313, -32.311],
        ["st-helena", "Shelley Point · St Helena Bay", 17.974, -32.705],
        ["paternoster", "Paternoster", 17.887, -32.807],
        ["langebaan", "Langebaan Main Beach", 18.031, -33.09],
        ["yzerfontein", "Yzerfontein Main Beach", 18.16, -33.343],
    ],
    "Overberg": [
        ["pringle", "Pringle Bay", 18.82922, -34.34274],
        ["bettys", "Betty’s Bay Main Beach", 18.903, -34.362],
        ["kleinmond", "Kleinmond Main Beach", 19.042, -34.342],
        ["onrus", "Onrus Beach", 19.18093, -34.41929],
        ["grotto", "Grotto Beach · Hermanus", 19.28828, -34.4142],
        ["voelklip", "Voëlklip Beach", 19.282, -34.411],
        ["pearly", "Pearly Beach", 19.499, -34.666],
        ["struis", "Struisbaai Main Beach", 20.048, -34.8],
        ["arniston", "Arniston", 20.234, -34.667],
        ["koppie", "Koppie Alleen · De Hoop", 20.53925, -34.46872],
    ],
    "Eastern Cape": [
        ["storms", "Storms River Mouth", 23.898, -34.022],
        ["francis", "Cape St Francis", 24.834, -34.197],
        ["dolphin", "Dolphin Beach · Jeffreys Bay", 24.931, -34.056],
        ["supers", "Supertubes · Jeffreys Bay", 24.936, -34.036],
        ["sardinia", "Sardinia Bay", 25.49762, -34.03515],
        ["kings", "Kings Beach · Gqeberha", 25.64581, -33.96923],
        ["hobie", "Hobie Beach · Gqeberha", 25.66, -33.982],
        ["humewood", "Humewood Beach", 25.65367, -33.97882],
        ["kent", "Kariega Beach · Kenton", 26.6758, -33.6889],
        ["arthur", "Kelly’s Beach · Port Alfred", 26.886, -33.612],
        ["orient", "Orient Beach · East London", 27.91501, -33.02449],
        ["nahoon", "Nahoon Beach · East London", 27.948, -32.989],
        ["gonubie", "Gonubie Main Beach", 28.03079, -32.93374],
        ["cintsa", "Chintsa East", 28.118, -32.833],
        ["morgan", "Morgan Bay", 28.343, -32.707],
        ["kei", "Kei Mouth", 28.378, -32.68],
        ["coffee", "Coffee Bay", 29.15, -31.982],
        ["stjohns", "Second Beach · Port St Johns", 29.519, -31.643],
    ],
    "KZN · Far North": [
        ["alkantstrand", "Alkantstrand · Richards Bay", 32.105, -28.805],
        ["lucia", "St Lucia Main Beach", 32.43, -28.375],
        ["vidal", "Cape Vidal", 32.559, -28.128],
        ["sodwana", "Sodwana Bay", 32.68, -27.54],
        ["kosi", "Kosi Bay Mouth", 32.875, -26.895],
    ],
}


def national_sites():
    result = {}
    for region, rows in LOCATIONS.items():
        for key, name, lon, lat in rows:
            district, source = {
                "Northern Cape": ("Namakwa", "https://www.portnolloth.co.za/port-nolloth-tourism"),
                "West Coast": ("Western Cape", "https://www.westcoastway.co.za/"),
                "Overberg": ("Overstrand", "https://www.overstrand.gov.za/be-safe-be-responsible/"),
                "Eastern Cape": ("Sunshine Coast", "https://visiteasterncape.co.za/"),
                "KZN · Far North": ("iSimangaliso", "https://www.isimangaliso.com/"),
            }[region]
            if key == "hondeklip":
                source = "https://hondeklip.co.za/"
            if key == "kleinzee":
                source = "https://www.experiencenortherncape.com/"
            if key in ("struis", "arniston"):
                district, source = "Cape Agulhas", "https://discovercapeagulhas.co.za/"
            if key == "koppie":
                district, source = (
                    "De Hoop",
                    "https://www.capenature.co.za/reserves/de-hoop-nature-reserve",
                )
            if key == "storms":
                district, source = (
                    "Tsitsikamma",
                    "https://www.sanparks.org/parks/garden-route/camps/storms-river-mouth",
                )
            if key in ("francis", "dolphin", "supers"):
                district = "Kouga"
            if key in ("kings", "hobie", "humewood", "sardinia"):
                district, source = "Nelson Mandela Bay", "https://www.nmbt.co.za/"
            if key in ("orient", "nahoon", "gonubie"):
                district = "Buffalo City"
            if key in ("cintsa", "morgan", "kei", "coffee", "stjohns"):
                district, source = (
                    "Wild Coast",
                    "https://visiteasterncape.co.za/regions/wild-coast/",
                )
            if key == "alkantstrand":
                district, source = (
                    "Richards Bay",
                    "https://www.ecr.co.za/kzn-travel/what-see/enjoy-picnic-view-alkantstrand-beach/",
                )
            s = result["za-" + key] = dict(
                name=name,
                lon=lon,
                lat=lat,
                district=district,
                region=region,
                coast=region,
                wc=[],
                source=source,
            )
            if key == "kings":
                s["kite"] = "https://www.unplug-kitesurf.com/spots/kings-beach-south-africa"
            if key == "langebaan":
                s["kite"] = "https://capesports.co.za/kitesurfing/"
    return result
