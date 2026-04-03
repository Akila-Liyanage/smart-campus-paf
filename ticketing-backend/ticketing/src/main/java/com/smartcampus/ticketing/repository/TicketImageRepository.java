package com.smartcampus.ticketing.repository;

import com.smartcampus.ticketing.entity.TicketImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TicketImageRepository extends JpaRepository<TicketImage, Long> {
}
