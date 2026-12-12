#!/usr/bin/env python3
"""Membuat js/kamus.js dari daftar lema KBBI.

Sumber: https://github.com/damzaky/kumpulan-kata-bahasa-indonesia-KBBI (list_1.0.0.txt),
daftar lema mentah dari aplikasi KBBI resmi.

Pemakaian:
    python3 tools/build_kamus.py path/ke/list_1.0.0.txt

Aturan penyaringan:
  * hanya kata tunggal berhuruf a-z (tanpa spasi, tanda hubung, angka, aksen);
  * minimal 2 huruf;
  * harus memuat huruf vokal (membuang singkatan seperti kg, cm, dll, bpjs);
  * tidak diawali/diakhiri tiga konsonan berturut-turut (membuang singkatan
    seperti apbn, umkm, nkri), kecuali awalan lazim seperti str-, spr-, skr-;
  * kata 2 huruf hanya diambil dari daftar putih (KBBI memuat banyak singkatan
    dan lambang kimia 2 huruf seperti ag, al, kb).
"""
import re
import sys
from pathlib import Path

DUA_HURUF = {
    "ah", "as", "bu", "di", "eh", "es", "ha", "ia", "ih", "ke",
    "ku", "mu", "oh", "om", "si", "uh", "ya",
}
AWAL_BOLEH = ("str", "spr", "skr", "scr", "sfr", "spl", "skl")
KONSONAN3_AWAL = re.compile(r"^[^aeiou]{3}")
KONSONAN3_AKHIR = re.compile(r"[^aeiou]{3}$")


def layak(kata: str) -> bool:
    if not re.fullmatch(r"[a-z]{2,}", kata):
        return False
    if len(kata) == 2:
        return kata in DUA_HURUF
    if not re.search(r"[aeiou]", kata):
        return False
    if KONSONAN3_AKHIR.search(kata):
        return False
    if KONSONAN3_AWAL.search(kata) and not kata.startswith(AWAL_BOLEH):
        return False
    return True


def main() -> None:
    sumber = Path(sys.argv[1])
    kata = sorted({k.strip() for k in sumber.read_text(encoding="utf-8").splitlines() if layak(k.strip())})
    keluar = Path(__file__).resolve().parent.parent / "js" / "kamus.js"
    keluar.write_text(
        "/* Daftar kata dasar & turunan KBBI untuk validasi Susun Kata.\n"
        "   Dibuat otomatis oleh tools/build_kamus.py — jangan diubah manual.\n"
        "   Sumber: github.com/damzaky/kumpulan-kata-bahasa-indonesia-KBBI */\n"
        f"window.KAMUS_KBBI=\"{' '.join(kata)}\";\n",
        encoding="utf-8",
    )
    print(f"{len(kata)} kata ditulis ke {keluar}")


if __name__ == "__main__":
    main()
