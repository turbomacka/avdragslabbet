"""Python reference calculations for Avdragslabbet.

The script reads JSON from stdin and writes JSON to stdout. It intentionally
uses only Decimal and standard-library code so it runs in a plain Windows venv.
"""

from decimal import Decimal, getcontext
import json
import sys


getcontext().prec = 28


ZERO = Decimal("0")


def decimal(value):
    return Decimal(str(value))


def non_negative(value):
    candidate = decimal(value)
    return candidate if candidate > ZERO else ZERO


def split_equally(total, adults):
    if adults < 1:
        raise ValueError("adults must be positive")
    share = total / Decimal(adults)
    return [share for _ in range(adults)]


def decimal_min(first, second):
    return first if first < second else second


def decimal_max(first, second):
    return first if first > second else second


def floor_to_increment(value, increment):
    amount = non_negative(value)
    step = decimal(increment)
    return (amount // step) * step


def ceil_to_increment(value, increment):
    amount = non_negative(value)
    step = decimal(increment)
    whole = amount // step
    return whole * step if amount == whole * step else (whole + Decimal(1)) * step


def floor_to_krona(value):
    return non_negative(value).to_integral_value(rounding="ROUND_FLOOR")


def round_to_nearest_increment_half_down(value, increment):
    amount = non_negative(value)
    step = decimal(increment)
    divided = amount / step
    whole = divided.to_integral_value(rounding="ROUND_FLOOR")
    fraction = divided - whole
    return (whole + Decimal(1)) * step if fraction > Decimal("0.5") else whole * step


def to_string(value):
    return format(value.normalize(), "f")


def rot_rut(case):
    adults = int(case["adults"])
    housing_type = case["housingType"]
    rot_input = non_negative(case["rotLabourCost"])
    rut_input = non_negative(case["rutLabourCost"])
    owns_home = housing_type in ("house", "condominium")
    eligible_rot = rot_input if owns_home else ZERO
    rot_rate = Decimal("0.30")
    rut_rate = Decimal("0.50")
    rot_cap = Decimal("50000")
    combined_cap = Decimal("75000")
    rot_total = ZERO
    rut_total = ZERO

    for rot_share, rut_share in zip(split_equally(eligible_rot, adults), split_equally(rut_input, adults)):
        rot_reduction = decimal_min(rot_share * rot_rate, rot_cap)
        remaining = combined_cap - rot_reduction
        if remaining < ZERO:
            remaining = ZERO
        rut_reduction = decimal_min(rut_share * rut_rate, remaining)
        rot_total += rot_reduction
        rut_total += rut_reduction

    return {
        "rotReduction": to_string(rot_total),
        "rutReduction": to_string(rut_total),
        "total": to_string(rot_total + rut_total),
    }


def green_tech(case):
    adults = int(case["adults"])
    housing_type = case["housingType"]
    solar = non_negative(case["solarCost"])
    battery = non_negative(case["batteryCost"])
    charging = non_negative(case["chargingPointCost"])
    existing_solar = bool(case.get("existingSolar", False))
    owns_home = housing_type in ("house", "condominium")
    attempted = solar + battery + charging > ZERO
    cap = Decimal("50000") * Decimal(adults)

    if not owns_home and attempted:
        return {"solarReduction": "0", "batteryReduction": "0", "chargingPointReduction": "0", "total": "0"}

    has_solar = existing_solar or solar > ZERO
    eligible_battery = ZERO if battery > ZERO and not has_solar else battery
    solar_reduction = decimal_min(solar * Decimal("0.15"), cap)
    remaining = cap - solar_reduction
    if remaining < ZERO:
        remaining = ZERO
    battery_reduction = decimal_min(eligible_battery * Decimal("0.50"), remaining)
    remaining -= battery_reduction
    if remaining < ZERO:
        remaining = ZERO
    charging_reduction = decimal_min(charging * Decimal("0.50"), remaining)

    return {
        "solarReduction": to_string(solar_reduction),
        "batteryReduction": to_string(battery_reduction),
        "chargingPointReduction": to_string(charging_reduction),
        "total": to_string(solar_reduction + battery_reduction + charging_reduction),
    }


def investor(case):
    adults = int(case["adults"])
    investment = non_negative(case["qualifiedInvestment"])
    splits = case.get("investmentSplits")
    if splits is None:
        shares = split_equally(investment, adults)
    else:
        shares = [non_negative(value) for value in splits]
    max_investment = Decimal("1300000")
    total = ZERO
    base = ZERO
    capped = ZERO

    for share in shares:
        capped_investment = decimal_min(share, max_investment)
        deduction_base = capped_investment * Decimal("0.50")
        capped += capped_investment
        base += deduction_base
        total += deduction_base * Decimal("0.30")

    return {
        "cappedInvestment": to_string(capped),
        "deductionBase": to_string(base),
        "total": to_string(total),
    }


def capital_deficit(mortgage_interest, other_expenses, capital_income):
    balance = non_negative(mortgage_interest) + non_negative(other_expenses) - non_negative(capital_income)
    return balance if balance > ZERO else ZERO


def interest_for_deficit(deficit):
    deficit_value = non_negative(deficit)
    breakpoint = Decimal("100000")
    lower_base = decimal_min(deficit_value, breakpoint)
    upper_base = deficit_value - breakpoint
    if upper_base < ZERO:
        upper_base = ZERO
    return lower_base * Decimal("0.30") + upper_base * Decimal("0.21")


def interest_household(case):
    adults = int(case["adults"])
    mortgage_interest = non_negative(case["mortgageAmount"]) * decimal(case["interestRate"])
    other_expenses = non_negative(case.get("otherCapitalExpenses", 0))
    capital_income = non_negative(case.get("annualCapitalIncome", 0))
    total = ZERO
    deficit_total = ZERO

    for mortgage_share, other_share, income_share in zip(
        split_equally(mortgage_interest, adults),
        split_equally(other_expenses, adults),
        split_equally(capital_income, adults),
    ):
        deficit = capital_deficit(mortgage_share, other_share, income_share)
        deficit_total += deficit
        total += interest_for_deficit(deficit)

    return {"deficit": to_string(deficit_total), "total": to_string(total)}


def state_income_tax(case):
    taxable_income = non_negative(case["taxableIncome"])
    excess = taxable_income - Decimal("643000")
    if excess < ZERO:
        excess = ZERO
    return {"total": to_string(excess * Decimal("0.20"))}


def public_service(case):
    taxable_income = non_negative(case["taxableIncome"])
    threshold = Decimal("118428")
    max_fee = Decimal("1184")
    raw = max_fee if taxable_income >= threshold else taxable_income * Decimal("0.01")
    amount = raw if raw < max_fee else max_fee
    return {"total": to_string(amount)}


def general_pension_fee(case):
    income = non_negative(case["income"])
    if income < Decimal("25042"):
        fee_base = ZERO
    else:
        fee_base = decimal_min(income, Decimal("673038"))
    fee = round_to_nearest_increment_half_down(fee_base * Decimal("0.07"), Decimal("100"))
    if fee > Decimal("47100"):
        fee = Decimal("47100")
    return {"fee": to_string(fee), "reduction": to_string(fee)}


def ordinary_basic_deduction_unrounded(income):
    pbb = Decimal("59200")
    if income <= pbb * Decimal("0.99"):
        return decimal_min(income, pbb * Decimal("0.423"))
    if income <= pbb * Decimal("2.72"):
        return pbb * Decimal("0.423") + (income - pbb * Decimal("0.99")) * Decimal("0.20")
    if income <= pbb * Decimal("3.11"):
        return pbb * Decimal("0.77")
    if income <= pbb * Decimal("7.88"):
        return pbb * Decimal("0.77") - (income - pbb * Decimal("3.11")) * Decimal("0.10")
    return pbb * Decimal("0.293")


def enhanced_basic_deduction_part(income):
    pbb = Decimal("59200")
    if income <= pbb * Decimal("0.91"):
        return pbb * Decimal("0.687")
    if income <= pbb * Decimal("1.11"):
        return pbb * Decimal("0.885") - income * Decimal("0.20")
    if income <= pbb * Decimal("1.965"):
        return pbb * Decimal("0.600") + income * Decimal("0.057")
    if income <= pbb * Decimal("2.72"):
        return pbb * Decimal("0.333") + income * Decimal("0.1949")
    if income <= pbb * Decimal("3.11"):
        return income * Decimal("0.3949") - pbb * Decimal("0.212")
    if income <= pbb * Decimal("3.24"):
        return income * Decimal("0.4949") - pbb * Decimal("0.523")
    if income <= pbb * Decimal("5.00"):
        return income * Decimal("0.356") - pbb * Decimal("0.073")
    if income <= pbb * Decimal("7.88"):
        return pbb * Decimal("0.017") + income * Decimal("0.338")
    if income <= pbb * Decimal("8.08"):
        return pbb * Decimal("0.703") + income * Decimal("0.251")
    if income <= pbb * Decimal("11.16"):
        return pbb * Decimal("2.732")
    if income <= pbb * Decimal("12.84"):
        return pbb * Decimal("9.651") - income * Decimal("0.62")
    return pbb * Decimal("1.691")


def basic_deduction_amount(income_value, age_value):
    income = non_negative(income_value)
    age = int(age_value)
    ordinary = ordinary_basic_deduction_unrounded(income)
    enhanced = enhanced_basic_deduction_part(income) if age >= 66 else ZERO
    capped = decimal_min(income, ordinary + enhanced)
    amount = capped if capped == income else ceil_to_increment(capped, Decimal("100"))
    return amount


def basic_deduction(case):
    return {"amount": to_string(basic_deduction_amount(case["income"], case["age"]))}


def job_tax_credit_under_66(work_income, basic_deduction):
    pbb = Decimal("59200")
    threshold_0_91 = pbb * Decimal("0.91")
    threshold_3_24 = pbb * Decimal("3.24")
    threshold_8_08 = pbb * Decimal("8.08")
    if work_income <= threshold_0_91:
        return work_income - basic_deduction
    if work_income <= threshold_3_24:
        return threshold_0_91 + (work_income - threshold_0_91) * Decimal("0.3874") - basic_deduction
    if work_income <= threshold_8_08:
        return pbb * Decimal("1.813") + (work_income - threshold_3_24) * Decimal("0.251") - basic_deduction
    return pbb * Decimal("3.027") - basic_deduction


def job_tax_credit_over_66(work_income):
    pbb = Decimal("59200")
    if work_income <= pbb * Decimal("1.75"):
        return work_income * Decimal("0.22")
    if work_income <= pbb * Decimal("5.24"):
        return pbb * Decimal("0.2635") + work_income * Decimal("0.07")
    return pbb * Decimal("0.6293")


def job_tax_credit(case):
    income = non_negative(case["income"])
    age = int(case["age"])
    rate = non_negative(case["kommunalIncomeTaxRate"])
    rounded_income = floor_to_increment(income, Decimal("100"))
    basic_deduction = basic_deduction_amount(income, age)
    formula_base = job_tax_credit_over_66(rounded_income) if age >= 66 else job_tax_credit_under_66(rounded_income, basic_deduction)
    raw = (
        floor_to_krona(decimal_max(formula_base, ZERO))
        if age >= 66
        else floor_to_krona(decimal_max(formula_base, ZERO) * rate)
    )
    municipal_limit = floor_to_krona(decimal_max(rounded_income - basic_deduction, ZERO) * rate)
    total = decimal_min(raw, municipal_limit)
    return {"total": to_string(total)}


def earned_income_reduction(case):
    taxable_income = non_negative(case["taxableIncome"])
    if taxable_income > Decimal("240000"):
        total = Decimal("1500")
    else:
        total = floor_to_krona(decimal_max(taxable_income - Decimal("40000"), ZERO) * Decimal("0.0075"))
    return {"total": to_string(total)}


def regional_tax_reduction(case):
    adults = int(case["adults"])
    eligible = bool(case["eligible"])
    municipal_tax = non_negative(case["municipalTax"])
    total = Decimal("1675") * Decimal(adults) if eligible and municipal_tax > ZERO else ZERO
    return {"total": to_string(total)}


def property_fee(case):
    if case["housingType"] != "house":
        return ZERO
    assessed_value = non_negative(case.get("propertyAssessmentValueSek", 0))
    if assessed_value == ZERO:
        return ZERO
    return decimal_min(assessed_value * Decimal("0.0075"), Decimal("10425"))


def apply_reduction_order(reductions, total_tax, income_tax, municipal_tax):
    category_order = {
        "generalPensionFee": 2,
        "jobTaxCredit": 3,
        "earnedIncome": 5,
        "regionalTaxReduction": 6,
        "capitalDeficit": 7,
        "rotRut": 8,
        "greenTech": 9,
    }
    municipal_only = {"jobTaxCredit", "earnedIncome", "regionalTaxReduction"}
    income_only = {"generalPensionFee"}
    remaining_total = non_negative(total_tax)
    remaining_income = non_negative(income_tax if income_tax is not None else total_tax)
    remaining_municipal = non_negative(municipal_tax)
    applied = {}

    for reduction in sorted(reductions, key=lambda item: category_order[item["category"]]):
        generated = non_negative(reduction["generated"])
        theoretical = non_negative(reduction["theoretical"])
        capped = decimal_min(generated, theoretical)
        if reduction["category"] in municipal_only:
            available = decimal_min(decimal_min(remaining_municipal, remaining_income), remaining_total)
        elif reduction["category"] in income_only:
            available = decimal_min(remaining_income, remaining_total)
        else:
            available = remaining_total
        usable = decimal_min(capped, available)
        unused = decimal_max(capped - usable, ZERO)
        remaining_total = decimal_max(remaining_total - usable, ZERO)
        remaining_income = decimal_max(remaining_income - usable, ZERO)
        remaining_municipal = decimal_max(remaining_municipal - usable, ZERO)
        applied[reduction["id"]] = {"usable": usable, "unused": unused}

    return applied


def full_scenario(case):
    adults = int(case["adults"])
    age = int(case["age"])
    if "adultMonthlyIncomesSek" in case:
        if len(case["adultMonthlyIncomesSek"]) != adults:
            raise ValueError("adultMonthlyIncomesSek length must equal adults")
        annual_incomes = [non_negative(monthly_income) * Decimal(12) for monthly_income in case["adultMonthlyIncomesSek"]]
    else:
        monthly_income = non_negative(case["monthlyEmploymentIncomeSek"])
        annual_incomes = [monthly_income * Decimal(12) for _ in range(adults)]
    annual_employment_income = sum(annual_incomes, ZERO)
    municipal_rate = non_negative(case["kommunalskattRate"]) + non_negative(case["regionskattRate"])

    taxable_total = ZERO
    municipal_tax_total = ZERO
    state_tax_total = ZERO
    public_service_total = ZERO
    general_pension_fee_total = ZERO
    job_tax_credit_total = ZERO
    earned_income_reduction_total = ZERO

    for annual_income in annual_incomes:
        basic = basic_deduction_amount(annual_income, age)
        taxable = decimal_max(annual_income - basic, ZERO)
        taxable_total += taxable
        municipal_tax_total += floor_to_krona(taxable * municipal_rate)
        state_tax_total += Decimal(state_income_tax({"taxableIncome": taxable})["total"])
        public_service_total += Decimal(public_service({"taxableIncome": taxable})["total"])
        general_pension_fee_total += Decimal(general_pension_fee({"income": annual_income})["reduction"])
        job_tax_credit_total += Decimal(
            job_tax_credit(
                {
                    "age": age,
                    "income": annual_income,
                    "kommunalIncomeTaxRate": municipal_rate,
                }
            )["total"]
        )
        earned_income_reduction_total += Decimal(earned_income_reduction({"taxableIncome": taxable})["total"])

    regional_total = Decimal(
        regional_tax_reduction(
            {
                "adults": adults,
                "eligible": bool(case["regionalTaxReductionEligible"]),
                "municipalTax": municipal_tax_total,
            }
        )["total"]
    )
    interest_total = Decimal(
        interest_household(
            {
                "adults": adults,
                "annualCapitalIncome": case["annualCapitalIncomeSek"],
                "interestRate": case["mortgageInterestRate"],
                "mortgageAmount": case["mortgageAmountSek"],
                "otherCapitalExpenses": case["otherCapitalExpensesSek"],
            }
        )["total"]
    )
    rot_rut_total = Decimal(
        rot_rut(
            {
                "adults": adults,
                "housingType": case["housingType"],
                "rotLabourCost": case["rotLabourCostSek"],
                "rutLabourCost": case["rutLabourCostSek"],
            }
        )["total"]
    )
    green_total = Decimal(
        green_tech(
            {
                "adults": adults,
                "batteryCost": case["batteryCostSek"],
                "chargingPointCost": case["chargingPointCostSek"],
                "existingSolar": case["existingSolar"],
                "housingType": case["housingType"],
                "solarCost": case["solarCostSek"],
            }
        )["total"]
    )
    investor_total = Decimal(
        investor(
            {
                "adults": adults,
                "qualifiedInvestment": case["qualifiedInvestmentSek"],
            }
        )["total"]
    )
    property_fee_total = property_fee(case)
    income_tax_total = municipal_tax_total + state_tax_total
    total_reducible_tax = income_tax_total + property_fee_total
    applied = apply_reduction_order(
        [
            {
                "category": "generalPensionFee",
                "generated": general_pension_fee_total,
                "id": "generalPensionFeeReduction",
                "theoretical": Decimal("47100") * Decimal(adults),
            },
            {
                "category": "jobTaxCredit",
                "generated": job_tax_credit_total,
                "id": "jobTaxCredit",
                "theoretical": job_tax_credit_total,
            },
            {
                "category": "earnedIncome",
                "generated": earned_income_reduction_total,
                "id": "earnedIncomeReduction",
                "theoretical": Decimal("1500") * Decimal(adults),
            },
            {
                "category": "regionalTaxReduction",
                "generated": regional_total,
                "id": "regionalTaxReduction",
                "theoretical": Decimal("1675") * Decimal(adults),
            },
            {
                "category": "capitalDeficit",
                "generated": interest_total + investor_total,
                "id": "capitalDeficitCombined",
                "theoretical": interest_total + (Decimal("195000") * Decimal(adults)),
            },
            {
                "category": "rotRut",
                "generated": rot_rut_total,
                "id": "rotRut",
                "theoretical": Decimal("75000") * Decimal(adults),
            },
            {
                "category": "greenTech",
                "generated": green_total,
                "id": "greenTech",
                "theoretical": Decimal("50000") * Decimal(adults),
            },
        ],
        total_reducible_tax,
        income_tax_total,
        municipal_tax_total,
    )
    combined_capital = interest_total + investor_total
    combined_applied = applied["capitalDeficitCombined"]
    if combined_capital == ZERO:
        interest_usable = ZERO
        investor_usable = ZERO
    else:
        interest_usable = decimal_min(
            interest_total,
            combined_applied["usable"] * interest_total / combined_capital,
        )
        investor_usable = decimal_min(investor_total, combined_applied["usable"] - interest_usable)
    ordered_usable = sum((entry["usable"] for entry in applied.values()), ZERO)
    ordered_unused = sum((entry["unused"] for entry in applied.values()), ZERO)
    total_generated = (
        general_pension_fee_total
        + job_tax_credit_total
        + earned_income_reduction_total
        + regional_total
        + interest_total
        + rot_rut_total
        + green_total
        + investor_total
    )
    total_usable = ordered_usable

    return {
        "annualEmploymentIncome": to_string(annual_employment_income),
        "capitalDeficitUsable": to_string(interest_usable),
        "earnedIncomeReductionUsable": to_string(applied["earnedIncomeReduction"]["usable"]),
        "generalPensionFeeUsable": to_string(applied["generalPensionFeeReduction"]["usable"]),
        "greenTechUsable": to_string(applied["greenTech"]["usable"]),
        "investorUsable": to_string(investor_usable),
        "jobTaxCreditUsable": to_string(applied["jobTaxCredit"]["usable"]),
        "municipalIncomeTax": to_string(municipal_tax_total),
        "propertyFee": to_string(property_fee_total),
        "publicServiceFee": to_string(public_service_total),
        "regionalTaxReductionUsable": to_string(applied["regionalTaxReduction"]["usable"]),
        "rotRutUsable": to_string(applied["rotRut"]["usable"]),
        "stateIncomeTax": to_string(state_tax_total),
        "taxableEarnedIncome": to_string(taxable_total),
        "totalGeneratedReduction": to_string(total_generated),
        "totalReducibleTax": to_string(total_reducible_tax),
        "totalUnusedReduction": to_string(ordered_unused),
        "totalUsableReduction": to_string(total_usable),
    }


def handle(case):
    kind = case["kind"]
    if kind == "rotRut":
        return rot_rut(case)
    if kind == "greenTech":
        return green_tech(case)
    if kind == "investor":
        return investor(case)
    if kind == "interestHousehold":
        return interest_household(case)
    if kind == "stateIncomeTax":
        return state_income_tax(case)
    if kind == "publicService":
        return public_service(case)
    if kind == "generalPensionFee":
        return general_pension_fee(case)
    if kind == "basicDeduction":
        return basic_deduction(case)
    if kind == "jobTaxCredit":
        return job_tax_credit(case)
    if kind == "earnedIncomeReduction":
        return earned_income_reduction(case)
    if kind == "regionalTaxReduction":
        return regional_tax_reduction(case)
    if kind == "fullScenario":
        return full_scenario(case)
    raise ValueError(f"Unknown case kind: {kind}")


def main():
    payload = json.load(sys.stdin)
    results = [handle(case) for case in payload["cases"]]
    json.dump({"results": results}, sys.stdout)


if __name__ == "__main__":
    main()
