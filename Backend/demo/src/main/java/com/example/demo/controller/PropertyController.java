
package com.example.demo.controller;

import com.example.demo.entity.Property;
import com.example.demo.service.PropertyService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "https://studentstay-frontend.onrender.com")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    // Add a new property
    @PostMapping("/add")
    public ResponseEntity<?> addProperty(
            @RequestParam Long ownerId,
            @RequestBody Property property) {

        try {
            Property saved =
                    propertyService.addProperty(property, ownerId);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Property added successfully!");
            response.put("id", saved.getId());
            response.put("title", saved.getTitle());
            response.put("type", saved.getType());
            response.put("location", saved.getLocation());
            response.put("rent", saved.getRent());
            response.put("description", saved.getDescription());
            response.put("ownerId", ownerId);

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Get properties belonging to an owner
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<?> getOwnerProperties(
            @PathVariable Long ownerId) {

        List<Property> properties =
                propertyService.getOwnerProperties(ownerId);

        List<Map<String, Object>> response =
                properties.stream().map(property -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", property.getId());
                    item.put("title", property.getTitle());
                    item.put("type", property.getType());
                    item.put("location", property.getLocation());
                    item.put("rent", property.getRent());
                    item.put("description", property.getDescription());
                    item.put("ownerId", ownerId);
                    return item;
                }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    // Get ALL available properties
    @GetMapping("/all")
    public ResponseEntity<?> getAllProperties() {

        List<Property> properties =
                propertyService.getAllProperties();

        List<Map<String, Object>> response =
                properties.stream().map(property -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", property.getId());
                    item.put("title", property.getTitle());
                    item.put("type", property.getType());
                    item.put("location", property.getLocation());
                    item.put("rent", property.getRent());
                    item.put("description", property.getDescription());
                    return item;
                }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}

