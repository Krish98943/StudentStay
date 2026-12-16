
package com.example.demo.service;

import com.example.demo.entity.Enquiry;
import com.example.demo.entity.Property;
import com.example.demo.entity.User;
import com.example.demo.repository.EnquiryRepository;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public EnquiryService(
            EnquiryRepository enquiryRepository,
            PropertyRepository propertyRepository,
            UserRepository userRepository) {

        this.enquiryRepository = enquiryRepository;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    // Student sends an enquiry
    public Enquiry createEnquiry(
            Long studentId,
            Long propertyId,
            String message) {

        User student = userRepository.findById(studentId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Student not found"));

        if (!"STUDENT".equals(student.getRole())) {
            throw new IllegalArgumentException(
                    "Only students can send enquiries");
        }

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        Enquiry enquiry = new Enquiry();
        enquiry.setStudent(student);
        enquiry.setProperty(property);
        enquiry.setMessage(message);
        enquiry.setStatus("PENDING");

        return enquiryRepository.save(enquiry);
    }

    // Get enquiries sent by a student
    public List<Enquiry> getStudentEnquiries(Long studentId) {
        return enquiryRepository.findByStudentId(studentId);
    }

    // Get enquiries received by an owner
    public List<Enquiry> getOwnerEnquiries(Long ownerId) {
        return enquiryRepository.findByPropertyOwnerId(ownerId);
    }

    // Owner updates enquiry status
    public Enquiry updateStatus(Long enquiryId, Long ownerId, String status) {

        if (!List.of("ACCEPTED", "REJECTED").contains(status)) {
            throw new IllegalArgumentException("Invalid enquiry status");
        }

        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Enquiry not found"));

        if (!enquiry.getProperty().getOwner().getId().equals(ownerId)) {
            throw new IllegalArgumentException(
                    "You cannot update this enquiry");
        }

        enquiry.setStatus(status);

        return enquiryRepository.save(enquiry);
    }
}
