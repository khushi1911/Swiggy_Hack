
from sqlalchemy import inspect, text
from app.db.database import engine
from app.models import entities

columns_to_add = {
    "assigned_partner_id": "INTEGER REFERENCES delivery_partners(id)",
    "pickup_code": "VARCHAR(20)",
    "delivered_at": "TIMESTAMP"
}

inspector = inspect(engine)
existing = {
    column["name"]
    for column in inspector.get_columns("campus_batches")
}

with engine.begin() as connection:
    for column, sql_type in columns_to_add.items():
        if column not in existing:
            connection.execute(text(
                f"ALTER TABLE campus_batches ADD COLUMN {column} {sql_type}"
            ))
            print("Added:", column)
        else:
            print("Already exists:", column)

print("Delivery database migration complete")
