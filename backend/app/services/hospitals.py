"""Read-only multi-branch Bangladesh hospital directory. No production table is created."""

from app.data.bd_private_hospitals import hospital_records

SPECIALTIES = [
    "Cardiology",
    "Diabetology / Endocrinology",
    "Neurology",
    "Nephrology",
    "Oncology",
    "Gynecology",
    "Pediatrics",
    "Orthopedics",
    "Medicine",
    "Surgery",
    "Dermatology",
    "Emergency services",
]


def _match(value, selected):
    if not selected or selected == "ALL":
        return True
    return (value or "") == selected


def list_hospitals(
    q: str = "",
    division: str = "",
    district: str = "",
    thana: str = "",
    area: str = "",
    hospital: str = "",
    branch: str = "",
    specialty: str = "",
    network: str = "",
    emergency_only: str = "",
):
    all_rows = hospital_records()
    query = (q or "").strip().lower()
    want_emergency = str(emergency_only).strip().lower() in {"1", "true", "yes"}
    selected = []

    for row in all_rows:
        if not _match(row["division"], division):
            continue
        if not _match(row["district"], district):
            continue
        if thana and thana != "ALL" and row["thana"] != thana:
            continue
        if area and area != "ALL" and row["area"] != area:
            continue
        if network and network != "ALL" and row["network_name"] != network:
            continue
        if hospital and hospital != "ALL" and row["hospital_name"] != hospital and row["network_name"] != hospital:
            continue
        if branch and branch != "ALL" and row["branch_name"] != branch:
            continue
        if specialty and specialty != "ALL" and specialty not in row["specialties"]:
            continue
        if want_emergency and not row.get("emergency_24_7"):
            continue
        if query:
            hay = " ".join([
                row["hospital_name"],
                row.get("hospital_name_bn", ""),
                row["branch_name"],
                row.get("branch_name_bn", ""),
                row.get("network_name", ""),
                row.get("division", ""),
                row.get("district", ""),
                row.get("thana") or "",
                row.get("area") or "",
                row.get("address") or "",
                row.get("hotline") or "",
                row.get("phone") or "",
                " ".join(row.get("specialties", [])),
            ]).lower()
            if query not in hay:
                continue
        selected.append(row)

    district_map = {}
    network_map = {}
    for row in all_rows:
        d_key = (row["district"], row["division"])
        district_map[d_key] = district_map.get(d_key, 0) + 1
        net = row["network_name"]
        network_map[net] = network_map.get(net, 0) + 1

    district_counts = [
        {"district": dist, "division": div, "count": cnt}
        for (dist, div), cnt in sorted(district_map.items(), key=lambda x: (-x[1], x[0][0]))
    ]
    multi_branch_networks = [
        {"network_name": net, "count": cnt}
        for net, cnt in sorted(network_map.items(), key=lambda x: (-x[1], x[0]))
        if cnt > 1
    ]

    any_specialty = any(row["specialties"] for row in all_rows)
    return {
        "count": len(selected),
        "total_curated": len(all_rows),
        "ranking": False,
        "specialty_requested": bool(specialty and specialty != "ALL"),
        "specialty_data_available": any_specialty,
        "description": "A curated multi-branch directory of prominent hospitals and diagnostic centres across all 8 divisions of Bangladesh. Not a ranking.",
        "hospitals": selected,
        "specialties": SPECIALTIES,
        "district_counts": district_counts,
        "multi_branch_networks": multi_branch_networks,
        "specialty_note": "Listed specialties reflect core public hospital/diagnostic departments. Call the hotline to confirm specific consultant chamber hours.",
        "address_note": "Publicly listed street addresses and hotlines are provided for navigation. Always confirm emergency bed availability by phone before travel.",
        "governance": "NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED",
    }


def hospital_detail(hospital_id: str):
    all_rows = hospital_records()
    target = None
    for row in all_rows:
        if row["id"] == hospital_id:
            target = row
            break
    if not target:
        return None

    network_branches = [
        {
            "id": r["id"],
            "hospital_name": r["hospital_name"],
            "hospital_name_bn": r.get("hospital_name_bn", r["hospital_name"]),
            "branch_name": r["branch_name"],
            "branch_name_bn": r.get("branch_name_bn", r["branch_name"]),
            "facility_type": r.get("facility_type"),
            "division": r["division"],
            "district": r["district"],
            "area": r["area"],
            "address": r["address"],
            "hotline": r["hotline"],
            "phone": r["phone"],
            "emergency_24_7": r.get("emergency_24_7", False),
            "is_current": r["id"] == target["id"],
        }
        for r in all_rows
        if r["network_name"] == target["network_name"]
    ]

    same_city_others = [
        {
            "id": r["id"],
            "network_name": r["network_name"],
            "hospital_name": r["hospital_name"],
            "hospital_name_bn": r.get("hospital_name_bn", r["hospital_name"]),
            "branch_name": r["branch_name"],
            "branch_name_bn": r.get("branch_name_bn", r["branch_name"]),
            "facility_type": r.get("facility_type"),
            "area": r["area"],
            "thana": r["thana"],
            "address": r["address"],
            "hotline": r["hotline"],
            "phone": r["phone"],
            "emergency_24_7": r.get("emergency_24_7", False),
        }
        for r in all_rows
        if r["district"] == target["district"] and r["id"] != target["id"]
    ]
    same_city_others.sort(key=lambda r: (0 if r["area"] == target["area"] else 1, r["hospital_name"]))

    return {
        **target,
        "network_branches": network_branches,
        "same_city_branches": same_city_others[:12],
        "same_city_total": len(same_city_others) + 1,
    }


def filter_options(division: str = "", district: str = "", thana: str = "", area: str = "", hospital: str = "", network: str = ""):
    all_rows = hospital_records()
    rows = all_rows
    if division:
        rows = [row for row in rows if row["division"] == division]
    districts = sorted({row["district"] for row in rows})
    if district:
        rows = [row for row in rows if row["district"] == district]
    thanas = sorted({row["thana"] for row in rows if row["thana"]})
    if thana:
        rows = [row for row in rows if row["thana"] == thana]
    areas = sorted({row["area"] for row in rows if row["area"]})
    if area:
        rows = [row for row in rows if row["area"] == area]
    networks = sorted({row["network_name"] for row in rows})
    if network:
        rows = [row for row in rows if row["network_name"] == network]
    names = sorted({row["hospital_name"] for row in rows})
    if hospital:
        rows = [row for row in rows if row["hospital_name"] == hospital or row["network_name"] == hospital]
    branches = sorted({row["branch_name"] for row in rows})
    divisions = sorted({row["division"] for row in all_rows})
    return {
        "divisions": divisions,
        "districts": districts,
        "thanas": thanas,
        "areas": areas,
        "networks": networks,
        "hospitals": names,
        "branches": branches,
    }
