#!/usr/bin/env /opt/anaconda3/bin/python3
"""
Parse official ISU PyeongChang 2018 Men Single Skating data from:
  - data/SP.html
  - data/FS.html
  - data/protocol.pdf (pages 105-150)

Generates:
  - data/data.json
  - data/data.js (window.SKATING_DATA = ...;)

Runs mandatory mathematical assertions against official totals, TES, PCS,
judge trimmed means, and difficulty-tier sums.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import pdfplumber
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"

TOP5_NAMES = [
    "HANYU Yuzuru",
    "UNO Shoma",
    "FERNANDEZ Javier",
    "JIN Boyang",
    "CHEN Nathan",
]

NAME_ZH_MAP: dict[str, str] = {
    "HANYU Yuzuru": "羽生结弦",
    "UNO Shoma": "宇野昌磨",
    "FERNANDEZ Javier": "费尔南德斯",
    "JIN Boyang": "金博洋",
    "CHEN Nathan": "陈巍",
    "ZHOU Vincent": "周知方",
    "ALIEV Dmitri": "阿利耶夫",
    "KOLYADA Mikhail": "科利亚达",
    "CHAN Patrick": "陈伟群",
    "RIPPON Adam": "里蓬",
    "BYCHENKO Alexei": "拜琴科",
    "MESSING Keegan": "梅辛",
    "SAMOHIN Daniel": "萨莫欣",
    "HENDRICKX Jorik": "亨德里克斯",
    "CHA Junhwan": "车俊焕",
    "BREZINA Michal": "布雷齐纳",
    "GE Misha": "戈米沙",
    "TANAKA Keiji": "田中刑事",
    "VASILJEVS Deniss": "瓦西里耶夫斯",
    "KERRY Brendan": "凯里",
    "RIZZO Matteo": "里佐",
    "FENTZ Paul": "芬茨",
    "YAN Han": "闫涵",
    "KVITELASHVILI Morisi": "克维捷拉什维利",
    "YEE Julian Zhi Jie": "茹自杰",
    "BESSEGHIER Chafik": "贝塞吉耶",
    "TEN Denis": "丹尼斯·滕",
    "MARTINEZ Michael Christian": "马丁内斯",
    "MONTOYA Felipe": "蒙托亚",
    "PANIOT Yaroslav": "帕尼奥特",
}

PCS_COMPONENT_META = {
    "Skating Skills": ("ss", "滑行技术"),
    "Transitions": ("tr", "衔接"),
    "Performance": ("pe", "表演执行"),
    "Composition": ("co", "编排"),
    "Interpretation of the Music": ("in", "音乐诠释"),
}

TIER_LABEL_ZH = {
    "quad": "四周跳层",
    "triple": "三周半与三周跳层",
    "nonjump": "旋转与步法层",
}


def slugify_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def classify_element(code: str) -> tuple[str, str, bool, bool, str]:
    parts = code.split("+")
    is_quad = any(p.startswith("4") for p in parts)
    if is_quad:
        tier = "quad"
        is_jump = True
    elif any(p and p[0] in ("3", "2", "1") for p in parts):
        tier = "triple"
        is_jump = True
    else:
        tier = "nonjump"
        is_jump = False

    if is_jump:
        primary = re.sub(r"[<>!*]+$", "", parts[0])
        jump_type = primary
    elif code.startswith("StSq") or code.startswith("ChSq"):
        jump_type = "Step"
    else:
        jump_type = "Spin"

    return tier, TIER_LABEL_ZH[tier], is_quad, is_jump, jump_type


def parse_segment_html(html_path: Path, is_sp: bool) -> list[dict[str, Any]]:
    soup = BeautifulSoup(html_path.read_text(encoding="utf-8"), "lxml")
    rows_out: list[dict[str, Any]] = []
    seen_ranks: set[int] = set()

    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if not cells:
            continue
        if is_sp:
            # SP columns: Pl., Qual., Name, Nation, TSS, TES, '', PCS, SS, TR, PE, CO, IN, Ded., StN.
            if len(cells) != 15 or not cells[0].isdigit():
                continue
            rank = int(cells[0])
            qual = cells[1] == "Q"
            name = cells[2]
            noc = cells[3]
            tss, tes, pcs = float(cells[4]), float(cells[5]), float(cells[7])
            ss, tr_s, pe, co, in_s = (
                float(cells[8]),
                float(cells[9]),
                float(cells[10]),
                float(cells[11]),
                float(cells[12]),
            )
            ded = float(cells[13])
            stn = int(cells[14].lstrip("#"))
        else:
            # FS columns: Pl., Name, Nation, TSS, TES, '', PCS, SS, TR, PE, CO, IN, Ded., StN.
            if len(cells) != 14 or not cells[0].isdigit():
                continue
            rank = int(cells[0])
            qual = True
            name = cells[1]
            noc = cells[2]
            tss, tes, pcs = float(cells[3]), float(cells[4]), float(cells[6])
            ss, tr_s, pe, co, in_s = (
                float(cells[7]),
                float(cells[8]),
                float(cells[9]),
                float(cells[10]),
                float(cells[11]),
            )
            ded = float(cells[12])
            stn = int(cells[13].lstrip("#"))

        if rank in seen_ranks:
            continue
        seen_ranks.add(rank)
        rows_out.append(
            {
                "rank": rank,
                "qualified": qual,
                "name": name,
                "noc": noc,
                "stn": stn,
                "tss": round(tss, 2),
                "tes": round(tes, 2),
                "pcs": round(pcs, 2),
                "ded": round(ded, 2),
                "components": {
                    "ss": round(ss, 2),
                    "tr": round(tr_s, 2),
                    "pe": round(pe, 2),
                    "co": round(co, 2),
                    "in": round(in_s, 2),
                },
            }
        )

    rows_out.sort(key=lambda r: r["rank"])
    return rows_out


def parse_judges_panel(page_text: str) -> list[str]:
    found = re.findall(r"Judge No\.\s*(\d+)\s+(.+)", page_text)
    by_idx = {int(idx): name.strip() for idx, name in found}
    if len(by_idx) != 9:
        raise ValueError(f"Expected 9 judges, found {len(by_idx)}: {by_idx}")
    return [by_idx[i] for i in range(1, 10)]


def parse_final_results_p150(page_text: str) -> dict[str, dict[str, Any]]:
    final_map: dict[str, dict[str, Any]] = {}
    finalist_re = re.compile(
        r"^(\d+)\s+([A-Z]{2,}[A-Za-z'\- ]+?)\s+([A-Z]{3})\s+(\d+\.\d+)\s+(\d+)\s+(\d+)\s*$"
    )
    dnq_re = re.compile(
        r"^([A-Z]{2,}[A-Za-z'\- ]+?)\s+([A-Z]{3})\s+(\d+\.\d+)\s+(\d+)\s*$"
    )
    in_dnq = False
    for raw_line in page_text.splitlines():
        line = raw_line.strip()
        if line == "Final Not Reached":
            in_dnq = True
            continue
        if not in_dnq:
            m = finalist_re.match(line)
            if m:
                name = m.group(2).strip()
                final_map[name] = {
                    "finalRank": int(m.group(1)),
                    "noc": m.group(3),
                    "totalScore": round(float(m.group(4)), 2),
                    "spRank": int(m.group(5)),
                    "fsRank": int(m.group(6)),
                    "qualified": True,
                }
        else:
            m = dnq_re.match(line)
            if m:
                name = m.group(1).strip()
                sp_rank = int(m.group(4))
                final_map[name] = {
                    "finalRank": sp_rank,
                    "noc": m.group(2),
                    "totalScore": round(float(m.group(3)), 2),
                    "spRank": sp_rank,
                    "fsRank": None,
                    "qualified": False,
                }
    return final_map


def parse_protocol_details(
    pdf: pdfplumber.PDF, page_range: range, stage: str
) -> dict[str, dict[str, Any]]:
    header_re = re.compile(
        r"(?m)^(\d+)\s+([A-Z]{2,}[A-Za-z'\- ]+?)\s+([A-Z]{3})\s+(\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(\d+\.\d+)\s+(-?\d+\.\d+)\s*$"
    )
    elem_re = re.compile(
        r"^(\d+)\s+([A-Za-z0-9+*<>!]+)"
        r"(?:\s+(<<|<|e|!|\*|[<e!*]+))?"
        r"\s+(\d+\.\d+)(?:\s+(x))?"
        r"\s+(-?\d+\.\d+)"
        r"\s+((?:(?:-?\d+|-)\s+){9})(\d+\.\d+)\s*$"
    )
    pcs_re = re.compile(
        r"^(Skating Skills|Transitions|Performance|Composition|Interpretation of the Music)\s+(\d+\.\d+)\s+((?:\d+\.\d+\s+){9})(\d+\.\d+)\s*$"
    )
    ded_re = re.compile(r"^Deductions:\s*(.+)$")

    programs: dict[str, dict[str, Any]] = {}
    for pno in page_range:
        txt = pdf.pages[pno - 1].extract_text()
        matches = list(header_re.finditer(txt))
        for idx, m in enumerate(matches):
            start = m.start()
            end = matches[idx + 1].start() if idx + 1 < len(matches) else len(txt)
            block = txt[start:end]

            rank = int(m.group(1))
            name = m.group(2).strip()
            noc = m.group(3)
            stn = int(m.group(4))
            tss = round(float(m.group(5)), 2)
            tes = round(float(m.group(6)), 2)
            pcs = round(float(m.group(7)), 2)
            ded_header = round(abs(float(m.group(8))), 2)

            elements: list[dict[str, Any]] = []
            pcs_details: list[dict[str, Any]] = []
            ded_line_val = None

            for raw_line in block.splitlines():
                line = raw_line.strip()
                em = elem_re.match(line)
                if em:
                    order = int(em.group(1))
                    code = em.group(2)
                    info = em.group(3) or ""
                    bv = round(float(em.group(4)), 2)
                    bonus = em.group(5) == "x"
                    goe = round(float(em.group(6)), 2)
                    raw_tokens = em.group(7).split()
                    judges: list[int | None] = [
                        None if tok == "-" else int(tok) for tok in raw_tokens
                    ]
                    score = round(float(em.group(8)), 2)

                    if all(j is not None for j in judges):
                        j_ints = [int(j) for j in judges if j is not None]
                        sorted_j = sorted(j_ints)
                        trimmed_mean = round(sum(sorted_j[1:-1]) / 7.0, 2)
                        spread = max(j_ints) - min(j_ints)
                        unanimous = len(set(j_ints)) == 1
                    else:
                        trimmed_mean = None
                        spread = None
                        unanimous = False

                    tier, tier_label_zh, is_quad, is_jump, jump_type = classify_element(code)
                    skater_id = slugify_name(name)
                    elements.append(
                        {
                            "key": f"{skater_id}:{stage}:{order}",
                            "skaterId": skater_id,
                            "skaterName": name,
                            "skaterNameZh": NAME_ZH_MAP.get(name, name),
                            "stage": stage,
                            "order": order,
                            "code": code,
                            "info": info,
                            "bv": bv,
                            "bonus": bonus,
                            "goe": goe,
                            "score": score,
                            "judges": judges,
                            "trimmedMeanGrade": trimmed_mean,
                            "judgeSpread": spread,
                            "unanimous": unanimous,
                            "tier": tier,
                            "tierLabelZh": tier_label_zh,
                            "isQuad": is_quad,
                            "isJump": is_jump,
                            "jumpType": jump_type,
                        }
                    )
                    continue

                pm = pcs_re.match(line)
                if pm:
                    comp_name = pm.group(1)
                    factor = round(float(pm.group(2)), 2)
                    judges_f = [round(float(x), 2) for x in pm.group(3).split()]
                    panel = round(float(pm.group(4)), 2)
                    comp_key, comp_zh = PCS_COMPONENT_META[comp_name]
                    pcs_details.append(
                        {
                            "key": comp_key,
                            "component": comp_name,
                            "nameZh": comp_zh,
                            "factor": factor,
                            "judges": judges_f,
                            "panel": panel,
                            "factoredScore": round(panel * factor, 2),
                            "tenCount": sum(1 for j in judges_f if abs(j - 10.0) < 1e-6),
                        }
                    )
                    continue

                dm = ded_re.match(line)
                if dm:
                    nums = re.findall(r"-?\d+\.\d+", dm.group(1))
                    if nums:
                        ded_line_val = round(abs(float(nums[-1])), 2)

            if ded_line_val is not None:
                assert abs(ded_line_val - ded_header) < 0.011, (
                    f"{stage} {name}: ded_line {ded_line_val} != ded_header {ded_header}"
                )

            programs[name] = {
                "rank": rank,
                "name": name,
                "noc": noc,
                "stn": stn,
                "tss": tss,
                "tes": tes,
                "pcs": pcs,
                "ded": ded_header,
                "elements": elements,
                "pcsDetails": pcs_details,
            }

    return programs


def compute_tier_summary(elements: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    summary: dict[str, dict[str, Any]] = {}
    for tier in ("quad", "triple", "nonjump"):
        subset = [e for e in elements if e["tier"] == tier]
        count = len(subset)
        bv = round(sum(e["bv"] for e in subset), 2)
        goe = round(sum(e["goe"] for e in subset), 2)
        score = round(sum(e["score"] for e in subset), 2)
        mean_goe = round(goe / count, 2) if count > 0 else 0.0
        pos_count = sum(1 for e in subset if e["goe"] > 0)
        neg_count = sum(1 for e in subset if e["goe"] < 0)
        summary[tier] = {
            "count": count,
            "bv": bv,
            "goe": goe,
            "score": score,
            "meanGoe": mean_goe,
            "posCount": pos_count,
            "negCount": neg_count,
        }
    return summary


def build_chen_whatif(chen_sp_elements: list[dict[str, Any]], chen_sp_data: dict[str, Any], chen_fs_data: dict[str, Any]) -> dict[str, Any]:
    by_order = {e["order"]: e for e in chen_sp_elements}
    # 2017-2018 ISU Scale of Values (SOV) GOE increments
    sov_quad = {
        "-3": -4.00,
        "-2": -2.40,
        "-1": -1.20,
        "0": 0.00,
        "1": 1.00,
        "2": 2.00,
        "3": 3.00,
    }
    sov_3a = {
        "-3": -3.00,
        "-2": -2.00,
        "-1": -1.00,
        "0": 0.00,
        "1": 1.00,
        "2": 2.00,
        "3": 3.00,
    }

    el_1 = by_order[1]
    el_4 = by_order[4]
    el_5 = by_order[5]

    jumps = [
        {
            "elementKey": el_1["key"],
            "order": el_1["order"],
            "code": el_1["code"],
            "labelZh": "勾手四周接连跳 (4Lz+COMBO)",
            "actualBv": el_1["bv"],
            "actualGoe": el_1["goe"],
            "actualScore": el_1["score"],
            "actualJudges": el_1["judges"],
            "actualGrade": -3,
            "canRestoreCombo": True,
            "comboAddedBv": 4.30,
            "restoredComboBv": round(el_1["bv"] + 4.30, 2),
            "fallDedLinked": False,
            "goeByGrade": sov_quad,
        },
        {
            "elementKey": el_4["key"],
            "order": el_4["order"],
            "code": el_4["code"],
            "labelZh": "后外点冰四周跳 (4T)",
            "actualBv": el_4["bv"],
            "actualGoe": el_4["goe"],
            "actualScore": el_4["score"],
            "actualJudges": el_4["judges"],
            "actualGrade": -2,
            "canRestoreCombo": False,
            "comboAddedBv": 0.00,
            "restoredComboBv": el_4["bv"],
            "fallDedLinked": False,
            "goeByGrade": sov_quad,
        },
        {
            "elementKey": el_5["key"],
            "order": el_5["order"],
            "code": el_5["code"],
            "labelZh": "阿克塞尔三周半跳 (3A)",
            "actualBv": el_5["bv"],
            "actualGoe": el_5["goe"],
            "actualScore": el_5["score"],
            "actualJudges": el_5["judges"],
            "actualGrade": -3,
            "canRestoreCombo": False,
            "comboAddedBv": 0.00,
            "restoredComboBv": el_5["bv"],
            "fallDedLinked": True,
            "goeByGrade": sov_3a,
        },
    ]

    return {
        "baseline": {
            "spScore": chen_sp_data["tss"],
            "fsScore": chen_fs_data["tss"],
            "totalScore": round(chen_sp_data["tss"] + chen_fs_data["tss"], 2),
            "spTes": chen_sp_data["tes"],
            "spPcs": chen_sp_data["pcs"],
            "spDed": chen_sp_data["ded"],
        },
        "jumps": jumps,
    }


def build_epilogue_2022() -> dict[str, Any]:
    return {
        "event": "Beijing 2022 Winter Olympics — Men Single Skating",
        "goeScaleNote": "2018 平昌采用 ±3 GOE（7 档），2018–19 赛季起 ISU 改制为 ±5 GOE（11 档，按基础分百分比计算），因此两届总分不可按绝对分值直接归一化对比。",
        "top4": [
            {
                "rank": 1,
                "name": "CHEN Nathan",
                "nameZh": "陈巍",
                "noc": "USA",
                "sp": 113.97,
                "fs": 218.63,
                "total": 332.60,
                "spRank": 1,
                "fsRank": 1,
                "noteZh": "短节目 113.97 刷新世界纪录，自由滑 5 个四周跳稳健收官夺冠",
            },
            {
                "rank": 2,
                "name": "KAGIYAMA Yuma",
                "nameZh": "键山优真",
                "noc": "JPN",
                "sp": 108.12,
                "fs": 201.93,
                "total": 310.05,
                "spRank": 2,
                "fsRank": 2,
                "noteZh": "短节目与自由滑均列第 2，稳定摘银",
            },
            {
                "rank": 3,
                "name": "UNO Shoma",
                "nameZh": "宇野昌磨",
                "noc": "JPN",
                "sp": 105.90,
                "fs": 187.10,
                "total": 293.00,
                "spRank": 3,
                "fsRank": 5,
                "noteZh": "连续两届冬奥登台，平昌银牌、北京铜牌",
            },
            {
                "rank": 4,
                "name": "HANYU Yuzuru",
                "nameZh": "羽生结弦",
                "noc": "JPN",
                "sp": 95.15,
                "fs": 188.06,
                "total": 283.21,
                "spRank": 8,
                "fsRank": 3,
                "noteZh": "短节目冰面卡洞失误列第 8，自由滑挑战人类极限 4A（落冰摔倒）",
            },
        ],
    }


def main() -> None:
    sp_html = parse_segment_html(DATA_DIR / "SP.html", is_sp=True)
    fs_html = parse_segment_html(DATA_DIR / "FS.html", is_sp=False)

    with pdfplumber.open(DATA_DIR / "protocol.pdf") as pdf:
        sp_judges_panel = parse_judges_panel(pdf.pages[106].extract_text())
        fs_judges_panel = parse_judges_panel(pdf.pages[123].extract_text())
        sp_pdf = parse_protocol_details(pdf, range(109, 124), "SP")
        fs_pdf = parse_protocol_details(pdf, range(126, 150), "FS")
        final_p150 = parse_final_results_p150(pdf.pages[149].extract_text())

    # Cross-check HTML vs PDF for all 30 SP and 24 FS skaters
    assert len(sp_html) == 30, f"Expected 30 SP HTML skaters, got {len(sp_html)}"
    assert len(fs_html) == 24, f"Expected 24 FS HTML skaters, got {len(fs_html)}"
    assert len(sp_pdf) == 30, f"Expected 30 SP PDF skaters, got {len(sp_pdf)}"
    assert len(fs_pdf) == 24, f"Expected 24 FS PDF skaters, got {len(fs_pdf)}"
    assert len(final_p150) == 30, f"Expected 30 final p.150 entries, got {len(final_p150)}"

    sp_by_name = {r["name"]: r for r in sp_html}
    fs_by_name = {r["name"]: r for r in fs_html}

    for name, html_row in sp_by_name.items():
        pdf_row = sp_pdf[name]
        for field in ("rank", "noc", "stn", "tss", "tes", "pcs", "ded"):
            assert html_row[field] == pdf_row[field], (
                f"SP mismatch for {name}.{field}: html={html_row[field]} pdf={pdf_row[field]}"
            )
        assert abs((html_row["tes"] + html_row["pcs"] - html_row["ded"]) - html_row["tss"]) < 0.011

    for name, html_row in fs_by_name.items():
        pdf_row = fs_pdf[name]
        for field in ("rank", "noc", "stn", "tss", "tes", "pcs", "ded"):
            assert html_row[field] == pdf_row[field], (
                f"FS mismatch for {name}.{field}: html={html_row[field]} pdf={pdf_row[field]}"
            )
        assert abs((html_row["tes"] + html_row["pcs"] - html_row["ded"]) - html_row["tss"]) < 0.011

    # Assemble 30 skater records sorted by finalRank
    skaters: list[dict[str, Any]] = []
    for name, sp_row in sp_by_name.items():
        fin = final_p150[name]
        fs_row = fs_by_name.get(name)
        qualified = fs_row is not None
        assert qualified == fin["qualified"], f"Qualified mismatch for {name}"
        if qualified and fs_row is not None:
            total_score = round(sp_row["tss"] + fs_row["tss"], 2)
            assert abs(total_score - fin["totalScore"]) < 0.011, (
                f"Total mismatch for {name}: {total_score} vs {fin['totalScore']}"
            )
            assert sp_row["rank"] == fin["spRank"]
            assert fs_row["rank"] == fin["fsRank"]
            rank_delta = sp_row["rank"] - fin["finalRank"]
            fs_obj = {
                "rank": fs_row["rank"],
                "stn": fs_row["stn"],
                "tss": fs_row["tss"],
                "tes": fs_row["tes"],
                "pcs": fs_row["pcs"],
                "ded": fs_row["ded"],
                "components": fs_row["components"],
            }
        else:
            total_score = sp_row["tss"]
            assert abs(total_score - fin["totalScore"]) < 0.011
            assert sp_row["rank"] == fin["spRank"]
            rank_delta = 0
            fs_obj = None

        skaters.append(
            {
                "id": slugify_name(name),
                "name": name,
                "nameZh": NAME_ZH_MAP[name],
                "noc": sp_row["noc"],
                "finalRank": fin["finalRank"],
                "qualified": qualified,
                "totalScore": fin["totalScore"],
                "rankDelta": rank_delta,
                "sp": {
                    "rank": sp_row["rank"],
                    "stn": sp_row["stn"],
                    "tss": sp_row["tss"],
                    "tes": sp_row["tes"],
                    "pcs": sp_row["pcs"],
                    "ded": sp_row["ded"],
                    "components": sp_row["components"],
                },
                "fs": fs_obj,
            }
        )

    skaters.sort(key=lambda s: s["finalRank"])
    assert len(skaters) == 30
    assert [s["finalRank"] for s in skaters] == list(range(1, 31))

    # Assemble Top 5 detailed records + 100 elements
    top5: dict[str, dict[str, Any]] = {}
    all_elements: list[dict[str, Any]] = []
    skaters_by_name = {s["name"]: s for s in skaters}

    for name in TOP5_NAMES:
        sk = skaters_by_name[name]
        sp_detail = sp_pdf[name]
        fs_detail = fs_pdf[name]
        sp_elems = sp_detail["elements"]
        fs_elems = fs_detail["elements"]
        sp_pcs = sp_detail["pcsDetails"]
        fs_pcs = fs_detail["pcsDetails"]

        assert len(sp_elems) == 7, f"{name} SP elements={len(sp_elems)}"
        assert len(fs_elems) == 13, f"{name} FS elements={len(fs_elems)}"
        assert len(sp_pcs) == 5 and len(fs_pcs) == 5

        all_elements.extend(sp_elems)
        all_elements.extend(fs_elems)

        tier_sp = compute_tier_summary(sp_elems)
        tier_fs = compute_tier_summary(fs_elems)
        tier_tot = compute_tier_summary(sp_elems + fs_elems)

        # Mandatory Assertions 5 & 6
        for seg_name, seg_elems, seg_pcs, seg_summary, seg_scores in [
            ("SP", sp_elems, sp_pcs, tier_sp, sk["sp"]),
            ("FS", fs_elems, fs_pcs, tier_fs, sk["fs"]),
        ]:
            sum_elem_score = sum(e["score"] for e in seg_elems)
            assert abs(sum_elem_score - seg_scores["tes"]) < 0.011, (
                f"{name} {seg_name} elem sum {sum_elem_score} != TES {seg_scores['tes']}"
            )
            sum_pcs_score = sum(p["panel"] * p["factor"] for p in seg_pcs)
            assert abs(sum_pcs_score - seg_scores["pcs"]) < 0.011, (
                f"{name} {seg_name} PCS sum {sum_pcs_score} != PCS {seg_scores['pcs']}"
            )
            for p in seg_pcs:
                trimmed = sum(sorted(p["judges"])[1:-1]) / 7.0
                assert abs(trimmed - p["panel"]) < 0.011, (
                    f"{name} {seg_name} {p['component']} trimmed {trimmed} != {p['panel']}"
                )
            tier_total_score = sum(seg_summary[t]["score"] for t in ("quad", "triple", "nonjump"))
            assert abs(tier_total_score - seg_scores["tes"]) < 0.011, (
                f"{name} {seg_name} tier sum {tier_total_score} != TES {seg_scores['tes']}"
            )

        top5[name] = {
            "id": sk["id"],
            "name": name,
            "nameZh": sk["nameZh"],
            "noc": sk["noc"],
            "finalRank": sk["finalRank"],
            "spRank": sk["sp"]["rank"],
            "fsRank": sk["fs"]["rank"],
            "totalScore": sk["totalScore"],
            "elements": {
                "SP": sp_elems,
                "FS": fs_elems,
            },
            "pcsDetails": {
                "SP": sp_pcs,
                "FS": fs_pcs,
            },
            "tierSummary": {
                "SP": tier_sp,
                "FS": tier_fs,
                "total": tier_tot,
            },
        }

    assert len(all_elements) == 100, f"Expected 100 Top-5 elements, got {len(all_elements)}"

    chen_skater = skaters_by_name["CHEN Nathan"]
    chen_whatif = build_chen_whatif(
        top5["CHEN Nathan"]["elements"]["SP"],
        chen_skater["sp"],
        chen_skater["fs"],
    )

    payload = {
        "meta": {
            "event": "PyeongChang 2018 Winter Olympics — Men Single Skating",
            "goeScale2018": {"min": -3, "max": 3},
            "goeScale2019Plus": {"min": -5, "max": 5},
            "pcsFactors": {"SP": 1.0, "FS": 2.0},
            "judgesPanels": {
                "SP": sp_judges_panel,
                "FS": fs_judges_panel,
            },
            "top5Names": TOP5_NAMES,
            "counts": {
                "spSkaters": len(sp_html),
                "fsSkaters": len(fs_html),
                "top5Elements": len(all_elements),
            },
            "medalThresholds": {
                "gold": skaters_by_name["HANYU Yuzuru"]["totalScore"],
                "silver": skaters_by_name["UNO Shoma"]["totalScore"],
                "bronze": skaters_by_name["FERNANDEZ Javier"]["totalScore"],
                "fourth": skaters_by_name["JIN Boyang"]["totalScore"],
                "chenActual": skaters_by_name["CHEN Nathan"]["totalScore"],
            },
        },
        "skaters": skaters,
        "top5": top5,
        "elements": all_elements,
        "chenWhatIf": chen_whatif,
        "epilogue2022": build_epilogue_2022(),
    }

    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    (DATA_DIR / "data.json").write_text(json_str + "\n", encoding="utf-8")
    (DATA_DIR / "data.js").write_text(
        f"window.SKATING_DATA = {json_str};\n", encoding="utf-8"
    )

    # Print verification summary
    chen_tiers = top5["CHEN Nathan"]["tierSummary"]
    print("ALL 6 MATHEMATICAL ASSERTIONS PASSED!")
    print(
        f"Counts: SP={len(sp_html)}, FS={len(fs_html)}, skaters={len(skaters)}, "
        f"top5_elements={len(all_elements)}, pcs_rows={sum(len(top5[n]['pcsDetails']['SP']) + len(top5[n]['pcsDetails']['FS']) for n in TOP5_NAMES)}"
    )
    print(
        f"Hanyu-Chen gap: {payload['meta']['medalThresholds']['gold'] - payload['meta']['medalThresholds']['chenActual']:.2f}"
    )
    print(
        "Chen SP tiers:",
        {k: (v["count"], v["bv"], v["goe"], v["score"]) for k, v in chen_tiers["SP"].items()},
    )
    print(
        "Chen FS tiers:",
        {k: (v["count"], v["bv"], v["goe"], v["score"]) for k, v in chen_tiers["FS"].items()},
    )


if __name__ == "__main__":
    main()
