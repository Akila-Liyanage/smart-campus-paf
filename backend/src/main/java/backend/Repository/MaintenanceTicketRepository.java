package backend.Repository;

import backend.Model.MaintenanceTicketModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface MaintenanceTicketRepository extends JpaRepository<MaintenanceTicketModel, Long>, JpaSpecificationExecutor<MaintenanceTicketModel> {
}
