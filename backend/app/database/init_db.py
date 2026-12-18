
import sqlite3
from app.database.connection import DATABASE_PATH


def create_tables():
    with sqlite3.connect(DATABASE_PATH) as db:

        # 1. Applications table
        db.execute("""
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                application_id TEXT UNIQUE NOT NULL,
                portal_type TEXT NOT NULL,
                applicant_name TEXT NOT NULL,
                district TEXT NOT NULL,
                scheme_name TEXT NOT NULL,
                family_income REAL,
                amount REAL,
                bank_reference TEXT,
                application_status TEXT DEFAULT 'Pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 2. Admin activity table
        db.execute("""
            CREATE TABLE IF NOT EXISTS admin_activity (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                activity_id TEXT UNIQUE NOT NULL,
                admin_id TEXT NOT NULL,
                action TEXT NOT NULL,
                module TEXT NOT NULL,
                description TEXT,
                risk_level TEXT DEFAULT 'Low',
                status TEXT DEFAULT 'Normal',
                ip_address TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 3. Fraud alerts table
        db.execute("""
            CREATE TABLE IF NOT EXISTS fraud_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                alert_id TEXT UNIQUE NOT NULL,
                application_id TEXT,
                alert_type TEXT NOT NULL,
                severity TEXT DEFAULT 'Medium',
                description TEXT NOT NULL,
                detected_value TEXT,
                source_file TEXT,
                status TEXT DEFAULT 'New',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        db.commit()

    print("Applications table ready!")
    print("Admin activity table ready!")
    print("Fraud alerts table ready!")


if __name__ == "__main__":
    create_tables()
