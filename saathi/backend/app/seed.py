import uuid
from datetime import datetime, timezone
from sqlalchemy import text
from app.db.session import async_session

DEMO_CUSTOMERS = [
    {
        "id": "demo-customer-1",
        "name": "Rahul Sharma",
        "phone": "9999999999",
        "language_pref": "hi",
        "aadhaar_hash": "aadhaar-demo-rahul",
        "pan": "ABCDE1234F",
    },
    {
        "id": "demo-customer-2",
        "name": "Priya Patel",
        "phone": "8888888888",
        "language_pref": "hi-Latn",
        "aadhaar_hash": "aadhaar-demo-priya",
        "pan": "FGHIJ5678K",
    },
    {
        "id": "demo-customer-3",
        "name": "Vikram Singh",
        "phone": "7777777777",
        "language_pref": "en",
        "aadhaar_hash": "aadhaar-demo-vikram",
        "pan": "KLMNO9012P",
    },
]


async def seed_demo_data():
    async with async_session() as s:
        for c in DEMO_CUSTOMERS:
            existing = await s.execute(text("SELECT id FROM customers WHERE id = :id"), {"id": c["id"]})
            if existing.fetchone():
                continue
            now = datetime.now(timezone.utc)
            await s.execute(
                text("""
                    INSERT INTO customers (id, name, phone, email, aadhaar_hash, pan, language_pref, created_at, updated_at)
                    VALUES (:id, :name, :phone, :email, :aadhaar_hash, :pan, :language_pref, :now, :now)
                """),
                {**c, "email": f"{c['name'].lower().replace(' ', '.')}@demo.com", "now": now},
            )
        await s.commit()
