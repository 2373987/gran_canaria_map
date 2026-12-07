import folium
from folium.plugins import Fullscreen
from folium.features import DivIcon
from branca.element import Element
from urllib.parse import quote_plus
from pathlib import Path

# ==========================================
# GRAN CANARIA INTERACTIVE HOLIDAY MAP
# 18 - 24 December 2026
# ==========================================

# Create the main map
holiday_map = folium.Map(
    location=[27.96, -15.60],
    zoom_start=10,
    min_zoom=9,
    max_zoom=19,
    tiles=None,
    zoom_control=True,
    control_scale=True,
    prefer_canvas=True
)

# Base map
# Base map
folium.TileLayer(
    tiles="https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attr="&copy; OpenStreetMap contributors",
    name="Island Map",
    max_zoom=19
).add_to(holiday_map)

# ==========================================
# CUSTOM DESIGN AND STYLING
# ==========================================

css = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Nunito:wght@400;600;700&display=swap');

html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #07152e;
    font-family: 'Nunito', sans-serif;
}

/* Dark ocean and green terrain styling */
.leaflet-tile-pane {
    filter: sepia(22%)
            saturate(145%)
            hue-rotate(-18deg)
            brightness(110%)
            contrast(92%);
}

.leaflet-container {
    background: #ffd9d2 !important;
}

/* White circular emoji pins */
.emoji-pin {
    width: 46px;
    height: 46px;
    background: #ffffff;
    border: 2px solid #ffffff;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 27px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.35);
    cursor: pointer;
    transition: transform 0.2s ease;
}

.emoji-pin:hover {
    transform: scale(1.20);
    z-index: 9999;
}

.hotel-pin {
    background: #121212;
    border: 3px solid white;
    font-size: 28px;
}

/* Remove default marker background */
.custom-div-icon {
    background: transparent;
    border: none;
}

/* Location popup */
.leaflet-popup-content-wrapper {
    background: #ffffff;
    border-radius: 20px;
    padding: 5px;
}

.leaflet-popup-content {
    margin: 15px;
}

.popup-card {
    width: 210px;
    text-align: center;
}

.popup-emoji {
    font-size: 42px;
    margin-bottom: 8px;
}

.popup-title {
    font-size: 18px;
    font-weight: 700;
    color: #122039;
    margin-bottom: 8px;
}

.popup-description {
    font-size: 13px;
    line-height: 1.6;
    color: #64748b;
    margin-bottom: 15px;
}

.popup-button {
    display: block;
    background: #ff8f8f;
    color: white !important;
    padding: 12px;
    border-radius: 12px;
    text-decoration: none !important;
    font-weight: 600;
    margin-top: 8px;
}

.direction-button {
    background: #ffb36b;
}
/* Location name on hover */
.leaflet-tooltip {
    background: rgba(10, 20, 40, 0.9);
    color: white;
    border: none;
    border-radius: 8px;
    padding: 7px 12px;
    font-size: 13px;
}

/* Map controls */
.leaflet-bar a {
    background-color: #fff1f4 !important;
    color: #8c4a5d !important;
    border-color: #f4c7cf !important;
}

.leaflet-bar a {
    background-color: #263654 !important;
    color: white !important;
    border-color: #ffffff20 !important;
}

/* Title */
.map-heading {
    position: fixed;
    top: 15px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    background: linear-gradient(135deg, rgba(255, 214, 224, 0.96), rgba(255, 185, 120, 0.96));
    color: #7a3149;
    border: 1px solid rgba(255,255,255,0.8);
    border-radius: 24px;
    padding: 14px 24px;
    text-align: center;
    pointer-events: none;
    box-shadow: 0 8px 24px rgba(199, 102, 99, 0.22);
    backdrop-filter: blur(15px);
    white-space: nowrap;
}

.map-heading h2 {
    font-family: 'Fredoka', sans-serif;
    font-size: 28px;
    font-weight: 600;
    letter-spacing: 0.5px;
    margin: 0;
}

