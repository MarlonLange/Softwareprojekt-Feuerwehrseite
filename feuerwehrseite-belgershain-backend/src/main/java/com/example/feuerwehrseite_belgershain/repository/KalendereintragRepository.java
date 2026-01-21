package com.example.feuerwehrseite_belgershain.repository;

import com.example.feuerwehrseite_belgershain.model.Kalendereintrag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KalendereintragRepository extends JpaRepository<Kalendereintrag, Long> {
}
