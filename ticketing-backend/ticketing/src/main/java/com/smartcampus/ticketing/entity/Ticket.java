package com.smartcampus.ticketing.entity;

import com.smartcampus.ticketing.enums.TicketPriority;
import com.smartcampus.ticketing.enums.TicketStatus;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "tickets")
public class Ticket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "resource_id", nullable = false)
    private Long resourceId;

    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    private TicketPriority priority;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private TicketStatus status;

    @Column(name = "assigned_to")
    private Long assignedTo;

    @Column(name = "contact_details")
    private String contactDetails;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TicketImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @OneToMany(mappedBy = "ticket", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<TicketHistory> history = new ArrayList<>();

    public Ticket() {
    }

    public Ticket(Long resourceId, String category, String description, TicketPriority priority, TicketStatus status, Long assignedTo, String contactDetails, LocalDateTime createdAt, LocalDateTime updatedAt, List<TicketImage> images, List<Comment> comments, List<TicketHistory> history) {
        this.resourceId = resourceId;
        this.category = category;
        this.description = description;
        this.priority = priority;
        this.status = status;
        this.assignedTo = assignedTo;
        this.contactDetails = contactDetails;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.images = images;
        this.comments = comments;
        this.history = history;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getResourceId() { return resourceId; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TicketPriority getPriority() { return priority; }
    public void setPriority(TicketPriority priority) { this.priority = priority; }

    public TicketStatus getStatus() { return status; }
    public void setStatus(TicketStatus status) { this.status = status; }

    public Long getAssignedTo() { return assignedTo; }
    public void setAssignedTo(Long assignedTo) { this.assignedTo = assignedTo; }

    public String getContactDetails() { return contactDetails; }
    public void setContactDetails(String contactDetails) { this.contactDetails = contactDetails; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<TicketImage> getImages() { return images; }
    public void setImages(List<TicketImage> images) { this.images = images; }

    public List<Comment> getComments() { return comments; }
    public void setComments(List<Comment> comments) { this.comments = comments; }

    public List<TicketHistory> getHistory() { return history; }
    public void setHistory(List<TicketHistory> history) { this.history = history; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private Long resourceId;
        private String category;
        private String description;
        private TicketPriority priority;
        private TicketStatus status;
        private Long assignedTo;
        private String contactDetails;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private List<TicketImage> images = new ArrayList<>();
        private List<Comment> comments = new ArrayList<>();
        private List<TicketHistory> history = new ArrayList<>();

        public Builder id(Long id) { this.id = id; return this; }
        public Builder resourceId(Long resourceId) { this.resourceId = resourceId; return this; }
        public Builder category(String category) { this.category = category; return this; }
        public Builder description(String description) { this.description = description; return this; }
        public Builder priority(TicketPriority priority) { this.priority = priority; return this; }
        public Builder status(TicketStatus status) { this.status = status; return this; }
        public Builder assignedTo(Long assignedTo) { this.assignedTo = assignedTo; return this; }
        public Builder contactDetails(String contactDetails) { this.contactDetails = contactDetails; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder updatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; return this; }
        public Builder images(List<TicketImage> images) { this.images = images; return this; }
        public Builder comments(List<Comment> comments) { this.comments = comments; return this; }
        public Builder history(List<TicketHistory> history) { this.history = history; return this; }

        public Ticket build() {
            Ticket ticket = new Ticket();
            ticket.id = this.id;
            ticket.resourceId = this.resourceId;
            ticket.category = this.category;
            ticket.description = this.description;
            ticket.priority = this.priority;
            ticket.status = this.status;
            ticket.assignedTo = this.assignedTo;
            ticket.contactDetails = this.contactDetails;
            ticket.createdAt = this.createdAt;
            ticket.updatedAt = this.updatedAt;
            ticket.images = this.images;
            ticket.comments = this.comments;
            ticket.history = this.history;
            return ticket;
        }
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
