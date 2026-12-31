| Stats |
|-------|
| [![CodeQL](https://github.com/TheKingTermux/alice/actions/workflows/github-code-scanning/codeql/badge.svg)](https://github.com/TheKingTermux/alice/actions/workflows/github-code-scanning/codeql)
| [![Dependency Review](https://github.com/TheKingTermux/alice/actions/workflows/dependency-review.yml/badge.svg)](https://github.com/TheKingTermux/alice/actions/workflows/dependency-review.yml) |
| [![Security PR](https://github.com/TheKingTermux/alice/actions/workflows/auto-security-issue.yml/badge.svg?branch=main)](https://github.com/TheKingTermux/alice/actions/workflows/auto-security-issue.yml) |

#  AཽLཽIཽCཽEཽ
Jan lupa follow ig ku : @thekingtermux

Cara penggunaan bot ini

- Download [Alice Bot Terbaru](https://github.com/TheKingTermux/alice/releases)
- Extrac filenya
- Buka CMD (Command Prompt)
- Ketik "cd\DriveYangDipakai\alice"
- kemudian ketik "npm i" untuk meng-install bahan bahan yang dibutuhkan oleh bot
- setelah selesai, silahkan ketik "npm start" untuk menjalankan botnya
- Jika sudah berjalan, silahkan tunggu hingga muncul BarCode dalam CMD //note:Koneksi Internet Harus Bagus Agar Tidak Time Out//
- Done


## Metadata artefak

Alice memakai skema metadata kanonis yang sama dengan proyek first-party TheKingTermux:
`org.thekingtermux.artifact-metadata` versi 1.

Metadata mencakup Author, Owner, Title, Subject, Created, Modified, Keywords, Copyright,
Archive ID, Signature Status, dan Trust Status. Source file memperoleh sidecar
`<nama-file>.metadata.json`; paket aplikasi memperoleh `artifact-metadata.json`.

Jalankan:

```bash
npm run metadata:generate
npm run metadata:verify
# atau keduanya:
npm run metadata:check
```

Source yang belum ditandatangani akan tetap ditandai `unsigned` dan `not_applicable`.
Generator tidak mengklaim file memiliki signature valid atau publisher tepercaya.
