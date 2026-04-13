package backend.Repository;

import backend.Model.MaintenanceTicketCommentModel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceTicketCommentRepository extends JpaRepository<MaintenanceTicketCommentModel, Long> {
    List<MaintenanceTicketCommentModel> findByTicketIdOrderByCreatedAtAsc(Long ticketId);
}
