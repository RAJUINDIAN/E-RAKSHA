
import uuid
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.database.connection import DATABASE_PATH
import sqlite3

router = APIRouter(prefix="/api/activities", tags=["Admin Activity"])


class ActivityCreate(BaseModel):
    admin_id: str
    action: str
    module: str
    description: str = ""
    risk_level: str = "Low"
    status: str = "Normal"
    ip_address: str = ""


@router.post("/")
def create_activity(activity: ActivityCreate):
    activity_id = f"ACT-{uuid.uuid4().hex[:8].upper()}"

    try:
        with sqlite3.connect(DATABASE_PATH) as db:
            db.execute(
                """
                INSERT INTO admin_activity
                (activity_id, admin_id, action, module, description,
                 risk_level, status, ip_address)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    activity_id,
                    activity.admin_id,
                    activity.action,
                    activity.module,
                    activity.description,
                    activity.risk_level,
                    activity.status,
                    activity.ip_address,
                ),
            )

        return {
            "message": "Activity recorded successfully",
            "activity_id": activity_id,
        }

    except sqlite3.Error as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.get("/")
def get_activities():
    with sqlite3.connect(DATABASE_PATH) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            "SELECT * FROM admin_activity ORDER BY created_at DESC"
        ).fetchall()

    return [dict(row) for row in rows]
