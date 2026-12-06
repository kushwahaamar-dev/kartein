#!/usr/bin/env python3
"""
Formal verification of Kartein spending firewall invariants using Z3.

Models the exact decision logic of the hardened src/lib/policy-engine.ts
and proves (UNSAT on negation) 8 core domain safety invariants:
  I1. Fail-closed on non-positive amounts (amount <= 0)
  I2. Fail-closed on non-active agents (frozen & paused)
  I3. Denylist-over-allowlist precedence
  I4. Allowlist enforcement when non-empty
  I5. k-step (k=5) sequential spending conservation (monotonic & capped)
  I6. Category limit enforcement (including zero-limit forbidden categories)
  I7. Time-window soundness (normal, overnight, and out-of-range fail-closed)
  I8. Approval completeness (approved => all safety predicates hold)
"""

import sys
from z3 import And, Bool, If, Int, Not, Or, Real, Solver, sat, unsat

STATUS_ACTIVE = 0
STATUS_FROZEN = 1
STATUS_PAUSED = 2


def policy_approved(
    status,
    amount,
    max_per_tx,
    daily_spent,
    daily_cap,
    spent,
    budget,
    whitelist_nonempty,
    in_whitelist,
    in_blocklist,
    has_cat_limit,
    cat_limit,
    time_enabled,
    hour,
    start_hour,
    end_hour,
):
    """Exact logical model of hardened src/lib/policy-engine.ts checkPolicy()."""
    c1_active = status == STATUS_ACTIVE
    c1b_positive = amount > 0
    c2_max_tx = amount <= max_per_tx
    c3_daily = daily_spent + amount <= daily_cap
    c4_budget = spent + amount <= budget
    c5_whitelist = Or(Not(whitelist_nonempty), in_whitelist)
    c6_blocklist = Not(in_blocklist)
    c7_category = Or(Not(has_cat_limit), amount <= cat_limit)

    valid_time_range = And(
        hour >= 0, hour < 24,
        start_hour >= 0, start_hour <= 24,
        end_hour >= 0, end_hour <= 24,
    )
    in_window = If(
        start_hour <= end_hour,
        And(hour >= start_hour, hour < end_hour),
        Or(hour >= start_hour, hour < end_hour),
    )
    c8_time = Or(Not(time_enabled), And(valid_time_range, in_window))

    return And(
        c1_active,
        c1b_positive,
        c2_max_tx,
        c3_daily,
        c4_budget,
        c5_whitelist,
        c6_blocklist,
        c7_category,
        c8_time,
    )


def make_vars(prefix: str = ""):
    return (
        Int(f"{prefix}status"),
        Real(f"{prefix}amount"),
        Real(f"{prefix}max_per_tx"),
        Real(f"{prefix}daily_spent"),
        Real(f"{prefix}daily_cap"),
        Real(f"{prefix}spent"),
        Real(f"{prefix}budget"),
        Bool(f"{prefix}wl_ne"),
        Bool(f"{prefix}in_wl"),
        Bool(f"{prefix}in_bl"),
        Bool(f"{prefix}has_cat"),
        Real(f"{prefix}cat_lim"),
        Bool(f"{prefix}t_en"),
        Int(f"{prefix}hr"),
        Int(f"{prefix}sh"),
        Int(f"{prefix}eh"),
    )


def prove(name: str, solver: Solver) -> bool:
    res = solver.check()
    if res == unsat:
        print(f"  [PROVED / UNSAT] {name}")
        return True
    elif res == sat:
        print(f"  [COUNTEREXAMPLE / SAT] {name}")
        print(f"    Model: {solver.model()}")
        return False
    else:
        print(f"  [UNKNOWN] {name}")
        return False


