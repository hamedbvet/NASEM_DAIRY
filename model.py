import copy, glob, json, os
import pandas as pd
import nasem_dairy as nd

DIET, ANIMAL, EQ, INF = nd.demo("lactating_cow_test")
LAST = None
KEYS = ["Mlk_Prod_comp", "Mlk_Prod_MPalow", "Mlk_Prod_NEalow", "An_MEIn", "Trg_MEuse",
        "An_MPIn_g", "An_MPuse_g_Trg", "An_RDPIn_g", "An_DCADmeq"]

def plain(v):
    return v.item() if hasattr(v, "item") else v

def feed_names():
    for path in glob.glob(os.path.join(os.path.dirname(nd.__file__), "**", "*feed_library*.csv"), recursive=True):
        df = pd.read_csv(path)
        if "Fd_Name" in df.columns:
            return sorted(df["Fd_Name"].dropna().astype(str).unique().tolist())
    return []

def feed_dm():
    for path in glob.glob(os.path.join(os.path.dirname(nd.__file__), "**", "*feed_library*.csv"), recursive=True):
        df = pd.read_csv(path)
        if "Fd_Name" in df.columns:
            dm = df["Fd_DM"] if "Fd_DM" in df.columns else [None] * len(df)
            return {str(n): (float(v) if pd.notna(v) and 0 < float(v) <= 100 else 100.0)
                    for n, v in zip(df["Fd_Name"], dm) if pd.notna(n)}
    return {}

def defaults():
    return json.dumps({"diet": DIET.to_dict("records"),
                       "animal": {k: plain(v) for k, v in ANIMAL.items()},
                       "feeds": feed_names(), "dm": feed_dm()}, default=str)

def run(diet_json, animal_json):
    global LAST
    diet = pd.DataFrame(json.loads(diet_json))
    animal = copy.deepcopy(ANIMAL)
    animal.update(json.loads(animal_json))
    # Intake is what the user entered, so feed cost and nutrition describe the same ration.
    animal["DMI"] = float(diet["kg_user"].sum())
    equations = copy.deepcopy(EQ)
    if "DMIn_eqn" in equations:
        equations["DMIn_eqn"] = 0
    LAST = nd.nasem(user_diet=diet, animal_input=animal,
                    equation_selection=equations, infusion_input=copy.deepcopy(INF))
    res = {k: plain(LAST.get_value(k)) for k in KEYS}
    res.update(amino_acids(LAST, res["An_MPIn_g"]))
    try:
        fat_g, milk = float(LAST.get_value("Mlk_Fat_g")), float(res["Mlk_Prod_comp"])
        if fat_g > 0 and milk > 0:
            res["Pred_Fat"] = fat_g / milk / 10
    except (TypeError, ValueError, KeyError):
        pass
    return json.dumps(res, default=str)

def amino_acids(out, mp):
    res = {}
    for aa in ("Met", "Lys"):
        for k in (f"Dt_{aa}In", f"Dt_{aa}RUPIn", f"Dt_Id{aa}RUPIn", f"An_Id{aa}In"):
            try:
                res[k] = float(out.get_value(k))
            except (TypeError, ValueError, KeyError):
                pass
        total = res.get(f"An_Id{aa}In")
        if total is not None and mp:
            res[f"{aa}_pctMP"] = total / mp * 100
    if res.get("An_IdMetIn") and "An_IdLysIn" in res:
        res["Lys_Met"] = res["An_IdLysIn"] / res["An_IdMetIn"]
    return res

def search(term):
    if LAST is None:
        return "[]"
    df = LAST.search(term)
    return json.dumps([[str(r["Name"]), str(r["Value"])[:80]] for _, r in df.head(60).iterrows()])
