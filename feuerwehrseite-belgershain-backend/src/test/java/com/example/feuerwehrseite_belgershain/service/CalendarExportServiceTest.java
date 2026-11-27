package com.example.feuerwehrseite_belgershain.service;

import com.example.feuerwehrseite_belgershain.model.KalenderBereich;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CalendarExportServiceTest {

  private static Map<String, Object> eintrag(int id, String datum, String thema, String von, String bis) {
    Map<String, Object> m = new HashMap<>();
    m.put("id", id);
    m.put("Datum", datum);
    m.put("Thema", thema);
    m.put("Von", von);
    m.put("Bis", bis);
    m.put("Ort", "Gerätehaus der FFW Belgershain");
    return m;
  }

  @SafeVarargs
  private static Map<String, Object> bereich(Map<String, Object>... eintraege) {
    Map<String, Object> m = new HashMap<>();
    m.put("Termineintrag", List.of(eintraege));
    return m;
  }

  private static Map<String, Object> terminplan() {
    Map<String, Object> tp = new HashMap<>();
    tp.put("Jahr", "2026");
    tp.put("DienstplanAktive", bereich(eintrag(1, "2026-01-09", "Eisrettung / Knotenkunde", "18:30:00.000", "20:45:00.000")));
    tp.put("DienstplanJugendHalbjahr1", bereich());
    tp.put("DienstplanJugendHalbjahr2", bereich(
        eintrag(2, "2026-08-21", "Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)", "16:00:00.000", "18:00:00.000"),
        eintrag(3, "2026-11-13", "Martinsumzug", "16:00:00.000", "18:00:00.000")
    ));
    tp.put("FoerdervereinHalbjahr1", bereich(eintrag(4, "2026-01-29", "Vereinstreffen", "18:00:00.000", "20:00:00.000")));
    tp.put("FoerdervereinHalbjahr2", null);
    tp.put("Veranstaltungen", List.of(eintrag(5, "2026-11-13", "Martinsumzug", "18:30:00.000", "20:45:00.000")));
    return tp;
  }

  private static String buildIcs(List<Map<String, Object>> terminplaene) {
    StrapiDienstplanService strapi = mock(StrapiDienstplanService.class);
    when(strapi.fetchDienstplaeneRaw()).thenReturn(terminplaene);
    return new String(new CalendarExportService(strapi, "Europe/Berlin").buildIcs(), StandardCharsets.UTF_8);
  }

  private static long anzahl(String text, String teil) {
    return text.lines().filter(l -> l.equals(teil)).count();
  }

  @Test
  void sammeltTermineAusAllenBereichen() {
    List<Map<String, Object>> eintraege = CalendarExportService.collectEntries(terminplan());

    assertThat(eintraege).extracting(e -> e.get("Thema")).containsExactly(
        "Eisrettung / Knotenkunde",
        "Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)",
        "Martinsumzug",
        "Vereinstreffen",
        "Martinsumzug"
    );
  }

  @Test
  void icsEnthaeltAktiveJugendFoerdervereinUndVeranstaltungen() {
    String ics = buildIcs(List.of(terminplan()));

    assertThat(ics).contains("SUMMARY:Eisrettung / Knotenkunde");
    assertThat(ics).contains("SUMMARY:Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)");
    assertThat(ics).contains("SUMMARY:Vereinstreffen");
    assertThat(ics).contains("UID:terminplan-1@feuerwehr-belgershain");
    // 21.08.2026 16:00 Uhr MESZ = 14:00 UTC
    assertThat(ics).contains("DTSTART:20260821T140000Z");
    assertThat(anzahl(ics, "BEGIN:VEVENT")).isEqualTo(4);
  }

  @Test
  void gleicherTerminInMehrerenBereichenWirdNurEinmalExportiert() {
    String ics = buildIcs(List.of(terminplan()));

    assertThat(anzahl(ics, "SUMMARY:Martinsumzug")).isEqualTo(1);
  }

  private static String buildIcs(List<Map<String, Object>> terminplaene, Set<KalenderBereich> bereiche) {
    StrapiDienstplanService strapi = mock(StrapiDienstplanService.class);
    when(strapi.fetchDienstplaeneRaw()).thenReturn(terminplaene);
    return new String(new CalendarExportService(strapi, "Europe/Berlin").buildIcs(bereiche), StandardCharsets.UTF_8);
  }

  @Test
  void exportiertNurAusgewaehlteBereiche() {
    String ics = buildIcs(List.of(terminplan()), EnumSet.of(KalenderBereich.AKTIVE, KalenderBereich.VERANSTALTUNGEN));

    assertThat(ics).contains("SUMMARY:Eisrettung / Knotenkunde");
    assertThat(ics).contains("SUMMARY:Martinsumzug");
    assertThat(ics).doesNotContain("SUMMARY:Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)");
    assertThat(ics).doesNotContain("SUMMARY:Vereinstreffen");
    assertThat(anzahl(ics, "BEGIN:VEVENT")).isEqualTo(2);
  }

  @Test
  void terminAusMehrerenBereichenErscheintAuchMitNurEinemDavon() {
    String ics = buildIcs(List.of(terminplan()), EnumSet.of(KalenderBereich.VERANSTALTUNGEN));

    assertThat(anzahl(ics, "SUMMARY:Martinsumzug")).isEqualTo(1);
    assertThat(anzahl(ics, "BEGIN:VEVENT")).isEqualTo(1);
  }

  @Test
  void jugendUmfasstBeideHalbjahre() {
    Map<String, Object> tp = terminplan();
    tp.put("DienstplanJugendHalbjahr1", bereich(eintrag(6, "2026-02-06", "Erste Hilfe", "16:00:00.000", "18:00:00.000")));

    String ics = buildIcs(List.of(tp), EnumSet.of(KalenderBereich.JUGEND));

    assertThat(ics).contains("SUMMARY:Erste Hilfe");
    assertThat(ics).contains("SUMMARY:Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)");
    assertThat(ics).contains("SUMMARY:Martinsumzug");
    assertThat(anzahl(ics, "BEGIN:VEVENT")).isEqualTo(3);
  }

  @Test
  void parstBereicheAusUrlParameter() {
    assertThat(KalenderBereich.parse(List.of("aktive,Veranstaltungen", " foerderverein ")))
        .containsExactlyInAnyOrder(KalenderBereich.AKTIVE, KalenderBereich.VERANSTALTUNGEN, KalenderBereich.FOERDERVEREIN);
    assertThat(KalenderBereich.parse(List.of(""))).isEmpty();
    assertThatThrownBy(() -> KalenderBereich.parse(List.of("aktive,unbekannt")))
        .isInstanceOf(IllegalArgumentException.class);
  }

  @Test
  void leereOderFehlendeBereicheFuehrenZuLeeremKalender() {
    Map<String, Object> leer = new HashMap<>();
    leer.put("Jahr", "2027");

    String ics = buildIcs(List.of(leer));

    assertThat(ics).startsWith("BEGIN:VCALENDAR");
    assertThat(ics).doesNotContain("BEGIN:VEVENT");
  }

  @Test
  void unterstuetztAttributesFormatVonStrapiV4() {
    Map<String, Object> mitAttributes = Map.of("id", 1, "attributes", terminplan());

    String ics = buildIcs(List.of(mitAttributes));

    assertThat(anzahl(ics, "BEGIN:VEVENT")).isEqualTo(4);
  }
}
