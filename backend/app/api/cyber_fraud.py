
import csv
import io
import sqlite3
import uuid

from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
from app.database.connection import DATABASE_PATH
from app.services.fraud_detection import analyze_records


router = APIRouter(
    prefix="/api/cyber-fraud",
    tags=["Cyber Fraud Monitoring"]
)


# ==========================================
# 1. GET ALL FRAUD ALERTS
# ==========================================

@router.get("/alerts/")
def get_fraud_alerts():

    try:
        with sqlite3.connect(DATABASE_PATH) as db:
            db.row_factory = sqlite3.Row

            rows = db.execute("""
                SELECT *
                FROM fraud_alerts
                ORDER BY created_at DESC
            """).fetchall()

        return {
            "total_alerts": len(rows),
            "alerts": [dict(row) for row in rows]
        }

    except sqlite3.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(error)}"
        )


# ==========================================
# 2. UPLOAD CSV AND ANALYZE APPLICATIONS
# ==========================================

@router.post("/upload-csv/")
async def upload_csv(file: UploadFile = File(...)):

    # Validate file type
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="The uploaded CSV file is empty."
            )

        # Read CSV content
        decoded = contents.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(decoded))

        # Required CSV columns
        required_columns = {
            "application_id",
            "applicant_name",
            "district",
            "scheme_name",
            "amount",
            "bank_reference"
        }

        if not reader.fieldnames:
            raise HTTPException(
                status_code=400,
                detail="CSV column headings are missing."
            )

        actual_columns = set(reader.fieldnames)
        missing_columns = required_columns - actual_columns

        if missing_columns:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Missing columns: "
                    + ", ".join(sorted(missing_columns))
                )
            )

        records = list(reader)

        if not records:
            raise HTTPException(
                status_code=400,
                detail="No application records found in CSV."
            )

        # Analyze application records
        alerts = analyze_records(records)

        # Save generated alerts into SQLite
        with sqlite3.connect(DATABASE_PATH) as db:

            for alert in alerts:
                db.execute(
                    """
                    INSERT INTO fraud_alerts
                    (
                        alert_id,
                        application_id,
                        alert_type,
                        severity,
                        description,
                        detected_value,
                        source_file
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        alert["alert_id"],
                        alert["application_id"],
                        alert["alert_type"],
                        alert["severity"],
                        alert["description"],
                        alert["detected_value"],
                        file.filename
                    )
                )

        return {
            "message": "CSV analyzed successfully.",
            "filename": file.filename,
            "total_records": len(records),
            "total_alerts": len(alerts),
            "alerts": alerts
        }

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="CSV must use UTF-8 encoding."
        )

    except csv.Error:
        raise HTTPException(
            status_code=400,
            detail="Invalid CSV format."
        )

    except sqlite3.IntegrityError as error:
        raise HTTPException(
            status_code=409,
            detail=f"Database integrity error: {str(error)}"
        )

    except sqlite3.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(error)}"
        )

    finally:
        await file.close()


# ==========================================
# 3. FRAUD SUMMARY STATISTICS
# ==========================================

@router.get("/summary/")
def get_fraud_summary():

    try:
        with sqlite3.connect(DATABASE_PATH) as db:

            row = db.execute("""
                SELECT
                    COUNT(*) AS total_alerts,

                    SUM(CASE WHEN severity = 'High'
                        THEN 1 ELSE 0 END) AS high_risk,

                    SUM(CASE WHEN severity = 'Medium'
                        THEN 1 ELSE 0 END) AS medium_risk,

                    SUM(CASE WHEN severity = 'Low'
                        THEN 1 ELSE 0 END) AS low_risk,

                    SUM(CASE WHEN status IN ('New', 'Pending Review')
                        THEN 1 ELSE 0 END) AS pending_review,

                    SUM(CASE WHEN status = 'Under Investigation'
                        THEN 1 ELSE 0 END) AS under_investigation

                FROM fraud_alerts
            """).fetchone()

        return {
            "total_alerts": row[0],
            "high_risk": row[1],
            "medium_risk": row[2],
            "low_risk": row[3],
            "pending_review": row[4],
            "under_investigation": row[5]
        }

    except sqlite3.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(error)}"
        )

# ==========================================
# 4. UPDATE FRAUD ALERT STATUS
# ==========================================

class AlertStatusUpdate(BaseModel):
    status: str


@router.patch("/alerts/{alert_id}/status")
def update_alert_status(alert_id: str, update: AlertStatusUpdate):

    allowed_statuses = [
        "New",
        "Pending Review",
        "Under Investigation",
        "Resolved"
    ]

    if update.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid alert status."
        )

    try:
        with sqlite3.connect(DATABASE_PATH) as db:

            cursor = db.execute("""
                UPDATE fraud_alerts
                SET status = ?
                WHERE alert_id = ?
            """, (update.status, alert_id))

            if cursor.rowcount == 0:
                raise HTTPException(
                    status_code=404,
                    detail="Alert not found."
                )

        return {
            "message": "Alert status updated successfully.",
            "alert_id": alert_id,
            "new_status": update.status
        }

    except sqlite3.Error as error:
        raise HTTPException(
            status_code=500,
            detail=f"Database error: {str(error)}"
        )
