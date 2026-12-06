package dev.kushwaha.sandeep.portfolio.app.repository;

import dev.kushwaha.sandeep.portfolio.app.entity.VisitorInquiryEntity;
import dev.kushwaha.sandeep.portfolio.app.entity.VisitorInquiryEntity.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface VisitorInquiryRepository extends JpaRepository<VisitorInquiryEntity, UUID> {

    Page<VisitorInquiryEntity> findByStatus(Status status, Pageable pageable);

    long countByStatus(Status status);
}
