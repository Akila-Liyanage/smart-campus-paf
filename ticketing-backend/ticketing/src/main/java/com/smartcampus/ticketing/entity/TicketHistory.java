package com.smartcampus.ticketing.entity;

import com.smartcampus.ticketing.enums.TicketStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ticket_history")
public class TicketHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id")
    private Ticket ticket;

    @Enumerated(EnumType.STRING)
    @Column(name = "old_status")
    private TicketStatus oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status")
    private TicketStatus newStatus;

    @Column(name = "changed_by")
    private Long changedBy;

    @Column(name = "changed_at")
    private LocalDateTime changedAt;

    public TicketHistory() {
    }

    public TicketHistory(Long id, Ticket ticket, TicketStatus oldStatus, TicketStatus newStatus, Long changedBy, LocalDateTime changedAt) {
        this.id = id;
        this.ticket = ticket;
        this.oldStatus = oldStatus;
        this.newStatus = newStatus;
        this.changedBy = changedBy;
        this.changedAt = changedAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Ticket getTicket() { return ticket; }
    public void setTicket(Ticket ticket) { this.ticket = ticket; }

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
        private Long id;
        private Ticket ticket;
        private TicketStatus oldStatus;
        private TicketStatus newStatus;
        private Long changedBy;
        private LocalDateTime changedAt;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder ticket(Ticket ticket) { this.ticket = ticket; return this; }
        public Builder oldStatus(TicketStatus oldStatus) { this.oldStatus = oldStatus; return this; }
        public Builder newStatus(TicketStatus newStatus) { this.newStatus = newStatus; return this; }
        public Builder changedBy(Long changedBy) { this.changedBy = changedBy; return this; }
        public Builder changedAt(LocalDateTime changedAt) { this.changedAt = changedAt; return this; }

        public TicketHistory build() {
            TicketHistory history = new TicketHistory();
            history.id = this.id;
            history.ticket = this.ticket;
            history.oldStatus = this.oldStatus;
            history.newStatus = this.newStatus;
            history.changedBy = this.changedBy;
            history.changedAt = this.changedAt;
            return history;
        }
    }

    @PrePersist
    protected void onCreate() {
        this.changedAt = LocalDateTime.now();
    }
}
