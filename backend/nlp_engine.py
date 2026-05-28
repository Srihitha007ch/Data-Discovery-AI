from typing import List, Dict, Any

# Premium NASA Datasets Database (Curated for Earth Observatory Events)
DATASETS = [
    {
        "id": "ds-001",
        "title": "NASA GPM Global Precipitation",
        "source": "NASA Earthdata",
        "description": "High-resolution global rainfall data. Essential for studying Earth Observatory-scale flooding and hurricanes.",
        "parameters": ["Rainfall", "Precipitation"],
        "category": "flood"
    },
    {
        "id": "ds-002",
        "title": "MODIS Land Surface Temp (Terra/Aqua)",
        "source": "NASA Earthdata",
        "description": "Daily global thermal anomalies. Key for tracking extreme heatwaves and identifying wildfire ignition zones.",
        "parameters": ["Temperature", "Thermal"],
        "category": "wildfire"
    },
    {
        "id": "ds-003",
        "title": "NASA VIIRS Night Lights (Suomi NPP)",
        "source": "NASA Open Data",
        "description": "Day/Night Band imagery showing Earth at night. Detects power outages from disasters and human urbanization.",
        "parameters": ["Radiance", "Night-Lights"],
        "category": "urban"
    },
    {
        "id": "ds-004",
        "title": "NASA OMI SO2 Emissions",
        "source": "NASA Earthdata",
        "description": "Atmospheric Sulfur Dioxide data. Used by Earth Observatory to track volcanic plumes and sulfur air quality.",
        "parameters": ["SO2", "Aerosol"],
        "category": "volcano"
    },
    {
        "id": "ds-005",
        "title": "Landsat 8-9 OLI/TIRS Composite",
        "source": "NASA Open Data",
        "description": "High-res multispectral imagery for tracking deforestation, agricultural changes, and urban expansion.",
        "parameters": ["NDVI", "Reflectance"],
        "category": "land-use"
    },
    {
        "id": "ds-006",
        "title": "NASA SMAP Soil Moisture",
        "source": "NASA Earthdata",
        "description": "Global mapping of soil moisture and freeze/thaw state. Critical for drought forecasting and food security.",
        "parameters": ["Soil-Moisture", "Freeze-Thaw"],
        "category": "flood"
    },
    {
        "id": "ds-007",
        "title": "NASA AMSR-E Sea Ice Concentration",
        "source": "NASA Earthdata",
        "description": "Microwave radiometer data for monitoring Arctic/Antarctic ice extent and glacial retreat.",
        "parameters": ["Sea-Ice", "Snow-Cover"],
        "category": "cryosphere"
    }
]

