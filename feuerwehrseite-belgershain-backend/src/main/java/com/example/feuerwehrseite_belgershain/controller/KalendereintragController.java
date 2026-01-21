package com.example.feuerwehrseite_belgershain.controller;

import com.example.feuerwehrseite_belgershain.model.Kalendereintrag;
import com.example.feuerwehrseite_belgershain.service.KalendereintragService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/kalendereintrag")
public class KalendereintragController {

    private final KalendereintragService kalendereintragService;

    @Autowired
    public KalendereintragController(KalendereintragService kalendereintragService){
        this.kalendereintragService = kalendereintragService;
    }

    @GetMapping
    public List<Kalendereintrag> getAllKalendereintraege(){
        return kalendereintragService.getAllKalendereintraege();
    }

    @PostMapping
    public Kalendereintrag saveProduct(@RequestBody Kalendereintrag kalendereintrag){
        return kalendereintragService.saveKalendereintrag(kalendereintrag);
    }

    @GetMapping("/{id}")
    public Kalendereintrag getProductById(@PathVariable Long id) {
        return kalendereintragService.getKalendereintragById(id);
    }

    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        kalendereintragService.deleteKalendereintrag(id);
    }
}
