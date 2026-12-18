#!/usr/bin/env python3
"""Build a verified Acre 2024 elected-councillor profile mapping from the official TSE ZIP.

The output contains only public candidate-registration fields needed by O Seringal:
birth date/place, declared occupation/education, and the official DivulgaCand photo URL.
No CPF, voter ID, email, or other restricted personal fields are read or emitted.
"""
from __future__ import annotations

import csv
import hashlib
import io
import json
import re
import unicodedata
import urllib.request
import zipfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "data" / "imports" / "tse-2024-ac-map.json"
OUT_PATH = ROOT / "data" / "imports" / "tse-2024-ac-profiles.json"
TSE_ZIP = "https://cdn.tse.jus.br/estatistica/sead/odsele/consulta_cand/consulta_cand_2024.zip"
TSE_SOURCE = "https://dadosabertos.tse.jus.br/dataset/candidatos-2024"
ELECTION_ID = "2045202024"
NULLS = {"", "#NULO", "#NULO#", "#NE", "NÃO INFORMADO", "NÃO DIVULGÁVEL"}

def norm(value: str | None) -> str:
    raw = unicodedata.normalize("NFKD", value or "").encode("ascii", "ignore").decode()
    return re.sub(r"[^A-Z0-9]", "", raw.upper())

def clean(value: str | None) -> str | None:
    value = (value or "").strip()
    return None if value.upper() in NULLS else value

def state_name(uf: str | None) -> str | None:
    names = {
        "AC": "Acre", "AM": "Amazonas", "AP": "Amapá", "PA": "Pará",
        "RO": "Rondônia", "RR": "Roraima", "TO": "Tocantins", "PE": "Pernambuco",
        "SP": "São Paulo", "RJ": "Rio de Janeiro", "MG": "Minas Gerais",
        "RS": "Rio Grande do Sul", "SC": "Santa Catarina", "PR": "Paraná",
        "GO": "Goiás", "DF": "Distrito Federal", "MT": "Mato Grosso",
        "MS": "Mato Grosso do Sul", "ES": "Espírito Santo", "BA": "Bahia",
        "CE": "Ceará", "MA": "Maranhão", "PI": "Piauí", "PB": "Paraíba",
        "RN": "Rio Grande do Norte", "AL": "Alagoas", "SE": "Sergipe",
    }
    return names.get((uf or "").strip().upper())

def image_hash(url: str) -> str | None:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "O-Seringal/1.0 (dados abertos TSE)"},
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            content_type = response.headers.get_content_type()
            if not content_type.startswith("image/"):
                return None
            payload = response.read()
            return hashlib.sha1(payload).hexdigest() if payload else None
    except Exception:
        return None

def main() -> None:
    mapping = json.loads(MAP_PATH.read_text(encoding="utf-8"))
    if len(mapping) != 206:
        raise SystemExit(f"Esperados 206 perfis; mapeamento contém {len(mapping)}.")

    request = urllib.request.Request(
        TSE_ZIP,
        headers={"User-Agent": "O-Seringal/1.0 (dados abertos TSE)"},
    )
    with urllib.request.urlopen(request, timeout=180) as response:
        archive_bytes = response.read()

    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
        entries = [n for n in archive.namelist() if n.lower().endswith("consulta_cand_2024_ac.csv")]
        if len(entries) != 1:
            raise SystemExit(f"Arquivo AC esperado uma vez; encontrados: {entries}")
        with archive.open(entries[0]) as raw:
            text = io.TextIOWrapper(raw, encoding="latin-1", newline="")
            reader = csv.DictReader(text, delimiter=";")
            by_sq = {row.get("SQ_CANDIDATO", "").strip(): row for row in reader}

    output = []
    seen = set()
    for item in mapping:
        sq = str(item["sq_candidate"]).strip()
        if sq in seen:
            raise SystemExit(f"SQ_CANDIDATO duplicado no mapeamento: {sq}")
        seen.add(sq)
        row = by_sq.get(sq)
        if not row:
            raise SystemExit(f"Candidatura TSE não localizada: {sq}")
        if row.get("SG_UF", "").strip().upper() != "AC":
            raise SystemExit(f"UF divergente para {sq}: {row.get('SG_UF')}")
        if row.get("SG_UE", "").strip() != str(item["sg_ue"]).strip():
            raise SystemExit(f"Município TSE divergente para {sq}: {row.get('SG_UE')} != {item['sg_ue']}")
        if row.get("DS_CARGO", "").strip().upper() != "VEREADOR":
            raise SystemExit(f"Cargo divergente para {sq}: {row.get('DS_CARGO')}")
        if norm(row.get("NM_URNA_CANDIDATO")) != norm(item["candidate_name"]):
            raise SystemExit(f"Nome de urna divergente para {sq}: {row.get('NM_URNA_CANDIDATO')} != {item['candidate_name']}")
        status = (row.get("DS_SIT_TOT_TURNO") or "").strip().upper()
        if status not in {"ELEITO", "ELEITO POR QP", "ELEITO POR MÉDIA"}:
            raise SystemExit(f"Situação eleitoral inesperada para {sq}: {status}")

        raw_birth = (row.get("DT_NASCIMENTO") or "").strip()
        birth_date = None
        if raw_birth and raw_birth.upper() not in NULLS:
            birth_date = datetime.strptime(raw_birth, "%d/%m/%Y").date().isoformat()

        birth_city = clean(row.get("NM_MUNICIPIO_NASCIMENTO"))
        birth_uf = clean(row.get("SG_UF_NASCIMENTO"))
        if birth_city and birth_uf:
            birth_place = f"{birth_city} - {birth_uf}"
        elif birth_uf:
            birth_place = f"{state_name(birth_uf) or birth_uf} ({birth_uf})"
        else:
            birth_place = None

        photo_url = (
            f"https://divulgacandcontas.tse.jus.br/divulga/rest/arquivo/img/"
            f"{ELECTION_ID}/{sq}/{item['sg_ue']}"
        )
        output.append({
            "profile_id": item["profile_id"],
            "candidate_name": row.get("NM_URNA_CANDIDATO"),
            "birth_date": birth_date,
            "birth_place": birth_place,
            "occupation": clean(row.get("DS_OCUPACAO")),
            "education": clean(row.get("DS_GRAU_INSTRUCAO")),
            "photo_url": photo_url,
            "source_name": "Tribunal Superior Eleitoral — Candidaturas 2024",
            "source_url": TSE_SOURCE,
            "verified": True,
        })

    if len(output) != 206:
        raise SystemExit(f"Saída incompleta: {len(output)} de 206 perfis.")
    # DivulgaCand devolve uma imagem padrão quando a candidatura não tem foto.
    # Compara uma foto real com a resposta para SQ_CANDIDATO inexistente (1).
    sample = next((record for record in output if record["photo_url"]), None)
    photos_verified = False
    if sample:
        real_hash = image_hash(sample["photo_url"])
        placeholder_url = re.sub(r"/\\d+/([^/]+)$", r"/1/\\1", sample["photo_url"])
        placeholder_hash = image_hash(placeholder_url)
        photos_verified = bool(real_hash and placeholder_hash and real_hash != placeholder_hash)
    if not photos_verified:
        for record in output:
            record["photo_url"] = None
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(
        json.dumps({
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "source": TSE_SOURCE,
            "records": output,
            "count": len(output),
            "photos_verified": photos_verified,
        }, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"OK: {len(output)} perfis conferidos; {sum(1 for r in output if r['birth_date'])} com data de nascimento; {sum(1 for r in output if r['birth_place'])} com naturalidade.")

if __name__ == "__main__":
    main()
