package com.example.feuerwehrseite_belgershain.util;

import com.example.feuerwehrseite_belgershain.model.CalendarEvent;

import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.List;

public class IcsBuilder {
  private static final String CRLF = "\r\n";
  private static final DateTimeFormatter DT_UTC = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");

  public static byte[] build(String prodId, ZoneId zone, List<CalendarEvent> events) {
    StringBuilder sb = new StringBuilder();

    sb.append("BEGIN:VCALENDAR").append(CRLF);
    sb.append("VERSION:2.0").append(CRLF);
    sb.append("PRODID:").append(escape(prodId)).append(CRLF);
    sb.append("CALSCALE:GREGORIAN").append(CRLF);
    sb.append("METHOD:PUBLISH").append(CRLF);

    String dtstamp = ZonedDateTime.now(ZoneOffset.UTC).format(DT_UTC);

    for (CalendarEvent e : events) {
      sb.append("BEGIN:VEVENT").append(CRLF);
      sb.append("UID:").append(escape(e.uid())).append(CRLF);
      sb.append("DTSTAMP:").append(dtstamp).append(CRLF);

      boolean allDay = e.startHHmm() == null || e.startHHmm().isBlank();
      LocalDate date = LocalDate.parse(e.dateISO());

      if (allDay) {
        sb.append("DTSTART;VALUE=DATE:").append(date.format(DateTimeFormatter.BASIC_ISO_DATE)).append(CRLF);
        sb.append("DTEND;VALUE=DATE:").append(date.plusDays(1).format(DateTimeFormatter.BASIC_ISO_DATE)).append(CRLF);
      } else {
        LocalTime st = LocalTime.parse(e.startHHmm());
        LocalTime en = (e.endHHmm() != null && !e.endHHmm().isBlank()) ? LocalTime.parse(e.endHHmm()) : st.plusHours(1);

        ZonedDateTime start = ZonedDateTime.of(date, st, zone).withZoneSameInstant(ZoneOffset.UTC);
        ZonedDateTime end   = ZonedDateTime.of(date, en, zone).withZoneSameInstant(ZoneOffset.UTC);

        sb.append("DTSTART:").append(start.format(DT_UTC)).append(CRLF);
        sb.append("DTEND:").append(end.format(DT_UTC)).append(CRLF);
      }

      sb.append("SUMMARY:").append(escape(e.title())).append(CRLF);

      if (e.location() != null && !e.location().isBlank()) {
        sb.append("LOCATION:").append(escape(e.location())).append(CRLF);
      }
      if (e.description() != null && !e.description().isBlank()) {
        sb.append("DESCRIPTION:").append(escape(e.description())).append(CRLF);
      }

      sb.append("END:VEVENT").append(CRLF);
    }

    sb.append("END:VCALENDAR").append(CRLF);

    return sb.toString().getBytes(StandardCharsets.UTF_8);
  }

  private static String escape(String s) {
    if (s == null) return "";
    return s
        .replace("\\", "\\\\")
        .replace("\r\n", "\n")
        .replace("\n", "\\n")
        .replace(",", "\\,")
        .replace(";", "\\;");
  }
}