# Scena

Każde okno Composera pokazuje cały zespół: salę, słuchacza (**Listener**) i wszystkich muzyków (**Players**).
Każda instancja Composera na ścieżce instrumentu odpowiada jednemu muzykowi, a przesunięcie dowolnego muzyka z dowolnego okna zapisuje parametry jego własnej ścieżki, dzięki czemu automatyka trafia na właściwą ścieżkę.

## Górny pasek

- **Output**: Przełącz tryb między **Stereo** i **Binaural** dla całego projektu (zobacz [Brzmienie](/composer/docs/sound)).
- **Scene**: Wybierz jedną ze scen od A do H.
Pusta scena jest oznaczona linią przerywaną i zaczyna jako kopia bieżącego układu.
- **Room**: Użyj `-` i `+`, aby ustawić rozmiar sali od 5 do 50 m co 5 m.
- **Settings**: Otwórz panel ustawień ikoną suwaków po prawej stronie.

## Muzycy i słuchacz

Lista **Players** po lewej stronie zaczyna się nagłówkiem z napisem „Players”, liczbą muzyków i przyciskiem **Select**.
Jako pierwszy pojawia się wiersz **Listener**, a pod nim po jednym wierszu dla każdego muzyka z ikoną instrumentu, nazwą, znacznikiem **This track** przy ścieżce tego okna oraz miernikiem poziomu.
Muzyk złożony z kilku ścieżek wyświetla liczbę ścieżek i można go rozwinąć, aby je zobaczyć.

![Lista Players pokazuje muzyka Horns rozwiniętego na dwie ścieżki.](shot:docs-players)

Zaznacz wiersz, aby otworzyć **Edit player**, gdzie możesz ustawić:

- **Name**: Zmień nazwę muzyka (możesz też kliknąć dwukrotnie nazwę na liście lub nacisnąć F2).
- **Icon**: Wybierz **Auto**, aby dobrać ikonę na podstawie nazw ścieżek, albo wskaż jedną z 13 ikon instrumentów.
- **Tracks**: Przeglądaj ścieżki muzyka z przyciskiem **Split off** przy każdej z nich lub kliknij **Add a track**.
- **Done**: Zamknij **Edit player**.

Nazwy muzyków pochodzą z nazw ścieżek w DAW, jeśli host je przekazuje (VST3 w Ableton Live, REAPER i Cubase).
Dorico wysyła nazwy ogólne („Track N”), MuseScore nie wysyła ich wcale („Player N”), a wtyczki Audio Unit nie przekazują nazw ścieżek, więc w tych przypadkach nazwij muzyków samodzielnie.

Aby połączyć ścieżki grające jako jeden instrument (na przykład pierwszy i drugi róg albo obie ręce fortepianu), kliknij **Select**, by wyświetlić pola wyboru, zaznacz muzyków i kliknij **Merge**.
Staną się jednym muzykiem z miejscem, nazwą i ikoną pierwszego z nich.

## Widoki mapy i narzędzia

Pasek narzędzi nad mapą przełącza widoki **Grid**, **Azimuth** i **3D**.
Zawiera również tryby kursora **Select** i **Drag**, przycisk **Fit** (pojawiający się po przybliżeniu widoku) oraz **Audience** po prawej stronie.

- **Grid**: Pokazuje salę w metrach z siatką co 1 m i 5 m oraz podziałką skali 5 m.
Przeciągaj muzyków, aby ich rozmieścić.
Użyj W, A, S i D, aby przesuwać słuchacza, strzałek, aby przesuwać zaznaczonych muzyków, Shift do skoków co 1 m, a kółka myszy do powiększania.
Kliknięcie z Shiftem zaznacza kilku muzyków, a przeciągnięcie z Shiftem lub narzędzie **Select** zaznacza prostokątem.
W trybie **Binaural** klawisze Q i E obracają słuchacza, a R ustawia go na wprost.
- **Azimuth**: Pokazuje okrąg ze skalą kątową wokół słuchacza (0 stopni na wprost, z opisem co 30 stopni) oraz przerywaną linię do zaznaczonego muzyka.
- **3D**: Umieszcza Cię na miejscu słuchacza w sali z podłogą z desek, ścianami, muzykami siedzącymi przy pulpitach z plakietkami nazw, łukami odległości na 3, 5 i 10 m oraz minimapą.
Użyj W, A, S i D, aby chodzić, przytrzymaj Shift, aby poruszać się szybciej, przeciągnij, aby się rozejrzeć, naciśnij R, aby spojrzeć na wprost, Spację, aby wstać lub usiąść, i Esc, aby wrócić na mapę.
- **Audience**: Włącz **Audience**, aby malować miejsca dla publiczności na planie sali narzędziem **Paint**, usuwać je narzędziem **Erase** lub zaznaczać narzędziem **Select**.

![Widok 3D pokazuje siedzących muzyków z plakietkami nazw z miejsca słuchacza.](shot:docs-room-3d)

## Sceny A-H

Scena to alternatywny układ całego zespołu: pozycje wszystkich muzyków, rozmiar sali i słuchacz.
Przełączenie sceny zapisuje bieżący układ i przywołuje wybrany.
Pusta scena jest oznaczona linią przerywaną i zaczyna jako kopia bieżącego układu.

![Scena B ustawia muzyków w kręgu wokół słuchacza.](shot:docs-scenes-b)

## Automatyka

Pozycje to zwykłe parametry wtyczki (współrzędne X/Y muzyka, pozycja i kierunek słuchacza, rozmiar sali oraz tryb wyjścia), więc DAW może nagrywać i odtwarzać ruch.

## Jedno okno naraz

Gdy inne okno Composera jest już otwarte, otwarcie kolejnego wyświetla komunikat „Composer is already open” z przyciskiem **Open here anyway**.
