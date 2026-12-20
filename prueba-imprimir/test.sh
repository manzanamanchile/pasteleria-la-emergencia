set -x
P=cl.imprimir.facil
O=salida-prueba; mkdir -p $O
tap() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null; adb pull /sdcard/ui.xml $O/ui.xml >/dev/null
  b=$(grep -o "text=\"[^\"]*$1[^\"]*\"[^>]*bounds=\"[^\"]*\"" $O/ui.xml | head -1 | grep -o 'bounds="[^"]*"' | grep -o '[0-9]\+' | tr '\n' ' ')
  echo "tap $1 -> $b"; set -- $b; [ -n "$4" ] && adb shell input tap $(( ($1+$3)/2 )) $(( ($2+$4)/2 )); }
adb install -r prueba-imprimir/ImprimirFacil.apk
adb logcat -c
adb shell am start -W -n $P/.MainActivity; sleep 6
adb exec-out screencap -p > $O/1-inicio.png
adb shell input swipe 500 1800 500 400; sleep 2
adb exec-out screencap -p > $O/2-abajo.png
# texto compartido
adb shell am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT "'Prueba de impresion desde Imprimir Facil. Hola Manuel.'" -n $P/.MainActivity; sleep 3
adb shell input swipe 500 400 500 1800; sleep 1
adb shell input swipe 500 1500 500 900; sleep 2
tap "Imprimir\"" ; sleep 10
adb exec-out screencap -p > $O/3-imprimir-texto.png
adb shell input keyevent 4; sleep 3; adb shell input keyevent 4; sleep 2
# foto compartida
adb push prueba-imprimir/foto.jpg /sdcard/Pictures/foto.jpg
adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/foto.jpg; sleep 4
adb shell content query --uri content://media/external/images/media --projection _id:_display_name
ID=$(adb shell content query --uri content://media/external/images/media --projection _id:_display_name | grep foto.jpg | grep -o '_id=[0-9]*' | head -1 | cut -d= -f2)
echo "ID=$ID"
adb shell am start -W -a android.intent.action.SEND -t image/jpeg --eu android.intent.extra.STREAM content://media/external/images/media/$ID --grant-read-uri-permission -n $P/.MainActivity; sleep 4
adb exec-out screencap -p > $O/4-foto-elegida.png
adb shell input swipe 500 1500 500 500; sleep 2
tap "Imprimir\"" ; sleep 10
adb exec-out screencap -p > $O/5-imprimir-foto.png
adb shell pidof $P || echo "PROCESO MUERTO"
adb logcat -d > $O/logcat.txt
grep -n -A30 "FATAL EXCEPTION" $O/logcat.txt | head -80 || true
true