.map-heading p {
    font-size: 11px;
    color: #965d67;    
    margin: 5px 0 0;
}

.map-hint {
    position: fixed;
    bottom: 35px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    background: linear-gradient(135deg, rgba(255, 224, 230, 0.96), rgba(255, 197, 135, 0.96));
    color: #7a3149;
    border-radius: 30px;
    padding: 10px 18px;
    font-size: 12px;
    pointer-events: none;
    white-space: nowrap;
    box-shadow: 0 8px 18px rgba(199, 102, 99, 0.16);
}
@media(max-width: 600px) {

    .emoji-pin {
        width: 36px;
        height: 36px;
        font-size: 23px;
    }

    .map-heading h2 {
        font-size: 17px;
    }

    .map-heading {
        padding: 10px 15px;
    }
}
.popup-title {
    font-family: 'Fredoka', sans-serif;
    font-weight: 600;
}

.map-heading p,
.map-hint,
.popup-description,
.popup-button,
.leaflet-tooltip {
    font-family: 'Nunito', sans-serif;
    font-weight: 600;
}
</style>
"""

holiday_map.get_root().header.add_child(
    Element(css)
)

# ==========================================
# ALL 17 HOLIDAY DESTINATIONS
# ==========================================

locations = [

    {
        "name": "San Agustín",
        "lat": 27.7695,
        "lng": -15.5440,
        "emoji": "🏨",
        "description": "Our all-inclusive holiday base."
    },
    {
        "name": "Gran Canaria Airport",
        "lat": 27.9319,
        "lng": -15.3866,
        "emoji": "✈️",
        "description": "Arrival and departure airport."
    },
    {
        "name": "Maspalomas Dunes",
        "lat": 27.7434,
        "lng": -15.5768,
        "emoji": "🏜️",
        "description": "Golden sand dunes, camel rides and sunset photos."
    },
    {
        "name": "Maspalomas Lighthouse",
        "lat": 27.7354,
        "lng": -15.5996,
        "emoji": "📸",
        "description": "Beautiful coastal walks and sunset photography."
    },
    {
        "name": "Yumbo Centre",
        "lat": 27.7565,
        "lng": -15.5788,
        "emoji": "🎶",
        "description": "Nightlife, bars, clubs and entertainment."
    },
    {
        "name": "Vegueta Old Town",
        "lat": 28.1007,
        "lng": -15.4147,
        "emoji": "🏛️",
        "description": "Historic streets, architecture and Spanish culture."
    },
    {
        "name": "Calle Triana",
        "lat": 28.1068,
        "lng": -15.4176,
        "emoji": "🛍️",
        "description": "Shopping and colourful pedestrian streets."
    },
    {
        "name": "Las Canteras Beach",
        "lat": 28.1398,
        "lng": -15.4362,
        "emoji": "🏖️",
        "description": "Beautiful city beach and beachfront promenade."
    },
    {
        "name": "Santa Catalina Christmas Market",
        "lat": 28.1407,
        "lng": -15.4316,
        "emoji": "🎄",
        "description": "Festive celebrations, subject to event availability."
    },
    {
        "name": "Puerto Rico",
        "lat": 27.7856,
        "lng": -15.7108,
        "emoji": "🐬",
        "description": "Dolphin watching, boat trips and ocean adventures."
    },
    {
        "name": "Anfi del Mar",
        "lat": 27.7712,
        "lng": -15.6954,
        "emoji": "🏖️",
        "description": "Turquoise water, white sand and water sports."
    },
    {
        "name": "Fataga",
        "lat": 27.8868,
        "lng": -15.5660,
        "emoji": "🏘️",
        "description": "Traditional Canarian mountain village."
    },
    {
        "name": "Roque Nublo",
        "lat": 27.9687,
        "lng": -15.6127,
        "emoji": "⛰️",
        "description": "Iconic volcanic rock and mountain hiking."
    },
    {
        "name": "Tejeda",
        "lat": 27.9956,
        "lng": -15.6150,
        "emoji": "🏘️",
        "description": "Picturesque mountain village and scenic views."
    },
    {
        "name": "Pico de las Nieves",
        "lat": 27.9625,
        "lng": -15.5718,
        "emoji": "⛰️",
        "description": "Spectacular mountain viewpoints above the clouds."
    },
    {
        "name": "Puerto de Mogán",
        "lat": 27.8177,
        "lng": -15.7649,
        "emoji": "🌺",
        "description": "Little Venice, colourful flowers and beautiful canals."
    },
    {
        "name": "Amadores Beach",
        "lat": 27.7890,
        "lng": -15.7219,
        "emoji": "🏖️",
        "description": "Crystal-clear water and relaxing beach sunsets."
    }
]

# ==========================================
# ADD CLICKABLE EMOJI PINS
# ==========================================

for place in locations:

    # Google Maps search link
    search_query = quote_plus(
        place["name"] + ", Gran Canaria, Spain"
    )

    google_maps_url = (
        "https://www.google.com/maps/search/"
        f"?api=1&query={search_query}"
    )

    # Google Maps directions link
    pictures_url = (
    "https://www.google.com/search"
    f"?tbm=isch&q={search_query}"
)

    # Make the hotel pin black
    pin_class = (
        "emoji-pin hotel-pin"
        if place["name"] == "San Agustín"
        else "emoji-pin"
    )

    # Custom emoji marker
    icon_html = f"""
        <div class="{pin_class}">
            {place['emoji']}
        </div>
    """

    # Clickable location popup
    popup_html = f"""
        <div class="popup-card">

            <div class="popup-emoji">
                {place['emoji']}
            </div>

            <div class="popup-title">
                {place['name']}
            </div>

            <div class="popup-description">
                {place['description']}
            </div>

            <a href="{google_maps_url}"
               target="_blank"
               rel="noopener noreferrer"
               class="popup-button">
                Open in Google Maps ↗️
            </a>

           <a href="{pictures_url}"
             target="_blank"
             rel="noopener noreferrer" 
             class="popup-button direction-button">
             See Pictures 📸
             </a>

        </div>
    """

    folium.Marker(
        location=[place["lat"], place["lng"]],
        icon=DivIcon(
            icon_size=(40, 40),
            icon_anchor=(20, 20),
            popup_anchor=(0, -25),
            html=icon_html,
            class_name="custom-div-icon"
        ),
        tooltip=folium.Tooltip(
            place["name"],
            direction="top"
        ),
        popup=folium.Popup(
            popup_html,
            max_width=260
        )
    ).add_to(holiday_map)

# ==========================================
# FULLSCREEN CONTROL
# ==========================================

Fullscreen(
    position="topright",
    title="Open Fullscreen",
    title_cancel="Exit Fullscreen",
    force_separate_button=True
).add_to(holiday_map)

# Automatically fit all holiday destinations
holiday_map.fit_bounds(
    [
        [place["lat"], place["lng"]]
        for place in locations
    ],
    padding=(35, 70),
    max_zoom=10
)

# ==========================================
# MAP TITLE
# ==========================================

heading = """
<div class="map-heading">
    <h2>🌴 Gran Canaria</h2>
    <p>18 – 24 December 2026 · Our Holiday Map</p>
</div>

<div class="map-hint">
    Tap any icon to explore a location
</div>
"""

holiday_map.get_root().html.add_child(
    Element(heading)
)

holiday_map.get_root().header.add_child(
    Element("<title>Gran Canaria Holiday Map</title>")
)

# ==========================================
# GENERATE WEBSITE
# ==========================================

output = Path(__file__).resolve().parent / "index.html"
holiday_map.get_root().html.add_child(
    Element(
        f'<script>window.holidayMapName = "{holiday_map.get_name()}";</script>'
        '<script type="module" src="places.js"></script>'
    )
)
holiday_map.save(str(output))

print("Map created successfully!")
print(f"Website saved to: {output}")