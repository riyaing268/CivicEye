r"""Create or promote an administrator account in the CivicEye database.

Usage (from backend/):
    .\.venv\Scripts\python.exe scripts/create_admin.py --name "Admin" --email admin@example.com --password "YourStrongPassword"
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

# Allow running directly as `python scripts/create_admin.py` from backend/
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.security import hash_password
from app.db.session import SessionLocal, init_db
from app.models.user import User


def main() -> None:
    parser = argparse.ArgumentParser(description="Create or promote a CivicEye admin user.")
    parser.add_argument("--name", required=True, help="Full name of the administrator.")
    parser.add_argument("--email", required=True, help="Email address for login.")
    parser.add_argument("--password", required=True, help="Strong password (min 8 characters).")
    args = parser.parse_args()

    email = args.email.strip().lower()
    if len(args.password) < 8:
        raise SystemExit("Password must be at least 8 characters long.")

    init_db()
    with SessionLocal() as db:
        existing = db.query(User).filter(User.email == email).first()
        if existing is not None:
            existing.role = "admin"
            existing.password_hash = hash_password(args.password)
            db.commit()
            print(f"Updated existing user '{email}' to role='admin'.")
        else:
            admin = User(
                name=args.name.strip(),
                email=email,
                password_hash=hash_password(args.password),
                role="admin",
            )
            db.add(admin)
            db.commit()
            print(f"Created admin user '{email}'.")


if __name__ == "__main__":
    main()
