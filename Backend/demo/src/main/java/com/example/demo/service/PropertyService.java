
package com.example.demo.service;

import com.example.demo.entity.Property;
import com.example.demo.entity.User;
import com.example.demo.repository.PropertyRepository;
import com.example.demo.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public PropertyService(
            PropertyRepository propertyRepository,
            UserRepository userRepository) {

        this.propertyRepository = propertyRepository;
        this.userRepository = userRepository;
    }

    // Add a new property
    public Property addProperty(Property property, Long ownerId) {

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Owner not found"));

        if (!"OWNER".equals(owner.getRole())) {
            throw new IllegalArgumentException(
                    "Only property owners can add properties");
        }

        property.setOwner(owner);

        return propertyRepository.save(property);
    }

    // Get properties belonging to a specific owner
    public List<Property> getOwnerProperties(Long ownerId) {

        return propertyRepository.findByOwnerId(ownerId);
    }

    // Get all properties for students
    public List<Property> getAllProperties() {

        return propertyRepository.findAll();
    }
}
