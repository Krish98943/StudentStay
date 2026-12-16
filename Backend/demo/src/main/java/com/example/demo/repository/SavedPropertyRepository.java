package com.example.demo.repository;

import com.example.demo.entity.SavedProperty;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavedPropertyRepository extends JpaRepository<SavedProperty, Long> {

    List<SavedProperty> findByStudentId(Long studentId);

    Optional<SavedProperty> findByStudentIdAndPropertyId(
        Long studentId,
        Long propertyId
    );

    boolean existsByStudentIdAndPropertyId(
        Long studentId,
        Long propertyId
    );
}