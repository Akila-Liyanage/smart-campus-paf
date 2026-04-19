package backend.Model;

import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(name = "maintenance_ticket_model")
public class MaintenanceTicketModel {

    @Id
    @GeneratedValue
    private Long id;

    @ManyToOne(optional = false)
    private UserModel user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MaintenanceCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MaintenancePriority priority;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private MaintenanceTicketStatus status;

    @Column(nullable = false, length = 200)
    private String resourceLocation;

    @Column(nullable = false, length = 50)
    private String contactNumber;

    @Column(nullable = false, length = 2000)
    private String description;

    @Column(length = 1000)
    private String adminReply;

    @ManyToOne(optional = true)
    private UserModel assignedTechnician;

    @Column(length = 2000)
    private String resolutionNotes;

    @Column(length = 500)
    private String photoPath;

    @Column(length = 255)
    private String photoOriginalName;

    @Column(nullable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant updatedAt;

    public MaintenanceTicketModel() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public UserModel getUser() {
        return user;
    }

    public void setUser(UserModel user) {
        this.user = user;
    }

    public MaintenanceCategory getCategory() {
        return category;
    }

    public void setCategory(MaintenanceCategory category) {
        this.category = category;
    }

    public MaintenancePriority getPriority() {
        return priority;
    }

    public void setPriority(MaintenancePriority priority) {
        this.priority = priority;
    }

    public MaintenanceTicketStatus getStatus() {
        return status;
    }

    public void setStatus(MaintenanceTicketStatus status) {
        this.status = status;
    }

    public String getResourceLocation() {
        return resourceLocation;
    }

    public void setResourceLocation(String resourceLocation) {
        this.resourceLocation = resourceLocation;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAdminReply() {
        return adminReply;
    }

    public void setAdminReply(String adminReply) {
        this.adminReply = adminReply;
    }

    public UserModel getAssignedTechnician() {
        return assignedTechnician;
    }

    public void setAssignedTechnician(UserModel assignedTechnician) {
        this.assignedTechnician = assignedTechnician;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }

    public String getPhotoPath() {
        return photoPath;
    }

    public void setPhotoPath(String photoPath) {
        this.photoPath = photoPath;
    }

    public String getPhotoOriginalName() {
        return photoOriginalName;
    }

    public void setPhotoOriginalName(String photoOriginalName) {
        this.photoOriginalName = photoOriginalName;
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
