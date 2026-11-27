# Pierwsze kroki

Agogica Composer rozmieszcza każdy instrument Twojego utworu w wirtualnej przestrzeni, bezpośrednio w Twoim DAW.
Słyszysz zespół z pozycji słuchacza, z zachowaniem kierunku i odległości.

## Czego potrzebujesz

- Windows 10 lub 11 (64-bit) i darmowa wtyczka Agogica Composer w pierwszej wersji beta VST3 (wersja na macOS Apple silicon z VST3 i Audio Unit pojawi się wkrótce).
- DAW obsługujący wtyczki VST3 w systemie Windows lub VST3 i Audio Unit na macOS: Dorico, Sibelius, MuseScore Studio, Cubase, Ableton Live, Studio One, Reaper, Bitwig Studio, Logic Pro (tylko macOS, Audio Unit) i inne.

## Instalacja i aktualizacja

Każde wydanie to plik zip dla danej platformy, pobierany ze [strony Composera](/composer).
Nie ma osobnego instalatora.

### macOS

1. Otwórz archiwum zip dla macOS, które zawiera `Composer.vst3` i `Composer.component`.
2. Aby otworzyć folder według ścieżki, w Finderze wybierz Idź > Idź do folderu (Shift-Command-G) i wklej poniższą ścieżkę.
3. Skopiuj `Composer.vst3` do tego folderu:

   ```
   ~/Library/Audio/Plug-Ins/VST3
   ```

4. Skopiuj `Composer.component` do tego folderu:

   ```
   ~/Library/Audio/Plug-Ins/Components
   ```

### Windows

1. Otwórz archiwum zip dla systemu Windows, które zawiera `Composer.vst3`.
2. Aby otworzyć folder według ścieżki, wklej poniższą ścieżkę w pasek adresu Eksploratora plików.
3. Skopiuj `Composer.vst3` do standardowego folderu VST3, który skanuje każdy DAW:

   ```
   C:\Program Files\Common Files\VST3
   ```

   Kopiowanie do tego folderu wymaga uprawnień administratora, więc system Windows poprosi o potwierdzenie.
   Jeśli folder VST3 jeszcze tam nie istnieje, utwórz go.
4. Uruchom DAW (lub przeskanuj wtyczki ponownie), aby znalazł Composera.

Bez uprawnień administratora możesz zamiast tego użyć folderu użytkownika ze specyfikacji VST3 firmy Steinberg:

```
%LOCALAPPDATA%\Programs\Common\VST3
```

Utwórz go, jeśli go brakuje.
Niektóre programy DAW nie skanują go domyślnie, więc dodaj go jako folder wtyczek w ustawieniach wtyczek DAW albo użyj standardowego folderu.

### Aktualizacja

Aby zaktualizować wtyczkę, zastąp dotychczasowe pliki nowszymi.
Zamknij DAW całkowicie i uruchom go ponownie, aby wczytał zaktualizowaną wtyczkę (Dorico utrzymuje starszą wersję w pamięci do momentu zamknięcia swojego silnika audio).

## Pierwsze kroki w DAW

1. Wstaw Composer jako efekt na każdej ścieżce instrumentu: każda instancja to jeden muzyk.
2. Otwórz dowolną instancję.
Każde okno Composera pokazuje cały zespół, a każdego muzyka możesz przesuwać z dowolnego okna.
Przesunięcie muzyka zapisuje parametry jego własnej ścieżki, więc automatyka trafia na właściwą ścieżkę.
3. Przeciągnij muzyków tam, gdzie mają stać, i odtwórz utwór.

![Edytor Composera pokazuje zespół na mapie w widoku Grid.](shot:docs-editor)

Oficjalne wydania pytają jednorazowo, czy chcesz udostępniać anonimowe dane o użyciu, i nic nie jest wysyłane, dopóki nie wyrazisz zgody.
Możesz to zmienić w dowolnym momencie przełącznikiem **Share usage data** w **Settings**.

## Przykładowy projekt

Wypróbuj Composer na przykładowym projekcie: Gustav Holst, The Planets, Op. 32, I. Mars, the Bringer of War.
To pełna orkiestra na 64 ścieżkach, a na każdej ścieżce jest już wstawiony Composer.
To plik MuseScore Studio 4 (.mscz), który korzysta z wbudowanych brzmień MuseScore.
To ciężki projekt, więc potrzebujesz komputera z pewnym zapasem mocy.
Transkrypcja partytury jest autorstwa OpenScore i została udostępniona jako CC0 (domena publiczna).

[Pobierz przykładowy projekt (.mscz, 1,7 MB)](/samples/holst-the-planets-mars.mscz)

1. Otwórz plik w MuseScore Studio.
2. Otwórz okno Composer na dowolnej ścieżce (w mikserze, w insercie Fx ścieżki).
3. Włącz odtwarzanie i przesuwaj muzyków.

Dalej: [Scena](/composer/docs/the-stage).
