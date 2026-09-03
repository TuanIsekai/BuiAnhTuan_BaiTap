package vn.edu.crs.registrationservice.client;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
@Component
@RequiredArgsConstructor
public class CourseClient {
    private final RestTemplate restTemplate;
    @Value("${course-service.base-url}")
    private String courseServiceBaseUrl;
    /**
     * Goi sang course-service de tru 1 cho.
     * @throws IllegalStateException neu course-service tu choi (het cho,
    khong tim thay mon hoc)
     * @throws IllegalStateException neu khong ket noi duoc course-service
    (service dang tat/timeout)
     */
    public void reserveSeat(Long courseId) {
        String url = courseServiceBaseUrl + "/internal/courses/" +
                courseId + "/reserve-seat";

        System.out.println(">>> CALL COURSE-SERVICE: " + url);

        try {
            restTemplate.exchange(
                    url,
                    HttpMethod.PATCH,
                    null,
                    Void.class
            );

            System.out.println(">>> COURSE-SERVICE OK");

        } catch (Exception e) {
            System.out.println(">>> COURSE-SERVICE ERROR:");
            e.printStackTrace();

            throw new IllegalStateException(
                    "Loi goi course-service: " + e.getMessage()
            );
        }
    }
    public void releaseSeat(Long courseId) {
        String url = courseServiceBaseUrl + "/internal/courses/" +
                courseId + "/release-seat";
        try {
            restTemplate.exchange(url, HttpMethod.PATCH, null,
                    Void.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new IllegalStateException("Mon hoc khong ton tai");
        } catch (HttpServerErrorException |
                 org.springframework.web.client.ResourceAccessException e) {

            throw new IllegalStateException("Khong the ket noi toi course- service, vui long thu lai sau");

        }
    }
}