
import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules


def analyze_apriori(records, min_support=0.2, min_confidence=0.5):
    df = pd.DataFrame(records)

    required_columns = [
        "portal_type",
        "district",
        "scheme_name",
        "application_status",
        "amount",
        "family_income"
    ]

    missing = [col for col in required_columns if col not in df.columns]
    if missing:
        raise ValueError(f"Missing columns: {', '.join(missing)}")

    df = df[required_columns].copy()

    # Convert numeric fields into categorical bands
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce")
    df["family_income"] = pd.to_numeric(
        df["family_income"], errors="coerce"
    )

    df["amount_band"] = pd.cut(
        df["amount"],
        bins=[-float("inf"), 20000, 30000, float("inf")],
        labels=["Low", "Medium", "High"]
    )

    df["income_band"] = pd.cut(
        df["family_income"],
        bins=[-float("inf"), 100000, 150000, float("inf")],
        labels=["Low", "Medium", "High"]
    )

    df = df.drop(columns=["amount", "family_income"])

    # Convert each application into transaction items
    transactions = []

    for _, row in df.iterrows():
        items = []
        for column, value in row.items():
            if pd.notna(value):
                items.append(f"{column}={value}")
        transactions.append(items)

    encoded = pd.DataFrame([
        {item: True for item in transaction}
        for transaction in transactions
    ]).fillna(False).astype(bool)

    if encoded.empty:
        return {"total_records": 0, "frequent_itemsets": [], "rules": []}

    frequent = apriori(
        encoded,
        min_support=min_support,
        use_colnames=True
    )

    frequent_itemsets = [
        {
            "items": sorted(list(row["itemsets"])),
            "support": round(float(row["support"]), 3)
        }
        for _, row in frequent.iterrows()
    ]

    rules = []
    if not frequent.empty:
        generated_rules = association_rules(
            frequent,
            metric="confidence",
            min_threshold=min_confidence
        )

        for _, row in generated_rules.iterrows():
            rules.append({
                "antecedents": sorted(list(row["antecedents"])),
                "consequents": sorted(list(row["consequents"])),
                "support": round(float(row["support"]), 3),
                "confidence": round(float(row["confidence"]), 3),
                "lift": round(float(row["lift"]), 3)
            })

    return {
        "total_records": len(df),
        "frequent_itemsets": frequent_itemsets,
        "rules": rules
    }
