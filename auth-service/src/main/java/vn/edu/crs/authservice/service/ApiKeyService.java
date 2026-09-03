package vn.edu.crs.authservice.service;

import vn.edu.crs.authservice.dto.ApiKeyCreateRequestDTO;
import vn.edu.crs.authservice.dto.ApiKeyResponseDTO;
import vn.edu.crs.authservice.entity.ApiKey;
import vn.edu.crs.authservice.repository.ApiKeyRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApiKeyService {

    private static final String ACTIVE = "ACTIVE";
    private static final String REVOKED = "REVOKED";

    private static final SecureRandom RANDOM = new SecureRandom();

    private final ApiKeyRepository apiKeyRepository;

    /**
     * Cấp API Key mới
     */
    public ApiKeyResponseDTO create(ApiKeyCreateRequestDTO dto) {

        ApiKey apiKey = new ApiKey();

        apiKey.setKeyValue(generateRandomKey());

        apiKey.setOwnerName(dto.getOwnerName());

        apiKey.setScopes(dto.getScopes());

        apiKey.setStatus(ACTIVE);

        apiKey.setCreatedAt(LocalDateTime.now());

        if (dto.getValidDays() != null) {
            apiKey.setExpiresAt(
                    LocalDateTime.now().plusDays(dto.getValidDays())
            );
        } else {
            apiKey.setExpiresAt(null);
        }

        ApiKey saved = apiKeyRepository.save(apiKey);

        return toDTO(saved);
    }

    /**
     * Lấy danh sách tất cả API Key
     */
    public List<ApiKeyResponseDTO> getAll() {

        return apiKeyRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Thu hồi API Key
     */
    public void revoke(Long id) {

        ApiKey apiKey = apiKeyRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Khong tim thay API Key id = " + id
                        )
                );

        apiKey.setStatus(REVOKED);

        apiKeyRepository.save(apiKey);
    }

    /**
     * Kiểm tra API Key có hợp lệ với scope được yêu cầu hay không.
     *
     * Được sử dụng bởi endpoint nội bộ để api-gateway gọi sang.
     */
    public boolean isValidForScope(
            String keyValue,
            String requiredScope
    ) {

        return apiKeyRepository.findByKeyValue(keyValue)

                // Key phải tồn tại

                .filter(k ->
                        ACTIVE.equals(k.getStatus())
                )

                // Key chưa hết hạn

                .filter(k ->
                        k.getExpiresAt() == null
                                || k.getExpiresAt()
                                .isAfter(LocalDateTime.now())
                )

                // Key phải có đúng scope yêu cầu

                .filter(k ->
                        List.of(k.getScopes().split(","))
                                .contains(requiredScope)
                )

                .isPresent();
    }

    /**
     * Sinh API Key ngẫu nhiên bằng SecureRandom.
     */
    private String generateRandomKey() {

        byte[] bytes = new byte[24];

        RANDOM.nextBytes(bytes);

        return "crs_"
                + Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    /**
     * Chuyển Entity thành DTO.
     */
    private ApiKeyResponseDTO toDTO(ApiKey k) {

        return new ApiKeyResponseDTO(
                k.getId(),
                k.getKeyValue(),
                k.getOwnerName(),
                k.getScopes(),
                k.getStatus(),
                k.getExpiresAt(),
                k.getCreatedAt()
        );
    }
}