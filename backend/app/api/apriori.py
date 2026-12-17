
from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi import Query
import pandas as pd
from io import BytesIO

from app.services.apriori_service import analyze_apriori

router = APIRouter(
    prefix="/api/apriori",
    tags=["Apriori Analysis"]
)


@router.post("/upload-csv/")
async def upload_apriori_csv(
    file: UploadFile = File(...),
    min_support: float = Query(0.2, ge=0.05, le=0.8),
    min_confidence: float = Query(0.5, ge=0.1, le=1.0)
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a CSV file.")

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(status_code=400, detail="The CSV file is empty.")

        df = pd.read_csv(BytesIO(contents), encoding="utf-8-sig")
        records = df.to_dict(orient="records")

        result = analyze_apriori(
            records,
            min_support=min_support,
            min_confidence=min_confidence
        )

        return {
            "message": "Apriori analysis completed successfully.",
            **result
        }

    except HTTPException:
        raise
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Unable to read CSV encoding.")
    except pd.errors.EmptyDataError:
        raise HTTPException(status_code=400, detail="The CSV contains no data.")
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Apriori analysis failed: {str(error)}")
