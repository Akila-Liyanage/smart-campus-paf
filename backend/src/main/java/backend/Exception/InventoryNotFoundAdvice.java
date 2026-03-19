package backend.Exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.HashMap;
import java.util.Map;

@ControllerAdvice
public class InventoryNotFoundAdvice {
    @ResponseBody
    @ExceptionHandler(InventoryNotfoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public Map<String,String>exeptionHandler(InventoryNotfoundException exception) {
        Map<String,String> errormap = new HashMap<>();
        errormap.put("errormessage", exception.getMessage());
        return errormap;


    }
}