def main() -> int:
    print("=== Kartein Z3 Formal Verification (Hardened policy-engine.ts) ===")
    all_ok = True

    # I1: Fail-closed on non-positive amounts
    s = Solver()
    v = make_vars("i1_")
    s.add(v[1] <= 0, policy_approved(*v))
    all_ok &= prove("I1: Non-positive amounts (amount <= 0) are always rejected", s)

    # I2: Fail-closed on non-active agents (frozen, paused, or any non-active status)
    s = Solver()
    v = make_vars("i2_")
    s.add(v[0] != STATUS_ACTIVE, policy_approved(*v))
    all_ok &= prove("I2: Non-active agents (frozen/paused) are always rejected", s)

    # I3: Denylist overrides allowlist
    s = Solver()
    v = make_vars("i3_")
    s.add(v[9] == True, v[8] == True, v[7] == True, policy_approved(*v))
    all_ok &= prove("I3: Denylist strictly overrides allowlist", s)

    # I4: Non-empty allowlist rejects non-whitelisted recipients
    s = Solver()
    v = make_vars("i4_")
    s.add(v[7] == True, v[8] == False, policy_approved(*v))
    all_ok &= prove("I4: Non-empty allowlist rejects non-whitelisted recipients", s)

    # I5: 5-step sequential spending conservation (mixing approved & blocked txs)
    s = Solver()
    budget, daily_cap, max_per_tx = Real("budget"), Real("daily_cap"), Real("max_per_tx")
    spent0, daily0 = Real("spent0"), Real("daily0")
    s.add(
        budget >= 0, daily_cap >= 0, max_per_tx >= 0,
        spent0 >= 0, spent0 <= budget,
        daily0 >= 0, daily0 <= daily_cap,
    )
    cur_spent, cur_daily = spent0, daily0
    violations = []
    for k in range(5):
        ak = Real(f"a_{k}")
        status_k = Int(f"st_{k}")
        wl_ne_k, in_wl_k, in_bl_k = Bool(f"wlne_{k}"), Bool(f"inwl_{k}"), Bool(f"inbl_{k}")
        has_cat_k, cat_lim_k = Bool(f"hc_{k}"), Real(f"cl_{k}")
        t_en_k = Bool(f"ten_{k}")
        hr_k, sh_k, eh_k = Int(f"hr_{k}"), Int(f"sh_{k}"), Int(f"eh_{k}")

        ok_k = policy_approved(
            status_k, ak, max_per_tx, cur_daily, daily_cap, cur_spent, budget,
            wl_ne_k, in_wl_k, in_bl_k, has_cat_k, cat_lim_k,
            t_en_k, hr_k, sh_k, eh_k,
        )
        next_spent = If(ok_k, cur_spent + ak, cur_spent)
        next_daily = If(ok_k, cur_daily + ak, cur_daily)

        # Violation if spend decreases, exceeds budget, or exceeds daily cap
        violations.append(next_spent < cur_spent)
        violations.append(next_daily < cur_daily)
        violations.append(next_spent > budget)
        violations.append(next_daily > daily_cap)
        cur_spent, cur_daily = next_spent, next_daily

    s.add(Or(*violations))
    all_ok &= prove("I5: 5-step sequential spending conservation (monotonic & bounded)", s)

    # I6: Category limit enforcement (including forbidden category limit == 0)
    s = Solver()
    v = make_vars("i6_")
    s.add(v[10] == True, Or(v[1] > v[11], v[11] == 0), policy_approved(*v))
    all_ok &= prove("I6: Category limit (and forbidden limit=0) always enforced", s)

    # I7: Time-window soundness (out-of-window or out-of-range hour/bounds rejected)
    s = Solver()
    v = make_vars("i7_")
    t_en, hr, sh, eh = v[12], v[13], v[14], v[15]
    valid_bounds = And(hr >= 0, hr < 24, sh >= 0, sh <= 24, eh >= 0, eh <= 24)
    outside_window = If(
        sh <= eh,
        Or(hr < sh, hr >= eh),
        And(hr < sh, hr >= eh),
    )
    s.add(t_en == True, Or(Not(valid_bounds), outside_window), policy_approved(*v))
    all_ok &= prove("I7: Time-window soundness (normal, overnight & invalid-range fail-closed)", s)

    # I8: Approval completeness (approval implies ALL safety predicates hold)
    s = Solver()
    v = make_vars("i8_")
    status, amount, max_per_tx, daily_spent, daily_cap, spent, budget = v[0:7]
    wl_ne, in_wl, in_bl, has_cat, cat_lim, t_en, hr, sh, eh = v[7:16]
    all_safe = And(
        status == STATUS_ACTIVE,
        amount > 0,
        amount <= max_per_tx,
        daily_spent + amount <= daily_cap,
        spent + amount <= budget,
        Not(in_bl),
        Or(Not(wl_ne), in_wl),
        Or(Not(has_cat), amount <= cat_lim),
    )
    s.add(policy_approved(*v), Not(all_safe))
    all_ok &= prove("I8: Approval completeness (approved => all safety predicates hold)", s)

    if all_ok:
        print("ALL 8 INVARIANTS PROVED (UNSAT on negation).")
        return 0
    else:
        print("VERIFICATION FAILED: counterexample found.")
        return 1


if __name__ == "__main__":
    sys.exit(main())
