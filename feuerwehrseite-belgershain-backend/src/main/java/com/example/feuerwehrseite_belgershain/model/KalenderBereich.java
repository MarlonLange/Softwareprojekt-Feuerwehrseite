package com.example.feuerwehrseite_belgershain.model;

import java.util.*;

/**
 * Filterbare Bereiche des Kalenders. Entspricht {@code KALENDER_FILTER} im Frontend
 * (utils/terminplan.js): ein Bereich fasst ein oder mehrere Felder eines Terminplans zusammen.
 */
public enum KalenderBereich {
  AKTIVE("aktive", List.of("DienstplanAktive")),
  JUGEND("jugend", List.of("DienstplanJugendHalbjahr1", "DienstplanJugendHalbjahr2")),
  FOERDERVEREIN("foerderverein", List.of("FoerdervereinHalbjahr1", "FoerdervereinHalbjahr2")),
  VERANSTALTUNGEN("veranstaltungen", List.of("Veranstaltungen"));

  private final String key;
  private final List<String> felder;

  KalenderBereich(String key, List<String> felder) {
    this.key = key;
    this.felder = felder;
  }

  /** Schlüssel, wie er im URL-Parameter {@code bereiche} verwendet wird. */
  public String key() {
    return key;
  }

  /** Felder des Strapi-Terminplans, die zu diesem Bereich gehören. */
  public List<String> felder() {
    return felder;
  }

  public static Optional<KalenderBereich> fromKey(String key) {
    if (key == null) return Optional.empty();
    String k = key.trim().toLowerCase(Locale.ROOT);
    for (KalenderBereich b : values()) {
      if (b.key.equals(k)) return Optional.of(b);
    }
    return Optional.empty();
  }

  /**
   * Wandelt die Schlüssel aus dem URL-Parameter in Bereiche um.
   * Leere Einträge werden ignoriert; unbekannte Schlüssel führen zu einer Exception.
   */
  public static Set<KalenderBereich> parse(Collection<String> keys) {
    Set<KalenderBereich> out = EnumSet.noneOf(KalenderBereich.class);
    for (String raw : keys) {
      if (raw == null) continue;
      for (String teil : raw.split(",")) {
        if (teil.isBlank()) continue;
        out.add(fromKey(teil).orElseThrow(
            () -> new IllegalArgumentException("Unbekannter Bereich: " + teil.trim())));
      }
    }
    return out;
  }
}
