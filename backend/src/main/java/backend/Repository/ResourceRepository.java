package backend.Repository;

import backend.Model.ResourceModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ResourceRepository extends JpaRepository<ResourceModel, Long>, JpaSpecificationExecutor<ResourceModel> {
}
