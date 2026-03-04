package com.example.feuerwehrseite_belgershain.model;

public record CalendarEvent(
    String uid,
    String title,
    String dateISO,
    String startHHmm,
    String endHHmm,
    String location,
    String description
) {}