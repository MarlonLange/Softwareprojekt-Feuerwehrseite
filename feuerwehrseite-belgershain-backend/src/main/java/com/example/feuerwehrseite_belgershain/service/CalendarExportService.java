package com.example.feuerwehrseite_belgershain.service;

import com.example.feuerwehrseite_belgershain.model.CalendarEvent;
import com.example.feuerwehrseite_belgershain.model.KalenderBereich;
import com.example.feuerwehrseite_belgershain.util.IcsBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.ZoneId;
import java.util.*;

@Service
public class CalendarExportService {

  private final StrapiDienstplanService strapi;
  private final ZoneId zone;

  public CalendarExportService(
      StrapiDienstplanService strapi,
      @Value("${app.calendar.timezone:Europe/Berlin}") String tz
  ) {
    this.strapi = strapi;
    this.zone = ZoneId.of(tz);
  }

  /** Feld, das direkt eine Termineintrag-Liste ist (alle anderen sind Komponenten mit Termineintrag-Liste). */
  static final String VERANSTALTUNGEN = "Veranstaltungen";

  /** ICS mit allen Bereichen. */
  public byte[] buildIcs() {
    return buildIcs(EnumSet.allOf(KalenderBereich.class));
  }

  /** ICS nur mit den Terminen der ausgewählten Bereiche. */
  public byte[] buildIcs(Set<KalenderBereich> bereiche) {
    List<Map<String, Object>> terminplaene = strapi.fetchDienstplaeneRaw();
    List<CalendarEvent> events = new ArrayList<>();
    Set<String> gesehen = new HashSet<>();

    for (Map<String, Object> terminplan : terminplaene) {
      for (Map<String, Object> raw : collectEntries(unwrap(terminplan), bereiche)) {

        String dateISO = normalizeISODate(raw.get("Datum"));
        if (dateISO == null) dateISO = normalizeISODate(raw.get("date"));
        if (dateISO == null) dateISO = normalizeISODate(raw.get("datum"));
        if (dateISO == null) continue;

        String title = str(raw.get("Thema"));
        if (title.isBlank()) title = str(raw.get("title"));
        if (title.isBlank()) title = "Termin";

        String start = normalizeHHmm(raw.get("Von"));
        if (start.isBlank()) start = normalizeHHmm(raw.get("time"));

        String end = normalizeHHmm(raw.get("Bis"));
        if (end.isBlank()) end = normalizeHHmm(raw.get("endTime"));

        String location = str(raw.get("Ort"));
        if (location.isBlank()) location = str(raw.get("location"));

        String description = str(raw.get("Beschreibung"));
        if (description.isBlank()) description = str(raw.get("description"));

        // Gleicher Termin in mehreren Bereichen (z. B. Martinsumzug bei Jugend und Veranstaltungen) nur einmal
        if (!gesehen.add(dateISO + "|" + title.trim().toLowerCase(Locale.ROOT))) continue;

        String id = String.valueOf(raw.getOrDefault("id", dateISO + "-" + title + "-" + start));
        String uid = "terminplan-" + id + "@feuerwehr-belgershain";

        events.add(new CalendarEvent(uid, title.trim(), dateISO, start, end, location.trim(), description.trim()));
      }
    }

    return IcsBuilder.build("-//Feuerwehr Belgershain//Kalender//DE", zone, events);
  }

  /**
   * Sammelt die Termineinträge der ausgewählten Bereiche eines Terminplans:
   * Dienstplan Aktive, Dienstplan Jugend (Halbjahre), Termine Förderverein (Halbjahre) und Veranstaltungen.
   */
  static List<Map<String, Object>> collectEntries(Map<String, Object> terminplan, Set<KalenderBereich> bereiche) {
    List<Map<String, Object>> out = new ArrayList<>();
    if (terminplan == null || bereiche == null) return out;

    // Feste Reihenfolge (Aktive, Jugend, Förderverein, Veranstaltungen) unabhängig von der Eingabe
    for (KalenderBereich bereich : KalenderBereich.values()) {
      if (!bereiche.contains(bereich)) continue;
      for (String feld : bereich.felder()) {
        Object wert = terminplan.get(feld);
        List<Map<String, Object>> eintraege = VERANSTALTUNGEN.equals(feld)
            ? extractArray(wert)
            : (wert instanceof Map<?, ?> ? extractArray(unwrap(castMap(wert)).get("Termineintrag")) : List.of());
        for (Map<String, Object> e : eintraege) out.add(unwrap(e));
      }
    }

    return out;
  }

  /** Termineinträge aller Bereiche eines Terminplans. */
  static List<Map<String, Object>> collectEntries(Map<String, Object> terminplan) {
    return collectEntries(terminplan, EnumSet.allOf(KalenderBereich.class));
  }

  /** Entpackt ggf. "attributes" (Strapi v4-Format). */
  private static Map<String, Object> unwrap(Map<String, Object> m) {
    Object attr = m.get("attributes");
    return (attr instanceof Map<?, ?>) ? castMap(attr) : m;
  }

  @SuppressWarnings("unchecked")
  private static Map<String, Object> castMap(Object o) {
    return (Map<String, Object>) o;
  }

  @SuppressWarnings("unchecked")
  private static List<Map<String, Object>> extractArray(Object candidate) {
    if (candidate instanceof List<?> list) {
      List<Map<String, Object>> out = new ArrayList<>();
      for (Object o : list) if (o instanceof Map<?, ?> m) out.add((Map<String, Object>) m);
      return out;
    }
    if (candidate instanceof Map<?, ?> m) {
      Object data = ((Map<String, Object>) m).get("data");
      if (data instanceof List<?> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Object o : list) if (o instanceof Map<?, ?> mm) out.add((Map<String, Object>) mm);
        return out;
      }
    }
    return List.of();
  }

  private static String normalizeISODate(Object v) {
    if (v == null) return null;
    String s = String.valueOf(v).trim();
    if (s.length() >= 10 && s.charAt(4) == '-' && s.charAt(7) == '-') return s.substring(0, 10);
    return null;
  }

  private static String normalizeHHmm(Object v) {
    if (v == null) return "";
    String s = String.valueOf(v).trim().replace(".", ":");
    String[] p = s.split(":");
    if (p.length < 2) return "";
    try {
      int h = Integer.parseInt(p[0]);
      int m = Integer.parseInt(p[1]);
      h = Math.max(0, Math.min(23, h));
      m = Math.max(0, Math.min(59, m));
      return String.format("%02d:%02d", h, m);
    } catch (Exception e) {
      return "";
    }
  }

  private static String str(Object v) {
    return v == null ? "" : String.valueOf(v);
  }
}