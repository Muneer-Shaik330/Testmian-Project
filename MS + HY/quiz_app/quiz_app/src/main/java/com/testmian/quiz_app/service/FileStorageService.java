package com.testmian.quiz_app.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Base64;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger log = LoggerFactory.getLogger(FileStorageService.class);

    @Value("${app.file-storage.path:./uploads/violations}")
    private String storagePath;

    public String saveBase64Image(String base64Image, Long attemptId, String violationType) {
        try {
            // Remove data URL prefix if present (e.g., "data:image/png;base64,")
            String base64Data = base64Image;
            if (base64Image.contains(",")) {
                base64Data = base64Image.substring(base64Image.indexOf(",") + 1);
            }

            // Decode base64 to bytes
            byte[] imageBytes = Base64.getDecoder().decode(base64Data);

            // Create directory structure: uploads/violations/{attemptId}/
            Path attemptDir = Paths.get(storagePath, String.valueOf(attemptId));
            Files.createDirectories(attemptDir);

            // Generate unique filename
            String filename = String.format("%s_%s_%s.jpg", 
                violationType.toLowerCase(), 
                System.currentTimeMillis(), 
                UUID.randomUUID().toString().substring(0, 8));
            
            Path filePath = attemptDir.resolve(filename);

            // Write file
            Files.write(filePath, imageBytes);

            // Return relative path for database storage
            String relativePath = String.format("violations/%d/%s", attemptId, filename);
            log.info("Saved image to: {}", filePath.toAbsolutePath());
            
            return relativePath;
        } catch (IOException e) {
            log.error("Failed to save base64 image: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save image: " + e.getMessage(), e);
        }
    }

    public String saveMultipartFile(MultipartFile file, Long attemptId, String violationType) {
        try {
            // Create directory structure
            Path attemptDir = Paths.get(storagePath, String.valueOf(attemptId));
            Files.createDirectories(attemptDir);

            // Generate unique filename
            String originalFilename = file.getOriginalFilename();
            String extension = originalFilename != null && originalFilename.contains(".") 
                ? originalFilename.substring(originalFilename.lastIndexOf("."))
                : ".jpg";
            
            String filename = String.format("%s_%s_%s%s", 
                violationType.toLowerCase(), 
                System.currentTimeMillis(), 
                UUID.randomUUID().toString().substring(0, 8),
                extension);
            
            Path filePath = attemptDir.resolve(filename);

            // Copy file
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Return relative path
            String relativePath = String.format("violations/%d/%s", attemptId, filename);
            log.info("Saved file to: {}", filePath.toAbsolutePath());
            
            return relativePath;
        } catch (IOException e) {
            log.error("Failed to save multipart file: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save file: " + e.getMessage(), e);
        }
    }

    public Path getFilePath(String relativePath) {
        String path = relativePath.startsWith("violations/") 
            ? relativePath.substring("violations/".length())
            : relativePath;
        return Paths.get(storagePath, path);
    }

    public String getFullImagePath(String relativePath) {
        return getFilePath(relativePath).toAbsolutePath().toString();
    }
}

