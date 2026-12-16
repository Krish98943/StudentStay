
package com.example.demo.controller;

import com.example.demo.entity.Enquiry;
import com.example.demo.service.EnquiryService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/enquiries")
@CrossOrigin(origins = "https://studentstay-frontend.onrender.com")
public class EnquiryController {

    private final EnquiryService enquiryService;

    public EnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    // Student sends enquiry
    @PostMapping("/send")
    public ResponseEntity<?> sendEnquiry(
            @RequestParam Long studentId,
            @RequestParam Long propertyId,
            @RequestBody Map<String, String> request) {
        try {
            Enquiry enquiry = enquiryService.createEnquiry(
                    studentId,
                    propertyId,
                    request.get("message")
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Enquiry sent successfully!",
                    "enquiryId", enquiry.getId(),
                    "status", enquiry.getStatus()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Student views their enquiries
    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> getStudentEnquiries(
            @PathVariable Long studentId) {

        List<Enquiry> enquiries =
                enquiryService.getStudentEnquiries(studentId);

        return ResponseEntity.ok(
                enquiries.stream().map(this::convertToMap)
                        .collect(Collectors.toList())
        );
    }

    // Owner views received enquiries
    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<?> getOwnerEnquiries(
            @PathVariable Long ownerId) {

        List<Enquiry> enquiries =
                enquiryService.getOwnerEnquiries(ownerId);

        return ResponseEntity.ok(
                enquiries.stream().map(this::convertToMap)
                        .collect(Collectors.toList())
        );
    }

    // Owner accepts or rejects an enquiry
    @PutMapping("/{enquiryId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long enquiryId,
            @RequestParam Long ownerId,
            @RequestParam String status) {
        try {
            Enquiry enquiry = enquiryService.updateStatus(
                    enquiryId, ownerId, status.toUpperCase()
            );

            return ResponseEntity.ok(Map.of(
                    "message", "Enquiry status updated!",
                    "status", enquiry.getStatus()
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // Convert enquiry into a safe response
    private Map<String, Object> convertToMap(Enquiry enquiry) {

        Map<String, Object> item = new HashMap<>();

        item.put("id", enquiry.getId());
        item.put("message", enquiry.getMessage());
        item.put("status", enquiry.getStatus());
        item.put("createdAt", enquiry.getCreatedAt());

        item.put("studentId", enquiry.getStudent().getId());
        item.put("studentName", enquiry.getStudent().getFullName());
        item.put("studentEmail", enquiry.getStudent().getEmail());
        item.put("studentPhone", enquiry.getStudent().getPhone());

        item.put("propertyId", enquiry.getProperty().getId());
        item.put("propertyTitle", enquiry.getProperty().getTitle());
        item.put("propertyLocation", enquiry.getProperty().getLocation());

        return item;
    }
}
