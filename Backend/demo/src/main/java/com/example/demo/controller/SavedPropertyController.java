package com.example.demo.controller;

import com.example.demo.entity.SavedProperty;
import com.example.demo.entity.Property;
import com.example.demo.service.SavedPropertyService;

import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/saved-properties")
@CrossOrigin(origins = "https://studentstay-frontend.onrender.com")
public class SavedPropertyController {

    private final SavedPropertyService savedPropertyService;

    public SavedPropertyController(
            SavedPropertyService savedPropertyService) {
        this.savedPropertyService = savedPropertyService;
    }

    // Save a property
    @PostMapping("/add")
    public Map<String, Object> addSavedProperty(
            @RequestParam Long studentId,
            @RequestParam Long propertyId) {

        savedPropertyService.saveProperty(studentId, propertyId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Property saved successfully!");

        return response;
    }

    // Get saved properties
    @GetMapping("/student/{studentId}")
    public List<Map<String, Object>> getSavedProperties(
            @PathVariable Long studentId) {

        List<SavedProperty> savedProperties =
                savedPropertyService.getSavedProperties(studentId);

        return savedProperties.stream().map(saved -> {

            Property property = saved.getProperty();

            Map<String, Object> result = new HashMap<>();

            result.put("savedId", saved.getId());
            result.put("propertyId", property.getId());
            result.put("title", property.getTitle());
            result.put("type", property.getType());
            result.put("location", property.getLocation());
            result.put("rent", property.getRent());
            result.put("description", property.getDescription());
            result.put("savedAt", saved.getSavedAt());

            return result;

        }).toList();
    }

    // Remove a saved property
    @DeleteMapping("/remove")
    public Map<String, Object> removeSavedProperty(
            @RequestParam Long studentId,
            @RequestParam Long propertyId) {

        savedPropertyService.removeSavedProperty(studentId, propertyId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Property removed from saved list!");

        return response;
    }
}