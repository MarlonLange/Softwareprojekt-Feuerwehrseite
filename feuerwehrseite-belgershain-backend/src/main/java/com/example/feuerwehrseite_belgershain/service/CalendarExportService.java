package com.example.feuerwehrseite_belgershain.service;

import com.example.feuerwehrseite_belgershain.model.CalendarEvent;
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

  @SuppressWarnings("unchecked")
  public byte[] buildIcs() {
    List<Map<String, Object>> dienstplaene = strapi.fetchDienstplaeneRaw();
    List<CalendarEvent> events = new ArrayList<>();

    for (Map<String, Object> dp : dienstplaene) {
      Object attrObj = dp.get("attributes");
      Map<String, Object> dpRaw = (attrObj instanceof Map<?, ?> m) ? (Map<String, Object>) m : dp;

      Object entriesCandidate =
          firstNonNull(
              dpRaw.get("Dienstplaneintrag"),
              dpRaw.get("dienstplaneintrag"),
              dpRaw.get("Dienstplaneintrags"),
              dpRaw.get("dienstplaneintrags"),
              dpRaw.get("entries")
          );

      List<Map<String, Object>> entries = extractArray(entriesCandidate);

      for (Map<String, Object> entry : entries) {
        Object entryAttrObj = entry.get("attributes");
        Map<String, Object> raw = (entryAttrObj instanceof Map<?, ?> m) ? (Map<String, Object>) m : entry;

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

        String id = String.valueOf(raw.getOrDefault("id", entry.getOrDefault("id", dateISO + "-" + title + "-" + start)));
        String uid = "dienstplan-" + id + "@feuerwehr-belgershain";

        events.add(new CalendarEvent(uid, title.trim(), dateISO, start, end, location.trim(), description.trim()));
      }
    }

    return IcsBuilder.build("-//Feuerwehr Belgershain//Kalender//DE", zone, events);
  }

  private static Object firstNonNull(Object... o) {
    for (Object x : o) if (x != null) return x;
    return null;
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