set -x
P=cl.imprimir.facil
O=salida-prueba; mkdir -p $O
tap() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null; adb pull /sdcard/ui.xml $O/ui.xml >/dev/null
  b=$(grep -o "text=\"[^\"]*$1[^\"]*\"[^>]*bounds=\"[^\"]*\"" $O/ui.xml | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]\+' | tr '\n' ' ')
  echo "tap $1 -> $b"; set -- $b; [ -n "$4" ] && adb shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); }
fin() { for k in 1 2 3; do adb shell input swipe 540 1900 540 500 200; sleep 1; done; adb shell input swipe 540 900 540 1500 300; sleep 2; }
adb install -r prueba-imprimir/ImprimirFacil.apk
adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 6
adb exec-out screencap -p > $O/1-inicio.png
fin
adb exec-out screencap -p > $O/2-abajo.png
# texto compartido
adb shell am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT "'Prueba de impresion desde Imprimir Facil. Hola Manuel.'" -n $P/.MainActivity; sleep 3
fin
tap "Imprimir\"" ; sleep 10
adb exec-out screencap -p > $O/3-imprimir-texto.png
adb shell input keyevent 4; sleep 3; adb shell input keyevent 4; sleep 2
# foto elegida con el selector
adb push prueba-imprimir/foto.jpg /sdcard/Pictures/foto.jpg
adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/foto.jpg; sleep 3
adb shell am force-stop $P
adb shell am start -W -n $P/.MainActivity; sleep 4
tap "Elegir fotos"; sleep 6
adb exec-out screencap -p > $O/4-selector.png
cp $O/ui.xml $O/ui-app.xml
tap "foto.jpg"; sleep 2
adb exec-out screencap -p > $O/5-selector2.png
tap "Seleccionar\|Select\|Abrir\|Open\|Listo\|Done"; sleep 4
adb exec-out screencap -p > $O/6-foto-elegida.png
fin
adb exec-out screencap -p > $O/7-abajo-foto.png
tap "Imprimir\"" ; sleep 12
adb exec-out screencap -p > $O/8-imprimir-foto.png
adb shell pidof $P || echo "PROCESO MUERTO"
adb logcat -d > $O/logcat.txt
grep -n -A30 "FATAL EXCEPTION" $O/logcat.txt | head -80 || true
true
