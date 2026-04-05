package backend.Controller;

import backend.Model.InventoryModel;
import backend.Repository.InventoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.io.File;
import java.io.IOException;
import java.nio.file.Paths;

@RestController
@CrossOrigin(
    originPatterns = {"http://localhost:*", "http://127.0.0.1:*"},
        allowedHeaders = "*",
        methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}
)
public class InventoryController {
    @Autowired
    private InventoryRepository inventoryRepository;

    @PostMapping("/inventory")
    public InventoryModel newInventoryModel(@RequestBody InventoryModel newInventoryModel ) {
        return inventoryRepository.save(newInventoryModel);
    }

    @GetMapping("/inventory")
    public List<InventoryModel> getAllInventory() {
        return inventoryRepository.findAll();
    }

    @GetMapping("/inventory/{id}")
    public InventoryModel getInventoryById(@PathVariable Long id) {
        return inventoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Inventory item not found"));
    }

    @PutMapping("/inventory/{id}")
    public InventoryModel updateInventory(@RequestBody InventoryModel newInventoryModel, @PathVariable Long id) {
        return inventoryRepository.findById(id)
                .map(inventoryModel -> {
                    inventoryModel.setItem(newInventoryModel.getItem());
                    inventoryModel.setItemImage(newInventoryModel.getItemImage());
                    inventoryModel.setIteamName(newInventoryModel.getIteamName());
                    inventoryModel.setItemQty(newInventoryModel.getItemQty());
                    inventoryModel.setItemDetails(newInventoryModel.getItemDetails());
                    return inventoryRepository.save(inventoryModel);
                })
                .orElseGet(() -> inventoryRepository.save(newInventoryModel));
    }

    @DeleteMapping("/inventory/{id}")
    public String deleteInventory(@PathVariable Long id) {
        inventoryRepository.deleteById(id);
        return "Deleted";
    }

    @PostMapping("/inventory/itemImg")
    public String ItemImg(@RequestParam("file")MultipartFile file) {
        String folder="src/main/uploads";
        String itemImage=file.getOriginalFilename();

        try {
            File uploadDir =new File(folder);
            if (!uploadDir.exists()) {
                uploadDir.mkdir();
            }
            file.transferTo(Paths.get(folder,itemImage));
        }catch(IOException e){
            e.printStackTrace();
            return "Error uploading file;" + itemImage;
        }
        return itemImage;
    }
}
