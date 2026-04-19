package backend.Model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "maintenance_ticket_comment_model")
public class MaintenanceTicketCommentModel {

    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne(optional = false)
    private MaintenanceTicketModel ticket;

    @ManyToOne(optional = false)
    private UserModel author;

    @Column(nullable = false, length = 2000)
    private String body;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    public MaintenanceTicketCommentModel() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public MaintenanceTicketModel getTicket() {
        return ticket;
    }

    public void setTicket(MaintenanceTicketModel ticket) {
        this.ticket = ticket;
    }

    public UserModel getAuthor() {
        return author;
    }

    public void setAuthor(UserModel author) {
        this.author = author;
    }

    public String getBody() {
        return body;
    }

    public void setBody(String body) {
        this.body = body;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
