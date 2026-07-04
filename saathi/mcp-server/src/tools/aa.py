import json
import random
from .base import MCPTool


class AATool(MCPTool):
    def __init__(self):
        super().__init__("aa_fip")

    def _mock_success(self, **kwargs) -> dict:
        period = kwargs.get("period_months", 6)
        profile = kwargs.get("profile", "SALARIED_MEDIUM")
        profiles = {
            "SALARIED_HIGH": {"avg_balance": 250000, "monthly_credit": 180000, "monthly_debit": 120000},
            "SALARIED_MEDIUM": {"avg_balance": 85000, "monthly_credit": 65000, "monthly_debit": 45000},
            "SALARIED_LOW": {"avg_balance": 15000, "monthly_credit": 25000, "monthly_debit": 22000},
            "SELF_EMPLOYED": {"avg_balance": 120000, "monthly_credit": 95000, "monthly_debit": 70000},
        }
        base = profiles.get(profile, profiles["SALARIED_MEDIUM"])
        months = []
        for i in range(period):
            variance = random.uniform(0.85, 1.15)
            months.append({
                "month": f"2026-{i+1:02d}",
                "credits": round(base["monthly_credit"] * variance, 2),
                "debits": round(base["monthly_debit"] * variance, 2),
                "balance": round(base["avg_balance"] * random.uniform(0.9, 1.1), 2),
            })
        return {"cashflow": months, "profile": profile, "period_months": period}
