def calculate_backlog(target, prev_backlog, disbursed, cashback):

    cashback_deduction = (cashback / 2000) * 100000

    effective_disbursed = disbursed - cashback_deduction

    required_amount = target + prev_backlog

    new_backlog = required_amount - effective_disbursed

    if new_backlog < 0:
        new_backlog = 0

    return {
        "cashback_deduction": round(cashback_deduction),
        "effective_disbursed": round(effective_disbursed),
        "new_backlog": round(new_backlog)
    }