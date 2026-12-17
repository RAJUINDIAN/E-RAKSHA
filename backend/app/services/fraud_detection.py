
from collections import defaultdict
import uuid


def analyze_records(records):
    """
    Analyze application records and identify suspicious patterns.
    Returns a list of alerts for investigation.
    """

    alerts = []

    bank_groups = defaultdict(list)
    applicant_scheme_groups = defaultdict(list)

    # Check each application
    for record in records:
        application_id = str(record.get("application_id", "")).strip()
        applicant_name = str(record.get("applicant_name", "")).strip()
        scheme_name = str(record.get("scheme_name", "")).strip()
        bank_reference = str(record.get("bank_reference", "")).strip()

        # Rule 1: Missing required fields
        required_fields = [
            "application_id",
            "applicant_name",
            "district",
            "scheme_name",
            "amount"
        ]

        missing_fields = [
            field for field in required_fields
            if not str(record.get(field, "")).strip()
        ]

        if not bank_reference:
            missing_fields.append("bank_reference")

        if missing_fields:
            alerts.append({
                "alert_id": f"FRAUD-{uuid.uuid4().hex[:8].upper()}",
                "application_id": application_id,
                "alert_type": "Missing Information",
                "severity": "Medium",
                "description": (
                    "Required information is missing: "
                    + ", ".join(missing_fields)
                ),
                "detected_value": ", ".join(missing_fields)
            })

        # Collect bank references for duplicate checking
        if bank_reference:
            bank_groups[bank_reference].append(application_id)

        # Collect applicant and scheme combinations
        if applicant_name and scheme_name:
            key = (applicant_name.lower(), scheme_name.lower())
            applicant_scheme_groups[key].append(application_id)

    # Rule 2: Duplicate bank reference
    for bank_reference, application_ids in bank_groups.items():
        if len(application_ids) > 1:
            alerts.append({
                "alert_id": f"FRAUD-{uuid.uuid4().hex[:8].upper()}",
                "application_id": ", ".join(application_ids),
                "alert_type": "Duplicate Bank Reference",
                "severity": "High",
                "description": (
                    "The same bank reference appears in multiple applications."
                ),
                "detected_value": bank_reference
            })

    # Rule 3: Repeated applicant and scheme
    for key, application_ids in applicant_scheme_groups.items():
        if len(application_ids) > 1:
            alerts.append({
                "alert_id": f"FRAUD-{uuid.uuid4().hex[:8].upper()}",
                "application_id": ", ".join(application_ids),
                "alert_type": "Repeated Applicant and Scheme",
                "severity": "Medium",
                "description": (
                    "The same applicant has multiple applications "
                    "for the same scheme."
                ),
                "detected_value": key[0] + " - " + key[1]
            })

    return alerts
