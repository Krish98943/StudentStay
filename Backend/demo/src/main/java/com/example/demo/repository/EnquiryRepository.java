
package com.example.demo.repository;

import com.example.demo.entity.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {

    // Get all enquiries sent by a student
    List<Enquiry> findByStudentId(Long studentId);

    // Get all enquiries for properties owned by an owner
    List<Enquiry> findByPropertyOwnerId(Long ownerId);
}