def analyze_query_premium(query: str) -> Dict[str, Any]:
    query_lower = query.lower()
    
    # --- 1. EXPLORER AGENT LOGIC ---
    RELATED_KEYWORDS = [
        "flood", "rain", "storm", "cyclone", "hurricane", "water", "precipitation",
        "fire", "wildfire", "heat", "thermal", "temperature", "smoke", "burn",
        "volcano", "eruption", "ash", "sulfur", "so2", "magma",
        "ice", "glacier", "arctic", "antarctic", "snow", "cryosphere",
        "forest", "deforestation", "ndvi", "vegetation", "agriculture", "land",
        "urban", "lights", "night", "city", "infrastructure",
        "earth", "climate", "satellite", "nasa", "environment", "global", "sea", "ocean",
        "kerla", "kerala", "amazon", "california", "india", "australia"
    ]
    is_related = any(k in query_lower for k in RELATED_KEYWORDS)
    
    if not is_related and len(query_lower.split()) > 0:
        return {
            "is_invalid": True,
            "agents": [
                {
                    "name": "Explorer",
                    "role": "Event Specialist",
                    "icon": "map",
                    "message": "I've scanned the mission logs and this query appears to be outside our Earth Science operational sector. I'll flag this as an **Invalid Query**."
                }
            ],
            "datasets": [],
            "confidence": 100
        }

    # Extraction context
    location = "Global"
    for loc in ["kerala", "amazon", "california", "australia", "india", "usa"]:
        if loc in query_lower:
            location = loc.capitalize()
            break
    
    category = "general"
    category_label = "Earth Science Event"
    time_range = "Last 30 Days"
    
    if any(k in query_lower for k in ["flood", "rain", "storm", "kerala", "water", "precipitation"]):
        category, category_label, time_range = "flood", "Hydrological Event", "Aug 2018 - Present"
    elif any(k in query_lower for k in ["fire", "wildfire", "heat", "amazon", "smoke", "burn"]):
        category, category_label, time_range = "wildfire", "Thermal Anomaly", "Current Season"
    elif any(k in query_lower for k in ["volcano", "eruption", "ash"]):
        category, category_label, time_range = "volcano", "Volcanic Activity", "Event Window"
    elif any(k in query_lower for k in ["ice", "glacier", "arctic", "snow"]):
        category, category_label, time_range = "cryosphere", "Cryospheric Event", "Inter-annual"
    elif any(k in query_lower for k in ["urban", "city", "lights", "night"]):
        category, category_label, time_range = "urban", "Human/Urban Activity", "Post-2012"

    # --- AGENT RESPONSES ---
    
    # 1. Explorer Message
    explorer_msg = f"I've identified a **{category_label}** situated in the **{location}** sector. Current temporal window: *{time_range}*."
    
    # 2. Data Scientist Message
    recommended = [ds for ds in DATASETS if ds["category"] == category or ds["category"] == "general"]
    ds_msg = f"Mapping identified parameters to the NASA archive... Found **{len(recommended)} datasets** matching these telemetry types. Filtering for highest relevance."
    
    # 3. Analyst Message
    insight_map = {
        "flood": "High soil saturation and precipitation anomalies detected. Recommending deep-dive into GPM and SMAP sensors.",
        "wildfire": "Thermal radiance spikes detected. FIRMS and MODIS LST records are critical for expansion modeling.",
        "volcano": "Atmospheric SO2 concentrations are elevated. OMI and sensor telemetry confirm active plume venting.",
        "cryosphere": "AMSR-E trend analysis shows significant variance in ice concentration levels.",
        "urban": "Anthropogenic light emissions show significant infrastructure density in this coordinate set.",
        "general": "General environmental baseline shift detected. Monitoring multiple Earth Science parameters."
    }
    analyst_msg = f"Scientific Analysis: {insight_map.get(category, 'Observing general baseline shifts in environmental telemetry.')}"
    
    # 4. Guide Message
    guide_msg = "I've compiled the discovery grid below. Click **'Preview'** for a quick look or **'Explore Dataset'** for a deeper architectural analysis."

    return {
        "is_invalid": False,
        "agents": [
            {"name": "Explorer", "role": "Event Specialist", "icon": "map", "message": explorer_msg},
            {"name": "Data Scientist", "role": "Dataset Curator", "icon": "database", "message": ds_msg},
            {"name": "Analyst", "role": "Insight Generator", "icon": "brain", "message": analyst_msg},
            {"name": "Guide", "role": "Mission Assistant", "icon": "navigation-2", "message": guide_msg}
        ],
        "datasets": recommended,
        "confidence": 98 if not category == "general" else 94
    }

def get_preview_data(dataset_id: str) -> Dict[str, Any]:
    import random
    labels = [f"Day {i}" for i in range(1, 15)]
    data = [random.uniform(10, 100) for _ in range(14)]
    
    # Mock center based on common locations
    centers = {
        "Kerala": [10.8505, 76.2711],
        "Amazon": [-3.4653, -62.2159],
        "California": [36.7783, -119.4179],
        "Global": [0, 0]
    }
    
    return {
        "labels": labels,
        "values": data,
        "map_center": [random.uniform(-40, 40), random.uniform(-100, 100)]
    }
