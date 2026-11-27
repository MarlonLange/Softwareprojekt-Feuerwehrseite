package com.example.feuerwehrseite_belgershain.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class StrapiDienstplanService {

  private final RestTemplate rest = new RestTemplate();
  private final String baseApiUrl;   // .../api
  private final String token;

  /**
   * Ein Terminplan je Jahr mit allen Bereichen. populate=* lädt nur eine Ebene,
   * daher werden die Termineinträge in den Bereichs-Komponenten explizit mitgeladen.
   */
  static final String TERMINPLAN_POPULATE = String.join("&",
      "populate[DienstplanAktive][populate]=*",
      "populate[DienstplanJugendHalbjahr1][populate]=*",
      "populate[DienstplanJugendHalbjahr2][populate]=*",
      "populate[FoerdervereinHalbjahr1][populate]=*",
      "populate[FoerdervereinHalbjahr2][populate]=*",
      "populate[Veranstaltungen]=true"
  );

  public StrapiDienstplanService(
      @Value("${app.strapi.base-url}") String strapiBaseUrl,
      @Value("${app.strapi.token:}") String token
  ) {
    String base = (strapiBaseUrl == null ? "" : strapiBaseUrl.trim()).replaceAll("/+$", "");
    this.baseApiUrl = base + "/api";
    this.token = token == null ? "" : token.trim();
  }

  @SuppressWarnings("unchecked")
  public List<Map<String, Object>> fetchDienstplaeneRaw() {
    String url = baseApiUrl + "/terminplans?" + TERMINPLAN_POPULATE;

    HttpHeaders headers = new HttpHeaders();
    headers.setAccept(List.of(MediaType.APPLICATION_JSON));
    if (!token.isBlank()) headers.setBearerAuth(token);

    HttpEntity<Void> entity = new HttpEntity<>(headers);

    ResponseEntity<Map> resp = rest.exchange(url, HttpMethod.GET, entity, Map.class);
    Map<String, Object> body = resp.getBody();

    Object data = body != null ? body.get("data") : null;
    if (!(data instanceof List<?> list)) return List.of();

    List<Map<String, Object>> out = new ArrayList<>();
    for (Object o : list) {
      if (o instanceof Map<?, ?> m) out.add((Map<String, Object>) m);
    }
    return out;
  }
}