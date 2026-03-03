package com.example.feuerwehrseite_belgershain.controller;

import com.example.feuerwehrseite_belgershain.service.CalendarExportService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class CalendarIcsController {

  private final CalendarExportService service;
  private final String icsToken;

  public CalendarIcsController(
      CalendarExportService service,
      @Value("${app.calendar.ics-token:}") String icsToken
  ) {
    this.service = service;
    this.icsToken = (icsToken == null) ? "" : icsToken.trim();
  }

  @GetMapping(value = "/calendar.ics", produces = "text/calendar; charset=utf-8")
  public ResponseEntity<byte[]> calendarIcs(
      @RequestParam(value = "token", required = false) String token,
      @RequestParam(value = "download", required = false, defaultValue = "0") int download
  ) {
    if (!icsToken.isBlank()) {
      if (token == null || !icsToken.equals(token)) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
      }
    }

    byte[] ics = service.buildIcs();

    HttpHeaders headers = new HttpHeaders();
    headers.setContentType(MediaType.parseMediaType("text/calendar; charset=utf-8"));
    headers.setCacheControl(CacheControl.noCache());

    if (download == 1) {
      headers.setContentDisposition(ContentDisposition.attachment().filename("feuerwehr-kalender.ics").build());
    }

    return new ResponseEntity<>(ics, headers, HttpStatus.OK);
  }
}