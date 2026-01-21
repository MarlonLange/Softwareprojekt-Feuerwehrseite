package com.example.feuerwehrseite_belgershain.service;

import com.example.feuerwehrseite_belgershain.model.Kalendereintrag;
import com.example.feuerwehrseite_belgershain.repository.KalendereintragRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class KalendereintragService {

    private final KalendereintragRepository kalendereintragRepository;

    @Autowired
    public KalendereintragService(KalendereintragRepository kalendereintragRepository) {
        this.kalendereintragRepository = kalendereintragRepository;
    }

    public List<Kalendereintrag> getAllKalendereintraege() {
        return kalendereintragRepository.findAll();
    }

    public Kalendereintrag saveKalendereintrag(Kalendereintrag kalendereintrag) {
        return kalendereintragRepository.save(kalendereintrag);
    }

    public Kalendereintrag getKalendereintragById(Long id) {
        return kalendereintragRepository.findById(id).orElseThrow();
    }

    public void deleteKalendereintrag(Long id) {
        kalendereintragRepository.deleteById(id);
    }
}
