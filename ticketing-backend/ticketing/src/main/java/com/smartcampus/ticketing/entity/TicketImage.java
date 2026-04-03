package com.smartcampus.ticketing.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "ticket_images")
public class TicketImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ticket_id")
    private Ticket ticket;

    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    public TicketImage() {
    }

    public TicketImage(Long id, Ticket ticket, String imageUrl) {
        this.id = id;
        this.ticket = ticket;
        this.imageUrl = imageUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Ticket getTicket() { return ticket; }
    public void setTicket(Ticket ticket) { this.ticket = ticket; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private Ticket ticket;
        private String imageUrl;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder ticket(Ticket ticket) { this.ticket = ticket; return this; }
        public Builder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }

        public TicketImage build() {
            TicketImage image = new TicketImage();
            image.id = this.id;
            image.ticket = this.ticket;
            image.imageUrl = this.imageUrl;
            return image;
        }
    }
}
