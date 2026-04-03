package com.smartcampus.ticketing.dto;

import com.smartcampus.ticketing.enums.TicketStatus;
import jakarta.validation.constraints.NotNull;

public class TicketStatusUpdateRequest {

    @NotNull(message = "New status is required")
    private TicketStatus newStatus;

    @NotNull(message = "Changed by user ID is required")
    private Long changedByUserId;

    public TicketStatusUpdateRequest() {
    }

    public TicketStatusUpdateRequest(TicketStatus newStatus, Long changedByUserId) {
        this.newStatus = newStatus;
        this.changedByUserId = changedByUserId;
    }

    public TicketStatus getNewStatus() { return newStatus; }
    public void setNewStatus(TicketStatus newStatus) { this.newStatus = newStatus; }

    public Long getChangedByUserId() { return changedByUserId; }
    public void setChangedByUserId(Long changedByUserId) { this.changedByUserId = changedByUserId; }
}
