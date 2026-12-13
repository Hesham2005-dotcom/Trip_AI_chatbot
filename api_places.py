import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from chatbot_api import router as chat_router

app = FastAPI(title="TripMate AI - Complete Backend API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_PATH = "attraction_ready.csv"
MODEL_PATH = "trip_price_model.joblib"

df = pd.read_csv(DATA_PATH)
price_model = joblib.load(MODEL_PATH)

TYPE_COL = "attracion_type" if "attracion_type" in df.columns else "attraction_type"
FALLBACK_IMG = "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Kheops-Pyramid.jpg/800px-Kheops-Pyramid.jpg"

df["attraction_country"] = df["attraction_country"].fillna("Unknown").astype(str)
df["attraction_city"] = df["attraction_city"].fillna("Unknown").astype(str)
df["attraction_name"] = df["attraction_name"].fillna("Unknown").astype(str)
df["attraction_address"] = df.get("attraction_address", pd.Series(["N/A"] * len(df))).fillna("N/A").astype(str)
df[TYPE_COL] = df[TYPE_COL].fillna("General").astype(str)
df["attraction_rating"] = pd.to_numeric(df["attraction_rating"], errors="coerce").fillna(4.3)
df["ticket_price_egp"] = pd.to_numeric(df["ticket_price_egp"], errors="coerce").fillna(150.0)
df["avg_hotel_night_egp"] = pd.to_numeric(df["avg_hotel_night_egp"], errors="coerce").fillna(1500.0)
df["image_url"] = df["image_url"].fillna(FALLBACK_IMG).astype(str)

AR_LOCATION_MAP = {
    "مصر": "Egypt",
    "القاهرة": "Cairo",
    "القاهره": "Cairo",
    "الأقصر": "Luxor",
    "الاقصر": "Luxor",
    "أسوان": "Aswan",
    "اسوان": "Aswan",
    "الغردقة": "Hurghada",
    "الغردقه": "Hurghada",
    "الإسكندرية": "Alexandria",
    "الاسكندرية": "Alexandria",
    "اسكندريه": "Alexandria",
    "شرم الشيخ": "Sharm El Sheikh",
    "دهب": "Dahab",
    "تشاد": "Chad",
    "نجمينا": "N'Djamena",
}


def normalize_location(value: str | None) -> str | None:
    if not value:
        return None
    cleaned = value.strip()
    return AR_LOCATION_MAP.get(cleaned, cleaned)


class RecommendRequest(BaseModel):
    country: str | None = Field(default=None, example="Egypt")
    city: str | None = Field(default=None, example="Cairo")
    preferred_types: list[str] | None = Field(default=None, example=["History", "Market"])
    budget: str = Field(default="Medium", example="Medium")
    trip_type: str = Field(default="Solo", example="Couple")
    days: int = Field(default=3, ge=1, le=30, example=3)
    top_k: int = Field(default=10, ge=1, le=50, example=10)


def format_place_row(row: pd.Series) -> dict:
    return {
        "attraction_id": int(row["attraction_id"]),
        "attraction_name": row["attraction_name"],
        "attraction_country": row["attraction_country"],
        "attraction_city": row["attraction_city"],
        "attraction_address": row["attraction_address"],
        "attraction_type": row[TYPE_COL],
        "attraction_rating": round(float(row["attraction_rating"]), 2),
        "ticket_price_egp": round(float(row["ticket_price_egp"]), 2),
        "avg_hotel_night_egp": round(float(row["avg_hotel_night_egp"]), 2),
        "image_url": row["image_url"],
    }


def filter_dataframe(country: str | None, city: str | None, preferred_types: list[str] | None = None):
    filtered = df.copy()
    norm_country = normalize_location(country)
    norm_city = normalize_location(city)
    destination_found = True

    if norm_country:
        c_match = filtered[filtered["attraction_country"].str.lower() == norm_country.lower()]
        if c_match.empty:
            c_match = filtered[filtered["attraction_country"].str.lower().str.contains(norm_country.lower(), na=False)]
        if not c_match.empty:
            filtered = c_match
        else:
            destination_found = False

    if norm_city:
        city_match = filtered[filtered["attraction_city"].str.lower() == norm_city.lower()]
        if city_match.empty:
            city_match = filtered[filtered["attraction_city"].str.lower().str.contains(norm_city.lower(), na=False)]
        if not city_match.empty:
            filtered = city_match
            destination_found = True
        else:
            destination_found = False

    if preferred_types:
        types_lower = [t.strip().lower() for t in preferred_types]
        type_matched = filtered[filtered[TYPE_COL].str.lower().isin(types_lower)]
        if not type_matched.empty:
            filtered = type_matched

    if filtered.empty or not destination_found:
        filtered = df.copy()

    return filtered, destination_found


@app.get("/api/attractions")
def get_attractions(
    country: str | None = Query(default=None),
    city: str | None = Query(default=None),
    place_type: str | None = Query(default=None),
    search: str | None = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
):
    filtered = df.copy()
    norm_country = normalize_location(country)
    norm_city = normalize_location(city)

    if norm_country:
        filtered = filtered[filtered["attraction_country"].str.lower() == norm_country.lower()]
    if norm_city:
        filtered = filtered[filtered["attraction_city"].str.lower() == norm_city.lower()]
    if place_type:
        filtered = filtered[filtered[TYPE_COL].str.lower() == place_type.strip().lower()]
    if search:
        q = search.strip().lower()
        filtered = filtered[
            filtered["attraction_name"].str.lower().str.contains(q, na=False)
            | filtered["attraction_city"].str.lower().str.contains(q, na=False)
        ]

    filtered = filtered.sort_values(by="attraction_rating", ascending=False).head(limit)
    places = [format_place_row(row) for _, row in filtered.iterrows()]

    return {"count": len(places), "places": places}


@app.post("/api/recommend-places")
def recommend_places(req: RecommendRequest):
    filtered, destination_found = filter_dataframe(req.country, req.city, req.preferred_types)

    # إزالة أي تكرار في أسماء الأماكن
    deduped = filtered.drop_duplicates(subset=["attraction_name"])
    ranked = deduped.sort_values(by="attraction_rating", ascending=False).head(req.top_k)
    places = [format_place_row(row) for _, row in ranked.iterrows()]

    top_place = ranked.iloc[0]
    sample_features = pd.DataFrame([{
        "attraction_country": top_place["attraction_country"],
        "attraction_city": top_place["attraction_city"],
        TYPE_COL: top_place[TYPE_COL],
        "budget": req.budget,
        "trip_type": req.trip_type,
        "days": req.days,
        "attraction_rating": float(ranked["attraction_rating"].mean()),
    }])

    predicted_total = float(price_model.predict(sample_features)[0])

    return {
        "destination_found": destination_found,
        "estimated_total_trip_egp": round(predicted_total, 2),
        "count": len(places),
        "places": places,
    }


@app.post("/api/plan-itinerary")
def plan_itinerary(req: RecommendRequest):
    needed_places = req.days * 3 + 4
    rec_result = recommend_places(
        RecommendRequest(
            country=req.country,
            city=req.city,
            preferred_types=req.preferred_types,
            budget=req.budget,
            trip_type=req.trip_type,
            days=req.days,
            top_k=needed_places,
        )
    )

    places = rec_result["places"]
    slot_keys = ["morning", "afternoon", "evening"]
    itinerary_days = []

    for d in range(req.days):
        slots = {}
        day_names = []
        for s_idx, slot_key in enumerate(slot_keys):
            p_idx = d * 3 + s_idx
            if p_idx < len(places):
                p = places[p_idx]
                title = f"{p['attraction_name']} ({p['attraction_city']}, {p['attraction_country']}) – تذكرة {p['ticket_price_egp']} EGP"
                day_names.append(p["attraction_name"])
            else:
                title = f"جولة حرة واستكشاف المعالم المحلية ({req.city or req.country or 'Egypt'})"
                day_names.append("جولة حرة")

            slots[slot_key] = {
                "id": f"d{d + 1}-{slot_key}",
                "title": title,
                "titleAr": title,
                "isPrimaryHighlight": slot_key == "afternoon",
            }

        summary = " · ".join(day_names)
        itinerary_days.append({
            "dayNumber": d + 1,
            "summary": summary,
            "summaryAr": summary,
            "slots": slots,
        })

    extra_places = places[req.days * 3 : req.days * 3 + 4]
    similar_attractions = [
        {
            "id": f"sim-{p['attraction_id']}",
            "title": p["attraction_name"],
            "titleAr": p["attraction_name"],
            "detail": f"{p['attraction_city']} · {p['attraction_type']} · {p['ticket_price_egp']} EGP",
            "detailAr": f"{p['attraction_city']} · {p['attraction_type']} · {p['ticket_price_egp']} EGP",
            "costDelta": 0,
        }
        for p in extra_places
    ]

    return {
        "destination_found": rec_result["destination_found"],
        "estimated_total_trip_egp": rec_result["estimated_total_trip_egp"],
        "days": itinerary_days,
        "similar_attractions": similar_attractions,
    }


@app.get("/api/attractions/{attraction_id}")
def get_attraction_by_id(attraction_id: int):
    match = df[df["attraction_id"] == attraction_id]
    if match.empty:
        raise HTTPException(status_code=404, detail="Attraction not found")
    return format_place_row(match.iloc[0])


# ربط الشات بوت بنفس السيرفر
app.include_router(chat_router)