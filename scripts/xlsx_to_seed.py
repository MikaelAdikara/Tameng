"""Convert the team's 'Data Prototipe TAMENG.xlsx' into src/data/seed.json.

Usage: python scripts/xlsx_to_seed.py "<path to Data Prototipe TAMENG.xlsx>"
"""
import json
import sys
from pathlib import Path

import openpyxl


def rows(ws):
    # Row 1 is a sheet caption; the header is the next non-empty row.
    data = [r for r in ws.iter_rows(values_only=True) if any(c is not None for c in r)]
    header = data[1]
    out = []
    for r in data[2:]:
        if r[0] is None:
            continue
        out.append({h: v for h, v in zip(header, r) if h is not None})
    return out


def yes(v):
    return str(v).strip().lower() == "ya"


def main(path):
    wb = openpyxl.load_workbook(path, data_only=True)
    parents = [
        {"id": r["id_ortu"], "name": r["nama"], "ikdVerified": yes(r["ikd_terverifikasi"]), "province": r["provinsi"]}
        for r in rows(wb["Orang Tua"])
    ]
    children = [
        {"id": r["id_anak"], "nickname": r["nama_panggilan"], "age": int(r["usia"]), "parentId": r["id_ortu"]}
        for r in rows(wb["Anak"])
    ]
    devices = [
        {
            "id": r["id_perangkat"], "childId": r["id_anak"], "name": r["nama_perangkat"], "kind": r["jenis"],
            "shared": yes(r["gawai_bersama"]), "childMode": yes(r["mode_anak_aktif"]),
            "lastActive": r["terakhir_aktif"], "screenMinutes": int(r["waktu_layar_menit"]),
        }
        for r in rows(wb["Perangkat"])
    ]
    categories = [
        {"name": r["jenis_kejadian"], "urgency": r["urgensi"], "forwardToSapa": yes(r["teruskan_ke_SAPA_129"])}
        for r in rows(wb["Kategori"])
    ]
    reports = [
        {
            "id": r["id_laporan"], "time": r["waktu_laporan"], "childId": r["id_anak"], "deviceId": r["id_perangkat"],
            "source": r["sumber"], "platform": r["platform"], "category": r["jenis_kejadian"],
            "urgency": r["urgensi"], "status": r["status"], "evidence": yes(r["bukti_tersimpan"]),
        }
        for r in rows(wb["Laporan"])
    ]
    platforms = [
        {
            "name": r["nama_platform"], "compliance": float(r["skor_kepatuhan"]),
            "complianceReportSubmitted": yes(r["laporan_kepatuhan_diserahkan"]),
        }
        for r in rows(wb["Platform"])
    ]
    zones = [
        {
            "province": r["provinsi"], "zone": int(r["zona"]), "zoneName": r["nama_zona"], "priority": r["prioritas_modul"],
            "internet": r["akses_internet_pct"], "gap": r["selisih_internet_hp_poin"], "youthShare": r["porsi_pengguna_5_18_pct"],
        }
        for r in rows(wb["Referensi Zona"])
    ]
    stats = [
        {"figure": r["angka"], "meaning": r["arti"], "source": r["sumber"]}
        for r in rows(wb["Statistik Kunci"])
    ]
    seed = dict(parents=parents, children=children, devices=devices, categories=categories, reports=reports,
                platforms=platforms, zones=zones, stats=stats)
    out = Path(__file__).resolve().parent.parent / "src" / "data" / "seed.json"
    out.write_text(json.dumps(seed, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {out} ({len(reports)} reports, {len(zones)} provinces)")


if __name__ == "__main__":
    main(sys.argv[1])
