package com.smartcampus.ticketing.repository;

import com.smartcampus.ticketing.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByResourceId(Long resourceId);
    List<Ticket> findByAssignedTo(Long assignedTo);
}
