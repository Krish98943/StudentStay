package com.example.demo.service;

import com.example.demo.entity.SavedProperty;
import com.example.demo.entity.Property;
import com.example.demo.entity.User;

import com.example.demo.repository.SavedPropertyRepository;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SavedPropertyService {

    private final SavedPropertyRepository savedPropertyRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public SavedPropertyService(
            SavedPropertyRepository savedPropertyRepository,
            PropertyRepository propertyRepository,
            UserRepository userRepository) {

        this.savedPropertyRepository = savedPropertyRepository;
        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    // Save a property
    public SavedProperty saveProperty(Long studentId, Long propertyId) {

        User student = userRepository.findById(studentId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Student not found"));

        if (!"STUDENT".equals(student.getRole())) {
            throw new IllegalArgumentException(
                    "Only students can save properties");
        }

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Property not found"));

        if (savedPropertyRepository.existsByStudentIdAndPropertyId(
                studentId, propertyId)) {
            throw new IllegalArgumentException(
                    "Property is already saved");
        }

        SavedProperty savedProperty = new SavedProperty();
        savedProperty.setStudent(student);
        savedProperty.setProperty(property);

        return savedPropertyRepository.save(savedProperty);
    }

    // Get all saved properties of a student
    public List<SavedProperty> getSavedProperties(Long studentId) {

        return savedPropertyRepository.findByStudentId(studentId);
    }

    // Remove a saved property
    public void removeSavedProperty(Long studentId, Long propertyId) {

        SavedProperty savedProperty =
                savedPropertyRepository
                        .findByStudentIdAndPropertyId(studentId, propertyId)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Saved property not found"));

        savedPropertyRepository.delete(savedProperty);
    }
}