
from app.db.database import SessionLocal
from app.models.entities import User, UserRole

db = SessionLocal()

try:
    email = "student2@test.com"  # Change if needed

    user = db.query(User).filter(User.email == email).first()

    if not user:
        print("User not found. Check the email.")
    else:
        user.role = UserRole.ADMIN
        db.commit()
        print(f"{email} is now an ADMIN.")

finally:
    db.close()
