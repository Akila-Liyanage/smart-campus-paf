package com.smartcampus.ticketing.dto;

import com.smartcampus.ticketing.enums.TicketStatus;

import java.time.LocalDateTime;

public class TicketHistoryResponse {
    private TicketStatus oldStatus;
    private TicketStatus newStatus;
    private Long changedBy;
    private LocalDateTime changedAt;

    public TicketHistoryResponse() {
    }

    public TicketHistoryResponse(TicketStatus oldStatus, TicketStatus newStatus, Long changedBy, LocalDateTime changedAt) {
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.changedBy = changedBy;
        this.changedAt = changedAt;
    }

    public TicketStatus getOldStatus() { return oldStatus; }
    public void setOldStatus(TicketStatus oldStatus) { this.oldStatus = oldStatus; }

    public TicketStatus getNewStatus() { return newStatus; }
    public void setNewStatus(TicketStatus newStatus) { this.newStatus = newStatus; }

    public Long getChangedBy() { return changedBy; }
    public void setChangedBy(Long changedBy) { this.changedBy = changedBy; }

    public LocalDateTime getChangedAt() { return changedAt; }
    public void setChangedAt(LocalDateTime changedAt) { this.changedAt = changedAt; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private TicketStatus oldStatus;
        private TicketStatus newStatus;
        private Long changedBy;
        private LocalDateTime changedAt;

        public Builder oldStatus(TicketStatus oldStatus) { this.oldStatus = oldStatus; return this; }
        public Builder newStatus(TicketStatus newStatus) { this.newStatus = newStatus; return this; }
        public Builder changedBy(Long changedBy) { this.changedBy = changedBy; return this; }
        public Builder changedAt(LocalDateTime changedAt) { this.changedAt = changedAt; return this; }

        public TicketHistoryResponse build() {
            TicketHistoryResponse response = new TicketHistoryResponse();
            response.oldStatus = this.oldStatus;
            response.newStatus = this.newStatus;
            response.changedBy = this.changedBy;
            response.changedAt = this.changedAt;
            return response;
        }
    }
}
