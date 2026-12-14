# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Sudsbury House har bara en variant.
#   . ios-linux/variant.sh [sudsbury]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-sudsbury}
case "$VARIANT" in
  sudsbury) APPNAMN=SudsburyHouse; BUNDLE=io.eightbitcat.sudsbury; APPID=6846817380; NAMN="Sudsbury House"; SCHEMA=sudsbury ;;
  *) echo "okänd variant «$VARIANT» (sudsbury)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
