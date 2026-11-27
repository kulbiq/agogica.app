# Rozwiązywanie problemów

## DAW nie widzi Composera albo pokazuje starą wersję

Po instalacji lub aktualizacji zamknij DAW całkowicie i uruchom go ponownie.
Niektóre programy DAW do tego czasu utrzymują starszą wtyczkę w pamięci (Dorico trzyma ją aż do zamknięcia swojego silnika audio).

## Windows: DAW nie znajduje Composera

Sprawdź, czy plik `Composer.vst3` znajduje się w standardowym folderze VST3:

```
C:\Program Files\Common Files\VST3
```

Jeśli korzystasz z innego folderu, upewnij się, że DAW go skanuje.
Następnie przeskanuj wtyczki albo uruchom DAW ponownie.

## Composer is already open

Naraz aktywne może być tylko jedno okno edytora Composera.
Gdy inne okno Composera jest już otwarte, kolejne wyświetla komunikat „Composer is already open” z przyciskiem **Open here anyway**.
Kliknij **Open here anyway**, aby przenieść edytor do tego okna.

![Kolejne okno wyświetla komunikat Composer is already open z przyciskiem Open here anyway.](shot:docs-already-open)

## Usuwanie Composera

Usuń plik `Composer.vst3` (a na macOS także `Composer.component`) z folderów wtyczek wymienionych w sekcji [Pierwsze kroki](/composer/docs/getting-started).
