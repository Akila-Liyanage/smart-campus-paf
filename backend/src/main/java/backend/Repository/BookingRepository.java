package backend.Repository;

import backend.Model.BookingModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface BookingRepository extends JpaRepository<BookingModel, Long>, JpaSpecificationExecutor<BookingModel> {
}
