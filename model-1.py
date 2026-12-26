import copy, glob, inspect, json, os
import pandas as pd
import nasem_dairy as nd

DIET, ANIMAL, EQ, INF = nd.demo("lactating_cow_test")
LAST = None
KEYS = ["Mlk_Prod_comp", "Mlk_Prod_MPalow", "Mlk_Prod_NEalow", "An_MEIn", "Trg_MEuse",
        "An_MPIn_g", "An_MPuse_g_Trg", "An_RDPIn_g", "An_DCADmeq"]

def plain(v):
    return v.item() if hasattr(v, "item") else v

def read_library():
    found = []
    for path in glob.glob(os.path.join(os.path.dirname(nd.__file__), "**", "*.csv"), recursive=True):
        df = pd.read_csv(path)
        if "Fd_Name" in df.columns and "Fd_CP" in df.columns:
            found.append(df)
    return max(found, key=len) if found else pd.DataFrame(columns=["Fd_Name"])

LIB = read_library()

def feed_names():
    return sorted(LIB["Fd_Name"].dropna().astype(str).unique().tolist())

def feed_dm():
    if "Fd_DM" not in LIB.columns:
        return {n: 100.0 for n in feed_names()}
    return {str(n): (float(v) if pd.notna(v) and 0 < float(v) <= 100 else 100.0)
            for n, v in zip(LIB["Fd_Name"], LIB["Fd_DM"]) if pd.notna(n)}

def text_choices():
    return {c: sorted(LIB[c].dropna().astype(str).unique().tolist())
            for c in LIB.columns if c != "Fd_Name" and not pd.api.types.is_numeric_dtype(LIB[c])}

def get_feed(name):
    row = LIB[LIB["Fd_Name"] == name]
    if row.empty:
        raise ValueError("Feed not found: " + name)
    return json.dumps({k: (None if pd.isna(v) else plain(v)) for k, v in row.iloc[0].items()}, default=str)

def library_argument(df):
    params = inspect.signature(nd.nasem).parameters
    for name in ("feed_library_df", "feed_library"):
        if name in params:
            return {name: df}
    if "feed_library_path" in params:
        df.to_csv("/tmp/feed_library.csv", index=False)
        return {"feed_library_path": "/tmp/feed_library.csv"}
    raise RuntimeError("This nasem_dairy version does not accept an edited feed library. Parameters: " + ", ".join(params))

def edited_library(feeds):
    rows = pd.DataFrame(list(feeds.values())).reindex(columns=LIB.columns)
    for c in LIB.columns:
        if pd.api.types.is_numeric_dtype(LIB[c]):
            rows[c] = pd.to_numeric(rows[c], errors="coerce")
    return pd.concat([LIB[~LIB["Fd_Name"].isin(feeds)], rows], ignore_index=True)

def defaults():
    return json.dumps({"diet": DIET.to_dict("records"),
                       "animal": {k: plain(v) for k, v in ANIMAL.items()},
                       "feeds": feed_names(), "dm": feed_dm(),
                       "columns": list(LIB.columns), "choices": text_choices()}, default=str)

def run(diet_json, animal_json, feeds_json="{}"):
    global LAST
    diet = pd.DataFrame(json.loads(diet_json))
    animal = copy.deepcopy(ANIMAL)
    animal.update(json.loads(animal_json))
    # Intake is what the user entered, so feed cost and nutrition describe the same ration.
    animal["DMI"] = float(diet["kg_user"].sum())
    equations = copy.deepcopy(EQ)
    if "DMIn_eqn" in equations:
        equations["DMIn_eqn"] = 0
    def model(**library):
        return nd.nasem(user_diet=diet.copy(), animal_input=copy.deepcopy(animal),
                        equation_selection=copy.deepcopy(equations),
                        infusion_input=copy.deepcopy(INF), **library)

    feeds = json.loads(feeds_json)
    differs = False
    if feeds:
        # Self-check: an untouched copy of the library must reproduce the built-in result
        # for the feeds in this diet that were not edited.
        probe = diet[~diet.iloc[:, 0].isin(feeds)]
        if len(probe):
            full, diet = diet, probe
            a = float(model().get_value("Mlk_Prod_comp"))
            b = float(model(**library_argument(LIB.copy())).get_value("Mlk_Prod_comp"))
            differs = abs(a - b) > 0.01
            diet = full
        LAST = model(**library_argument(edited_library(feeds)))
    else:
        LAST = model()
    res = {k: plain(LAST.get_value(k)) for k in KEYS}
    res.update(amino_acids(LAST, res["An_MPIn_g"]))
    try:
        fat_g, milk = float(LAST.get_value("Mlk_Fat_g")), float(res["Mlk_Prod_comp"])
        if fat_g > 0 and milk > 0:
            res["Pred_Fat"] = fat_g / milk / 10
    except (TypeError, ValueError, KeyError):
        pass
    if differs:
        res["Lib_Differs"] = True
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
